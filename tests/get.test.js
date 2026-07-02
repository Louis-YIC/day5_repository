const request = require('supertest');
const { createApp } = require('../app');

describe('GET /scans', () => {
  let app;

  beforeEach(async () => {
    app = createApp(':memory:');

    for (let i = 0; i < 25; i += 1) {
      await request(app).post('/scan').send({
        qrCode: 'QR-A1B2C3',
        eventType: 'IN',
        location: 'WH-01',
        scannedBy: `user-${i}`,
      });
    }
  });

  afterEach((done) => {
    app.locals.db.close(done);
  });

  it('returns the first page with default pagination', async () => {
    const res = await request(app).get('/scans');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.data).toHaveLength(20);
    expect(res.body.data.page).toBe(1);
    expect(res.body.data.limit).toBe(20);
    expect(res.body.data.total).toBe(25);
  });

  it('returns the second page with the remaining rows', async () => {
    const res = await request(app).get('/scans').query({ page: 2, limit: 20 });

    expect(res.status).toBe(200);
    expect(res.body.data.data).toHaveLength(5);
    expect(res.body.data.page).toBe(2);
  });

  it('sorts newest first', async () => {
    const res = await request(app).get('/scans').query({ limit: 25 });

    const scannedBys = res.body.data.data.map((row) => row.scanned_by);
    expect(scannedBys[0]).toBe('user-24');
    expect(scannedBys[scannedBys.length - 1]).toBe('user-0');
  });

  it('rejects limit=101 with 400', async () => {
    const res = await request(app).get('/scans').query({ limit: 101 });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toMatch(/limit/);
  });

  it('rejects page=0 with 400', async () => {
    const res = await request(app).get('/scans').query({ page: 0 });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/page/);
  });

  it('rejects a non-numeric page with 400', async () => {
    const res = await request(app).get('/scans').query({ page: 'abc' });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/page/);
  });
});
