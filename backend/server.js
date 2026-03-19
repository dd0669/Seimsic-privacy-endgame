const express = require('express');
const cors = require('cors');
const { setupProxyRoutes } = require('./routes/proxy');

const app = express();
const PORT = parseInt(process.env.PORT || '3001', 10);

// CORS: allow any origin (external frontends can connect)
app.use(cors());

// Forward /proxy/* → OutboundProxy (API key injection)
// NOTE: Must be registered BEFORE express.json() so that the raw request body
// stream is preserved for http-proxy-middleware to forward POST requests.
setupProxyRoutes(app);

// Parse JSON bodies (after proxy routes to avoid consuming body stream)
app.use(express.json());

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// ── Auto-register API routes ─────────────────────────────────────────────
// Every .js file in routes/ (except proxy.js) is auto-mounted at /api/{name}.
// e.g. routes/todos.js → /api/todos, routes/auth.js → /api/auth
const fs = require('fs');
const path = require('path');
const routesDir = path.join(__dirname, 'routes');
for (const file of fs.readdirSync(routesDir)) {
  if (file === 'proxy.js' || !file.endsWith('.js')) continue;
  const name = file.replace('.js', '');
  try {
    app.use(`/api/${name}`, require(`./routes/${file}`));
    console.log(`Route registered: /api/${name}`);
  } catch (err) {
    console.error(`Failed to load route ${file}: ${err.message}`);
  }
}

// ── Auto-create DB tables from schema.js ─────────────────────────────────
// The agent writes db/schema.js AFTER the server starts, so we need two
// trigger paths: (1) POST /api/__sync-schema for explicit agent calls,
// (2) fs.watchFile as a fallback in case the agent doesn't call the endpoint.
//
// Both paths funnel into doSyncSchema() which has:
// - Concurrency lock (syncing flag) to prevent overlapping DDL
// - SyntaxError guard for half-written files
// - Retry with backoff for Neon cold-start errors
let schemaReady = false;
let syncing = false;

async function doSyncSchema() {
  if (syncing) return;
  syncing = true;
  try {
    // Clear require cache so we pick up the latest schema.js
    try { delete require.cache[require.resolve('./db/schema')]; } catch {}

    // Try to load schema — SyntaxError means the file is half-written
    let schema;
    try {
      schema = require('./db/schema');
    } catch (err) {
      if (err instanceof SyntaxError) {
        console.log('DB: schema.js has syntax error, waiting for next change...');
        return;
      }
      if (err.message.includes('Cannot find module') || err.message.includes('is not a function')) {
        return; // No schema or no drizzle-orm — skip silently
      }
      throw err;
    }

    const { getTableConfig } = require('drizzle-orm/pg-core');
    const tables = Object.values(schema).filter(t =>
      t && typeof t === 'object' && Symbol.for('drizzle:Name') in t
    );
    if (tables.length === 0) return;

    const { dbTables, dbProvision, dbQuery, dbTableSchema } = require('./lib/db');
    await dbProvision('auto-sync schema tables');

    const existing = (await dbTables()).map(t => t.name);
    const missing = tables.filter(t => !existing.includes(getTableConfig(t).name));

    if (missing.length > 0) {
      // Use drizzle-kit to generate correct DDL (handles UNIQUE, FK, defaults, etc.)
      const { generateDrizzleJson, generateMigration } = require('drizzle-kit/api');
      const missingSchema = {};
      for (const t of missing) missingSchema[getTableConfig(t).name] = t;
      const sqls = await generateMigration(generateDrizzleJson({}), generateDrizzleJson(missingSchema));

      for (const sql of sqls) {
        for (let attempt = 0; attempt < 2; attempt++) {
          try {
            await dbQuery(sql, []);
            console.log(`DB: Executed: ${sql.slice(0, 80)}...`);
            break;
          } catch (err) {
            if (attempt === 0) {
              console.warn(`DB: Retrying after: ${err.message}`);
              await new Promise(r => setTimeout(r, 1500));
            } else {
              console.error(`DB: Failed: ${sql.slice(0, 80)}... — ${err.message}`);
            }
          }
        }
      }
    }

    // Check existing tables for missing columns (runs even when new tables were also created)
    const existingTables = tables.filter(t => existing.includes(getTableConfig(t).name));
    for (const t of existingTables) {
      const cfg = getTableConfig(t);
      try {
        const live = await dbTableSchema(cfg.name);
        const liveCols = new Set(live.columns.map(c => c.name));
        for (const col of cfg.columns) {
          if (!liveCols.has(col.name)) {
            const colType = col.getSQLType();
            const ddl = 'ALTER TABLE "' + cfg.name + '" ADD COLUMN IF NOT EXISTS "' + col.name + '" ' + colType;
            try {
              await dbQuery(ddl, []);
              console.log('DB: Added column ' + col.name + ' to ' + cfg.name);
            } catch (err) {
              console.warn('DB: Failed to add column ' + col.name + ' to ' + cfg.name + ': ' + err.message);
            }
          }
        }
      } catch (err) {
        console.warn('DB: Column check failed for ' + cfg.name + ': ' + err.message);
      }
    }
  } finally {
    syncing = false;
  }
}

