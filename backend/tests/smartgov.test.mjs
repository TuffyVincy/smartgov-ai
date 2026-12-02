import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import app from '../src/app.js';
import { searchServicesNaturalLanguage } from '../src/modules/search/search.service.js';
import { recommendSchemes } from '../src/modules/recommendations/recommendation.engine.js';

let server;
let baseUrl;

async function api(method, path, body, token) {
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, data: await res.json() };
}

before(async () => {
  await new Promise((resolve) => {
    server = http.createServer(app);
    server.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://localhost:${port}/api/v1`;
      resolve();
    });
  });
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

describe('Unit Tests: Smart Search & Recommendation Engine', () => {
  it('UNIT-01: Smart Search identifies Residence Certificate for natural language query', () => {
    const res = searchServicesNaturalLanguage('I need proof of my residence.');
    assert.ok(res.results.length > 0);
    assert.equal(res.results[0].id, 'residence-certificate');
    assert.ok(res.results[0].relevanceScore >= 60);
  });

  it('UNIT-02: Recommendation engine ranks student schemes highest and excludes non-matching', () => {
    const out = recommendSchemes({
      age: 20,
      annualIncome: 180000,
      occupation: 'Student',
      isStudent: true,
      location: 'Urban',
      gender: 'Female',
    });
    assert.equal(out.recommendedCount, 3);
    assert.equal(out.recommendations[0].matchScore, 100);
    assert.ok(out.disclaimer.includes('not a guarantee'));
  });

  it('UNIT-03: Recommendation engine handles sparse missing info without disqualifying', () => {
    const out = recommendSchemes({ age: 22 });
    assert.ok(out.recommendedCount > 0);
    assert.ok(out.recommendations[0].confidence < 100);
    assert.ok(out.recommendations[0].missingAttributes.length > 0);
  });
});

