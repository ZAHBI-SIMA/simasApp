import request from 'supertest';
import app from '../index';

describe('Auth API — /api/auth', () => {
  // ── Admin Login ────────────────────────────────────────────────────────────

  describe('POST /api/auth/admin/login', () => {
    it('retourne 400 si email manquant', async () => {
      const res = await request(app)
        .post('/api/auth/admin/login')
        .send({ password: 'password123' });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('retourne 400 si email invalide', async () => {
      const res = await request(app)
        .post('/api/auth/admin/login')
        .send({ email: 'not-an-email', password: 'password123' });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('retourne 401 si credentials incorrects', async () => {
      const res = await request(app)
        .post('/api/auth/admin/login')
        .send({ email: 'admin@test.com', password: 'wrongpassword' });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  // ── Client Login ───────────────────────────────────────────────────────────

  describe('POST /api/auth/client/login', () => {
    it('retourne 400 si téléphone manquant', async () => {
      const res = await request(app)
        .post('/api/auth/client/login')
        .send({ password: 'password123' });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('retourne 401 si client inexistant', async () => {
      const res = await request(app)
        .post('/api/auth/client/login')
        .send({ phone: '0700000000', password: 'password123' });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  // ── Health ─────────────────────────────────────────────────────────────────

  describe('GET /health', () => {
    it('retourne le statut OK', async () => {
      const res = await request(app).get('/health');
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('OK');
    });
  });

  // ── 404 ────────────────────────────────────────────────────────────────────

  describe('Route inconnue', () => {
    it('retourne 404 sur une route inexistante', async () => {
      const res = await request(app).get('/api/route-inconnue');
      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });
  });
});
