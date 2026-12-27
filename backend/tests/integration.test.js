const request = require('supertest');
const app = require('../src/app');

describe('End-to-End Integration Flow', () => {
  it('connects projects, members, tasks, comments, dashboard stats, and activities', async () => {
    const ownerRes = await request(app).post('/api/v1/auth/register').send({
      name: 'Alice Lead',
      email: 'alice@test.com',
      password: 'password123',
    });
    const memberRes = await request(app).post('/api/v1/auth/register').send({
      name: 'Bob Dev',
      email: 'bob@test.com',
      password: 'password123',
    });

    const ownerToken = ownerRes.body.data.token;
    const memberToken = memberRes.body.data.token;
    const memberId = memberRes.body.data.user._id;

    // 1. Owner creates project
    const projRes = await request(app)
      .post('/api/v1/projects')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ name: 'Platform v1' });
    const projectId = projRes.body.data._id;

    // 2. Owner adds Bob as member
    const addMemRes = await request(app)
      .post(`/api/v1/projects/${projectId}/members`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ userId: memberId });
    expect(addMemRes.statusCode).toBe(200);

    // 3. Bob creates a task assigned to himself and moves it to Done
    const taskRes = await request(app)
      .post('/api/v1/tasks')
      .set('Authorization', `Bearer ${memberToken}`)
      .send({
        title: 'Ship API',
        project: projectId,
        assignedTo: memberId,
        priority: 'High',
      });
    expect(taskRes.statusCode).toBe(201);
    const taskId = taskRes.body.data._id;

    await request(app)
      .patch(`/api/v1/tasks/${taskId}/status`)
      .set('Authorization', `Bearer ${memberToken}`)
      .send({ status: 'Done' });

    // 4. Bob posts a comment
    const commentRes = await request(app)
      .post(`/api/v1/tasks/${taskId}/comments`)
      .set('Authorization', `Bearer ${memberToken}`)
      .send({ content: 'All endpoints verified!' });
    expect(commentRes.statusCode).toBe(201);

    // 5. Verify Dashboard stats & Activity feed
    const statsRes = await request(app)
      .get('/api/v1/dashboard/stats')
      .set('Authorization', `Bearer ${ownerToken}`);
    expect(statsRes.statusCode).toBe(200);
    expect(statsRes.body.data.totalProjects).toBe(1);
    expect(statsRes.body.data.totalTasks).toBe(1);
    expect(statsRes.body.data.completedTasks).toBe(1);
    expect(statsRes.body.data.completionRate).toBe(100);
    expect(statsRes.body.data.recentActivities.length).toBeGreaterThanOrEqual(4);
  });
});
