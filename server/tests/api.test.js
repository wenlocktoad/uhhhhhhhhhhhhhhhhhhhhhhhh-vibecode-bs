import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';

const app = createApp();

describe('Auth and scores API', () => {
  it('POST /api/auth/register rejects short passwords', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ username: 'player1', password: '123' });
    expect(res.status).toBe(400);
    expect(res.body.error).toBeTypeOf('string');
  });

  it('POST /api/auth/login rejects missing credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({});
    expect(res.status).toBe(400);
    expect(res.body.error).toBeTypeOf('string');
  });

  it('GET /api/auth/me requires a Bearer token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
    expect(res.body.error).toBeTypeOf('string');
  });

  it('PUT /api/auth/progress requires a Bearer token', async () => {
    const res = await request(app)
      .put('/api/auth/progress')
      .send({ wave: 2, gold: 150, lives: 18, towers: [] });
    expect(res.status).toBe(401);
    expect(res.body.error).toBeTypeOf('string');
  });

  it('POST /api/scores requires a Bearer token', async () => {
    const res = await request(app).post('/api/scores').send({ score: 500, wave: 4 });
    expect(res.status).toBe(401);
    expect(res.body.error).toBeTypeOf('string');
  });
});