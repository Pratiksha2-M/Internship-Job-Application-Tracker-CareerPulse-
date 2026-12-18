import { after, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../src/app.js';
import { User } from '../src/models/User.js';
import { Application } from '../src/models/Application.js';

let mongoServer;

before(async () => {
  process.env.JWT_SECRET = 'test-jwt-secret';
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

after(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

beforeEach(async () => {
  await User.deleteMany({});
  await Application.deleteMany({});
});

async function registerUser(overrides = {}) {
  const payload = {
    name: 'Aarav Patel',
    email: 'aarav@example.com',
    password: 'password123',
    ...overrides,
  };
  const res = await request(app).post('/api/auth/register').send(payload);
  return res;
}

describe('Auth API', () => {
  it('registers a new user and returns a JWT token', async () => {
    const res = await registerUser();
    assert.equal(res.status, 201);
    assert.ok(res.body.token);
    assert.equal(res.body.user.name, 'Aarav Patel');
    assert.equal(res.body.user.email, 'aarav@example.com');
    assert.equal(res.body.user.password, undefined);
  });

  it('rejects invalid registration input with field errors', async () => {
    const res = await registerUser({ name: 'A', email: 'not-an-email', password: '123' });
    assert.equal(res.status, 400);
    assert.ok(res.body.errors.name);
    assert.ok(res.body.errors.email);
    assert.ok(res.body.errors.password);
  });

  it('rejects duplicate email registration with 409', async () => {
    await registerUser();
    const res = await registerUser();
    assert.equal(res.status, 409);
  });

  it('logs in an existing user and rejects wrong password', async () => {
    await registerUser();

    const badRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'aarav@example.com', password: 'wrongpassword' });
    assert.equal(badRes.status, 401);

    const okRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'aarav@example.com', password: 'password123' });
    assert.equal(okRes.status, 200);
    assert.ok(okRes.body.token);

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${okRes.body.token}`);
    assert.equal(meRes.status, 200);
    assert.equal(meRes.body.user.email, 'aarav@example.com');
  });
});

describe('Applications API', () => {
  it('requires authentication for application routes', async () => {
    const res = await request(app).get('/api/applications');
    assert.equal(res.status, 401);
  });

  it('creates, lists, searches, filters, updates, and deletes applications', async () => {
    const userRes = await registerUser();
    const token = userRes.body.token;

    // Validation error on empty creation
    const invalidRes = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${token}`)
      .send({ company: '', role: '', jobUrl: 'ftp://invalid' });
    assert.equal(invalidRes.status, 400);
    assert.ok(invalidRes.body.errors.company);
    assert.ok(invalidRes.body.errors.role);
    assert.ok(invalidRes.body.errors.jobUrl);

    // Create two applications
    const app1 = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${token}`)
      .send({
        company: 'Acme Cloud',
        role: 'Frontend Intern',
        type: 'Internship',
        status: 'Applied',
        workMode: 'Remote',
        location: 'Bengaluru',
        compensation: '$1,500/mo',
        jobUrl: 'https://acme.example.com/jobs/1',
      });
    assert.equal(app1.status, 201);

    const app2 = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${token}`)
      .send({
        company: 'Vertex Labs',
        role: 'Junior Backend Engineer',
        type: 'Job',
        status: 'Interview',
        workMode: 'Hybrid',
        location: 'Hyderabad',
      });
    assert.equal(app2.status, 201);

    // List all + verify stats
    const listRes = await request(app)
      .get('/api/applications')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.applications.length, 2);
    assert.equal(listRes.body.stats.total, 2);
    assert.equal(listRes.body.stats.applied, 1);
    assert.equal(listRes.body.stats.interview, 1);
    assert.equal(listRes.body.stats.interviewRate, 50);

    // Search & filter
    const filterRes = await request(app)
      .get('/api/applications?status=Interview&search=Vertex')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(filterRes.status, 200);
    assert.equal(filterRes.body.applications.length, 1);
    assert.equal(filterRes.body.applications[0].company, 'Vertex Labs');

    // Quick status PATCH update
    const patchRes = await request(app)
      .patch(`/api/applications/${app1.body.application._id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'Selected' });
    assert.equal(patchRes.status, 200);
    assert.equal(patchRes.body.application.status, 'Selected');

    // Full PUT update
    const putRes = await request(app)
      .put(`/api/applications/${app2.body.application._id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        company: 'Vertex Labs',
        role: 'Backend Engineer I',
        type: 'Job',
        status: 'Rejected',
        workMode: 'Onsite',
        location: 'Hyderabad',
      });
    assert.equal(putRes.status, 200);
    assert.equal(putRes.body.application.role, 'Backend Engineer I');
    assert.equal(putRes.body.application.status, 'Rejected');

    // Check stats endpoint
    const statsRes = await request(app)
      .get('/api/applications/stats')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(statsRes.status, 200);
    assert.equal(statsRes.body.stats.selected, 1);
    assert.equal(statsRes.body.stats.rejected, 1);
    assert.equal(statsRes.body.stats.selectionRate, 50);

    // Ensure another user cannot edit or delete this user's application
    const otherUserRes = await registerUser({
      name: 'Priya Sharma',
      email: 'priya@example.com',
      password: 'password123',
    });
    const forbiddenDel = await request(app)
      .delete(`/api/applications/${app1.body.application._id}`)
      .set('Authorization', `Bearer ${otherUserRes.body.token}`);
    assert.equal(forbiddenDel.status, 404);

    // Delete as owner
    const delRes = await request(app)
      .delete(`/api/applications/${app1.body.application._id}`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(delRes.status, 200);

    const finalList = await request(app)
      .get('/api/applications')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(finalList.body.applications.length, 1);
  });
});