describe('API, Auth, RBAC, Notifications & Security Tests', () => {
  it('API-01: Health check returns 200 ok', async () => {
    const res = await api('GET', '/health');
    assert.equal(res.status, 200);
    assert.equal(res.data.status, 'ok');
  });

  it('AUTH-01: Registration forces citizen role and strips passwordHash', async () => {
    const res = await api('POST', '/auth/register', {
      fullName: 'Automated Test User',
      email: `autotest_${Date.now()}@example.com`,
      phone: '9876501234',
      password: 'Password1',
      role: 'admin',
    });
    assert.equal(res.status, 201);
    assert.equal(res.data.data.user.role, 'citizen');
    assert.equal('passwordHash' in res.data.data.user, false);
  });

  it('AUTH-02 & SEC-01: Rejects invalid credentials and unsigned alg:none JWT', async () => {
    const badLogin = await api('POST', '/auth/login', {
      email: 'citizen@smartgov.demo',
      password: 'WrongPassword',
    });
    assert.equal(badLogin.status, 401);

    const fakeUnsignedToken = `${Buffer.from('{"alg":"none","typ":"JWT"}').toString('base64url')}.${Buffer.from('{"sub":"ADM-001","role":"admin"}').toString('base64url')}.`;
    const forgedRes = await api('GET', '/users', null, fakeUnsignedToken);
    assert.equal(forgedRes.status, 401);
  });

  it('AUTHZ-01 & SEC-02: Citizen gets 403 on admin /users and Officer gets 403 on Citizen notification IDOR', async () => {
    const citLogin = await api('POST', '/auth/login', {
      email: 'citizen@smartgov.demo',
      password: 'Citizen@123',
    });
    assert.equal(citLogin.status, 200);
    const citToken = citLogin.data.data.token;

    const adminListByCitizen = await api('GET', '/users', null, citToken);
    assert.equal(adminListByCitizen.status, 403);

    const offLogin = await api('POST', '/auth/login', {
      email: 'officer@smartgov.demo',
      password: 'Officer@123',
    });
    assert.equal(offLogin.status, 200);
    const offToken = offLogin.data.data.token;

    const idorRes = await api('PATCH', '/notifications/NOTIF-1/read', null, offToken);
    assert.equal(idorRes.status, 403);
  });

  it('NOTIF-01: Citizen lists unread notifications, marks one read, and Admin broadcasts announcement', async () => {
    const citLogin = await api('POST', '/auth/login', {
      email: 'citizen@smartgov.demo',
      password: 'Citizen@123',
    });
    const citToken = citLogin.data.data.token;

    const list1 = await api('GET', '/notifications', null, citToken);
    assert.equal(list1.status, 200);
    assert.ok(list1.data.data.unreadCount >= 1);

    const mark = await api('PATCH', '/notifications/NOTIF-1/read', null, citToken);
    assert.equal(mark.status, 200);
    assert.equal(mark.data.data.notification.isRead, true);

    const admLogin = await api('POST', '/auth/login', {
      email: 'admin@smartgov.demo',
      password: 'Admin@123',
    });
    const broadcast = await api(
      'POST',
      '/notifications/announcements',
      { title: 'Portal Maintenance Notice', message: 'Scheduled backup at midnight.' },
      admLogin.data.data.token
    );
    assert.equal(broadcast.status, 201);
  });

  it('SEARCH-01 & AI-01: Smart Search & AI Chat endpoints return grounded results', async () => {
    const searchRes = await api(
      'GET',
      '/search/services?q=I%20need%20proof%20of%20my%20residence.'
    );
    assert.equal(searchRes.status, 200);
    assert.equal(searchRes.data.data.results[0].id, 'residence-certificate');

    const chatRes = await api('POST', '/ai/chat', {
      message: 'What documents are needed for an Income Certificate?',
    });
    assert.equal(chatRes.status, 200);
    assert.equal(chatRes.data.data.citations[0].title, 'Income Certificate');
  });

  it('CATALOG-01: Services, Schemes & Announcements APIs serve verified records', async () => {
    const srv = await api('GET', '/services');
    assert.equal(srv.status, 200);
    assert.equal(srv.data.data.services.length, 12);

    const sch = await api('GET', '/schemes');
    assert.equal(sch.status, 200);
    assert.ok(sch.data.data.schemes.some((s) => s.id === 'pm-kisan'));
    assert.ok(sch.data.data.schemes.some((s) => s.id === 'ayushman-bharat-pmjay'));

    const ann = await api('GET', '/announcements');
    assert.equal(ann.status, 200);
    assert.ok(ann.data.data.announcements.length >= 3);
  });

  it('WORKFLOW-01: Citizen submits application, Officer updates status, & double booking is blocked', async () => {
    const citLogin = await api('POST', '/auth/login', {
      email: 'citizen@smartgov.demo',
      password: 'Citizen@123',
    });
    const citToken = citLogin.data.data.token;

    const appRes = await api(
      'POST',
      '/applications',
      {
        serviceId: 'income-certificate',
        formData: { annualIncome: '150000' },
        documents: [{ type: 'Identity Proof', fileName: 'id.pdf', size: '200 KB' }],
      },
      citToken
    );
    assert.equal(appRes.status, 201);
    const createdId = appRes.data.data.application.id;

    const offLogin = await api('POST', '/auth/login', {
      email: 'officer@smartgov.demo',
      password: 'Officer@123',
    });
    const offToken = offLogin.data.data.token;

    const updRes = await api(
      'PATCH',
      `/applications/${createdId}/status`,
      { status: 'Approved', remarks: 'Verified income documents.' },
      offToken
    );
    assert.equal(updRes.status, 200);
    assert.equal(updRes.data.data.application.status, 'Approved');

    const apt1 = await api(
      'POST',
      '/appointments',
      {
        officeId: 'OFF-REV-1',
        officeName: 'Taluk Office',
        department: 'Revenue Department',
        date: '2026-12-22',
        timeSlot: '09:30 AM - 10:00 AM',
        purpose: 'Verification',
      },
      citToken
    );
    assert.equal(apt1.status, 201);

    const aptConflict = await api(
      'POST',
      '/appointments',
      {
        officeId: 'OFF-RTO-1',
        officeName: 'RTO Office',
        department: 'Transport Department (RTO)',
        date: '2026-12-22',
        timeSlot: '09:30 AM - 10:00 AM',
        purpose: 'Biometric',
      },
      citToken
    );
    assert.equal(aptConflict.status, 409);
  });
});
