const sqlite3 = require('sqlite3').verbose();

function createDb(filename) {
  const db = new sqlite3.Database(filename);

  db.serialize(() => {
    db.run(`
      CREATE TABLE IF NOT EXISTS scan_events (
        id          INTEGER PRIMARY KEY AUTOINCREMENT,
        qr_code     TEXT    NOT NULL,
        event_type  TEXT    NOT NULL CHECK (event_type IN ('IN', 'OUT', 'MOVE')),
        location    TEXT    NOT NULL,
        scanned_by  TEXT    NOT NULL,
        scanned_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
      )
    `);
    db.run('CREATE INDEX IF NOT EXISTS idx_scan_events_scanned_at ON scan_events (scanned_at DESC)');
  });

  return db;
}

module.exports = { createDb };
