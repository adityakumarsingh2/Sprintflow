const request = require('supertest');
const app = require('../src/app');

async function registerAndGetToken(name, email) {
  const res = await request(app)
    .post('/api/v1/auth/register')
    .send({ name, email, password: 'password123' });
  return { token: res.body.data.token, user: res.body.data.user };
}

describe('Projects API (/api/v1/projects)', () => {
  it('supports full CRUD for project owner and blocks unauthorized users', async () => {
    const owner = await registerAndGetToken('Owner User', 'owner@test.com');
    const outsider = await registerAndGetToken('Outsider User', 'outsider@test.com');

    // Create
    const createRes = await request(app)
      .post('/api/v1/projects')
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ name: 'Alpha Launch', description: 'Core release' });
    expect(createRes.statusCode).toBe(201);
    const projectId = createRes.body.data._id;

    // Read by owner
    const getRes = await request(app)
      .get(`/api/v1/projects/${projectId}`)
      .set('Authorization', `Bearer ${owner.token}`);
    expect(getRes.statusCode).toBe(200);
    expect(getRes.body.data.name).toBe('Alpha Launch');

    // Outsider cannot read or update
    const outsiderGet = await request(app)
      .get(`/api/v1/projects/${projectId}`)
      .set('Authorization', `Bearer ${outsider.token}`);
    expect(outsiderGet.statusCode).toBe(403);

    const outsiderUpdate = await request(app)
      .patch(`/api/v1/projects/${projectId}`)
      .set('Authorization', `Bearer ${outsider.token}`)
      .send({ name: 'Hacked' });
    expect(outsiderUpdate.statusCode).toBe(403);

    // Owner updates
    const updateRes = await request(app)
      .patch(`/api/v1/projects/${projectId}`)
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ status: 'Completed' });
    expect(updateRes.statusCode).toBe(200);
    expect(updateRes.body.data.status).toBe('Completed');

    // Owner deletes
    const deleteRes = await request(app)
      .delete(`/api/v1/projects/${projectId}`)
      .set('Authorization', `Bearer ${owner.token}`);
    expect(deleteRes.statusCode).toBe(200);

    const afterDelete = await request(app)
      .get(`/api/v1/projects/${projectId}`)
      .set('Authorization', `Bearer ${owner.token}`);
    expect(afterDelete.statusCode).toBe(404);
  });
});
