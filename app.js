const express = require('express');
const cors = require('cors');
const path = require('path');
const { createDb } = require('./db');

function createApp(dbFilename) {
  const app = express();
  const db = createDb(dbFilename);

  app.use(cors());
  app.use(express.json());
  app.use(express.static(path.join(__dirname, 'public')));

  app.locals.db = db;

  app.get('/health', (req, res) => {
    res.json({ success: true, data: { status: 'ok' } });
  });

  return app;
}

module.exports = { createApp };
