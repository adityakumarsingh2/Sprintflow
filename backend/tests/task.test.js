const request = require('supertest');
const app = require('../src/app');

async function setupUserAndProject() {
  const userRes = await request(app).post('/api/v1/auth/register').send({
    name: 'Task Owner',
    email: 'taskowner@test.com',
    password: 'password123',
  });
  const token = userRes.body.data.token;

  const projRes = await request(app)
    .post('/api/v1/projects')
    .set('Authorization', `Bearer ${token}`)
    .send({ name: 'Sprint Board' });

  return { token, projectId: projRes.body.data._id };
}

describe('Tasks API (/api/v1/tasks)', () => {
  it('creates, updates status, searches, filters, and deletes tasks', async () => {
    const { token, projectId } = await setupUserAndProject();

    const t1 = await request(app)
      .post('/api/v1/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Build Auth API',
        project: projectId,
        priority: 'High',
        status: 'Todo',
      });
    expect(t1.statusCode).toBe(201);

    const t2 = await request(app)
      .post('/api/v1/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Design Footer',
        project: projectId,
        priority: 'Low',
        status: 'Done',
      });
    expect(t2.statusCode).toBe(201);

    // Status update (Kanban endpoint)
    const statusRes = await request(app)
      .patch(`/api/v1/tasks/${t1.body.data._id}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'In Progress' });
    expect(statusRes.statusCode).toBe(200);
    expect(statusRes.body.data.status).toBe('In Progress');

    // Filter by priority & search
    const filterRes = await request(app)
      .get('/api/v1/tasks?priority=High&search=Auth')
      .set('Authorization', `Bearer ${token}`);
    expect(filterRes.statusCode).toBe(200);
    expect(filterRes.body.data).toHaveLength(1);
    expect(filterRes.body.data[0].title).toBe('Build Auth API');

    // Validation error on invalid status
    const invalidRes = await request(app)
      .patch(`/api/v1/tasks/${t1.body.data._id}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'InvalidColumn' });
    expect(invalidRes.statusCode).toBe(400);

    // Delete task
    const delRes = await request(app)
      .delete(`/api/v1/tasks/${t2.body.data._id}`)
      .set('Authorization', `Bearer ${token}`);
    expect(delRes.statusCode).toBe(200);
  });
});
