const request = require('supertest');
const { createApp } = require('../app');

describe('POST /scan', () => {
  let app;

  beforeEach(() => {
    app = createApp(':memory:');
  });

  afterEach((done) => {
    app.locals.db.close(done);
  });

  it('returns 201 with the stored row for a valid scan', async () => {
    const res = await request(app).post('/scan').send({
      qrCode: 'QR-A1B2C3',
      eventType: 'IN',
      location: 'WH-01',
      scannedBy: 'nguyen.van.a',
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toMatchObject({
      qr_code: 'QR-A1B2C3',
      event_type: 'IN',
      location: 'WH-01',
      scanned_by: 'nguyen.van.a',
    });
    expect(res.body.data.id).toBeDefined();
    expect(res.body.data.scanned_at).toBeDefined();
  });

  it('rejects a missing qrCode with 400', async () => {
    const res = await request(app).post('/scan').send({
      eventType: 'IN',
      location: 'WH-01',
      scannedBy: 'nguyen.van.a',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toMatch(/qrCode/);
  });

  it('rejects a malformed qrCode with 400', async () => {
    const res = await request(app).post('/scan').send({
      qrCode: 'BAD-CODE',
      eventType: 'IN',
      location: 'WH-01',
      scannedBy: 'nguyen.van.a',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toMatch(/qrCode/);
  });

  it('rejects an invalid eventType with 400', async () => {
    const res = await request(app).post('/scan').send({
      qrCode: 'QR-A1B2C3',
      eventType: 'INVALID',
      location: 'WH-01',
      scannedBy: 'nguyen.van.a',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toMatch(/eventType/);
  });

  it('rejects a missing location with 400', async () => {
    const res = await request(app).post('/scan').send({
      qrCode: 'QR-A1B2C3',
      eventType: 'IN',
      scannedBy: 'nguyen.van.a',
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/location/);
  });

  it('rejects a location longer than 20 chars with 400', async () => {
    const res = await request(app).post('/scan').send({
      qrCode: 'QR-A1B2C3',
      eventType: 'IN',
      location: 'A'.repeat(21),
      scannedBy: 'nguyen.van.a',
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/location/);
  });

  it('rejects a missing scannedBy with 400', async () => {
    const res = await request(app).post('/scan').send({
      qrCode: 'QR-A1B2C3',
      eventType: 'IN',
      location: 'WH-01',
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/scannedBy/);
  });

  it('rejects a scannedBy longer than 50 chars with 400', async () => {
    const res = await request(app).post('/scan').send({
      qrCode: 'QR-A1B2C3',
      eventType: 'IN',
      location: 'WH-01',
      scannedBy: 'A'.repeat(51),
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/scannedBy/);
  });
});
