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

  app.post('/scan', (req, res) => {
    try {
      const { qrCode, qr_code, eventType, event_type, location, scannedBy, scanned_by } = req.body || {};

      const finalQrCode = qrCode ?? qr_code;
      const finalEventType = eventType ?? event_type;
      const finalScannedBy = scannedBy ?? scanned_by;

      const error = validateScan({
        qrCode: finalQrCode,
        eventType: finalEventType,
        location,
        scannedBy: finalScannedBy,
      });

      if (error) {
        return res.status(400).json({ success: false, error });
      }

      const insertSql = `
        INSERT INTO scan_events (qr_code, event_type, location, scanned_by)
        VALUES (?, ?, ?, ?)
      `;

      db.run(insertSql, [finalQrCode, finalEventType, location, finalScannedBy], function onInsert(err) {
        if (err) {
          console.error('Failed to insert scan event:', err.message);
          return res.status(500).json({ success: false, error: 'Failed to save scan event' });
        }

        db.get('SELECT * FROM scan_events WHERE id = ?', [this.lastID], (selectErr, row) => {
          if (selectErr) {
            console.error('Failed to fetch inserted scan event:', selectErr.message);
            return res.status(500).json({ success: false, error: 'Failed to load saved scan event' });
          }

          res.status(201).json({ success: true, data: row });
        });
      });
    } catch (err) {
      console.error('Unexpected error in POST /scan:', err.message);
      res.status(500).json({ success: false, error: 'Internal server error' });
    }
  });

  app.get('/scans', (req, res) => {
    try {
      const { page, limit, error } = parsePagination(req.query);

      if (error) {
        return res.status(400).json({ success: false, error });
      }

      const offset = (page - 1) * limit;

      db.get('SELECT COUNT(*) AS total FROM scan_events', [], (countErr, countRow) => {
        if (countErr) {
          console.error('Failed to count scan events:', countErr.message);
          return res.status(500).json({ success: false, error: 'Failed to load scan events' });
        }

        const selectSql = `
          SELECT * FROM scan_events
          ORDER BY scanned_at DESC, id DESC
          LIMIT ? OFFSET ?
        `;

        db.all(selectSql, [limit, offset], (selectErr, rows) => {
          if (selectErr) {
            console.error('Failed to fetch scan events:', selectErr.message);
            return res.status(500).json({ success: false, error: 'Failed to load scan events' });
          }

          res.status(200).json({
            success: true,
            data: { data: rows, page, limit, total: countRow.total },
          });
        });
      });
    } catch (err) {
      console.error('Unexpected error in GET /scans:', err.message);
      res.status(500).json({ success: false, error: 'Internal server error' });
    }
  });

  return app;
}

function parsePagination(query) {
  const rawPage = query.page ?? '1';
  const rawLimit = query.limit ?? '20';

  const isPositiveInt = (value) => /^\d+$/.test(String(value)) && Number(value) > 0;

  if (!isPositiveInt(rawPage)) {
    return { error: 'page must be a positive integer' };
  }

  if (!isPositiveInt(rawLimit)) {
    return { error: 'limit must be a positive integer' };
  }

  const page = Number(rawPage);
  const limit = Number(rawLimit);

  if (limit > 100) {
    return { error: 'limit must not exceed 100' };
  }

  return { page, limit };
}

function validateScan({ qrCode, eventType, location, scannedBy }) {
  const qrCodePattern = /^QR-[A-Za-z0-9]{6}$/;

  if (!qrCode || typeof qrCode !== 'string' || !qrCodePattern.test(qrCode)) {
    return 'qrCode is required and must match QR-XXXXXX (6 alphanumerics)';
  }

  const validEventTypes = ['IN', 'OUT', 'MOVE'];
  if (!eventType || !validEventTypes.includes(eventType)) {
    return 'eventType is required and must be one of IN, OUT, MOVE';
  }

  if (!location || typeof location !== 'string' || location.trim().length === 0 || location.length > 20) {
    return 'location is required and must be a non-empty string up to 20 chars';
  }

  if (!scannedBy || typeof scannedBy !== 'string' || scannedBy.trim().length === 0 || scannedBy.length > 50) {
    return 'scannedBy is required and must be a non-empty string up to 50 chars';
  }

  return null;
}

module.exports = { createApp };