// Retry wrapper for Neon cold-start transient errors.
async function syncSchemaWithRetry(retries = 3, delay = 2000) {
  for (let i = 0; i < retries; i++) {
    try {
      await doSyncSchema();
      return;
    } catch (err) {
      console.error(`DB schema sync attempt ${i + 1}/${retries} failed: ${err.message}`);
      if (i < retries - 1) await new Promise(r => setTimeout(r, delay * (i + 1)));
    }
  }
  console.error('DB schema sync failed after all retries');
}

// Explicit sync endpoint — agent calls this after writing schema.js.
app.post('/api/__sync-schema', async (_req, res) => {
  try {
    await syncSchemaWithRetry(2, 1500);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Block /api/* (except health + sync) until initial schema sync completes.
app.use('/api', (req, res, next) => {
  if (schemaReady || req.path === '/health' || req.path === '/__sync-schema') return next();
  res.status(503).json({ error: 'Database schema initializing...' });
});

function startServer(retries = 10, delay = 1000) {
  const server = app.listen(PORT, '0.0.0.0', async () => {
    console.log(`Backend listening on port ${PORT}`);
    await syncSchemaWithRetry();
    schemaReady = true;
    console.log('Schema sync complete, API ready');

    // ── Auto-load scheduled tasks ───────────────────────────────────────────
    // Every .js file in tasks/ exports { name?, interval, handler, delay? }.
    // Tasks run in full isolation — a failing task NEVER crashes the server.
    const _tasksDir = path.join(__dirname, 'tasks');
    if (fs.existsSync(_tasksDir)) {
      for (const _file of fs.readdirSync(_tasksDir)) {
        if (!_file.endsWith('.js')) continue;
        try {
          const _task = require(`./tasks/${_file}`);
          const _name = _task.name || _file.replace('.js', '');
          const _interval = _task.interval || 60000;
          if (typeof _task.handler !== 'function') {
            console.warn(`Task ${_name}: no handler function exported, skipping`);
            continue;
          }
          const _runTask = async () => {
            try { await _task.handler(); }
            catch (err) { console.error(`Task ${_name} failed: ${err.message}`); }
          };
          // Delay initial run so DB and routes are fully ready
          setTimeout(() => {
            _runTask();
            setInterval(_runTask, _interval);
          }, _task.delay || 10000);
          console.log(`Task registered: ${_name} (every ${_interval / 1000}s, first run in ${(_task.delay || 10000) / 1000}s)`);
        } catch (err) {
          console.error(`Failed to load task ${_file}: ${err.message}`);
        }
      }
    }

    // Fallback: watch schema.js for changes in case agent doesn't call __sync-schema.
    const schemaPath = path.join(__dirname, 'db', 'schema.js');
    let syncDebounce = null;
    fs.watchFile(schemaPath, { interval: 2000 }, () => {
      if (syncDebounce) clearTimeout(syncDebounce);
      syncDebounce = setTimeout(async () => {
        console.log('DB: schema.js changed, re-syncing tables...');
        try {
          await syncSchemaWithRetry(2, 1500);
          console.log('DB: schema re-sync complete');
        } catch (err) {
          console.error(`DB: schema re-sync failed: ${err.message}`);
        }
      }, 1000);
    });
  });
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE' && retries > 0) {
      console.log(`Port ${PORT} in use, retrying in ${delay}ms... (${retries} left)`);
      setTimeout(() => startServer(retries - 1, delay), delay);
    } else {
      console.error(`Failed to start server: ${err.message}`);
      process.exit(1);
    }
  });
}
startServer();
