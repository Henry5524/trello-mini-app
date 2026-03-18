import * as request from 'supertest';
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AppModule } from '../src/app.module';
import { User } from '../src/entities/user.entity';

const TEST_USER = {
  email: 'e2e-testuser@example.com',
  password: 'Test1234!',
  firstName: 'Test',
  lastName: 'User',
};

describe('E2E: Auth, Boards, Tasks', () => {
  let app: INestApplication;
  let userRepository: Repository<User>;
  let jwt: string;
  let todoBoardId: string;
  let customBoardId: string;
  let taskId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();

    userRepository = app.get<Repository<User>>(getRepositoryToken(User));
    await userRepository.delete({ email: TEST_USER.email });
  });

  afterAll(async () => {
    await userRepository.delete({ email: TEST_USER.email });
    await app.close();
  });

  // ─── Authentication ────────────────────────────────────────────────

  it('POST /auth/register — should register a new user', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/register')
      .send(TEST_USER)
      .expect(201);

    expect(res.body).toHaveProperty('accessToken');
    expect(res.body.user).toHaveProperty('id');
    expect(res.body.user).toHaveProperty('email', TEST_USER.email);
    expect(res.body.user).not.toHaveProperty('password');

    jwt = res.body.accessToken;
  });

  it('POST /auth/register — should reject duplicate email', async () => {
    await request(app.getHttpServer())
      .post('/auth/register')
      .send(TEST_USER)
      .expect(409);
  });

  it('POST /auth/login — should authenticate and return JWT', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: TEST_USER.email, password: TEST_USER.password })
      .expect(200);

    expect(res.body).toHaveProperty('accessToken');
    expect(res.body.user).toHaveProperty('email', TEST_USER.email);

    jwt = res.body.accessToken;
  });

  it('POST /auth/login — should reject invalid credentials', async () => {
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: TEST_USER.email, password: 'wrongPassword' })
      .expect(401);
  });

  it('GET /auth/me — should return current user profile', async () => {
    const res = await request(app.getHttpServer())
      .get('/auth/me')
      .set('Authorization', `Bearer ${jwt}`)
      .expect(200);

    expect(res.body).toHaveProperty('email', TEST_USER.email);
    expect(res.body).toHaveProperty('firstName', TEST_USER.firstName);
    expect(res.body).not.toHaveProperty('password');
  });

  it('GET /auth/me — should reject request without token', async () => {
    await request(app.getHttpServer())
      .get('/auth/me')
      .expect(401);
  });

  // ─── Boards ────────────────────────────────────────────────────────

  it('GET /boards — should return default boards created on registration', async () => {
    const res = await request(app.getHttpServer())
      .get('/boards')
      .set('Authorization', `Bearer ${jwt}`)
      .expect(200);

    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThanOrEqual(3);

    const boardTitles = res.body.map((b: any) => b.title);
    expect(boardTitles).toContain('Todo');
    expect(boardTitles).toContain('In Progress');
    expect(boardTitles).toContain('Completed');

    todoBoardId = res.body.find((b: any) => b.title === 'Todo').id;
  });

  it('POST /boards — should create a custom board', async () => {
    const res = await request(app.getHttpServer())
      .post('/boards')
      .set('Authorization', `Bearer ${jwt}`)
      .send({ title: 'E2E Test Board', description: 'Board for testing' })
      .expect(201);

    expect(res.body).toHaveProperty('id');
    expect(res.body).toHaveProperty('title', 'E2E Test Board');
    customBoardId = res.body.id;
  });

  it('GET /boards/:id — should return a specific board', async () => {
    const res = await request(app.getHttpServer())
      .get(`/boards/${customBoardId}`)
      .set('Authorization', `Bearer ${jwt}`)
      .expect(200);

    expect(res.body).toHaveProperty('title', 'E2E Test Board');
  });

  it('PUT /boards/:id — should update a board', async () => {
    const res = await request(app.getHttpServer())
      .put(`/boards/${customBoardId}`)
      .set('Authorization', `Bearer ${jwt}`)
      .send({ title: 'Updated E2E Board' })
      .expect(200);

    expect(res.body).toHaveProperty('title', 'Updated E2E Board');
  });

  // ─── Tasks ─────────────────────────────────────────────────────────

  it('POST /boards/:boardId/tasks — should create a task in Todo board', async () => {
    const res = await request(app.getHttpServer())
      .post(`/boards/${todoBoardId}/tasks`)
      .set('Authorization', `Bearer ${jwt}`)
      .send({
        title: 'E2E Test Task',
        description: 'Task for testing',
        priority: 'high',
      })
      .expect(201);

    expect(res.body).toHaveProperty('id');
    expect(res.body).toHaveProperty('title', 'E2E Test Task');
    expect(res.body).toHaveProperty('status', 'todo');
    taskId = res.body.id;
  });

  it('GET /boards/:boardId/tasks — should list tasks in the board', async () => {
    const res = await request(app.getHttpServer())
      .get(`/boards/${todoBoardId}/tasks`)
      .set('Authorization', `Bearer ${jwt}`)
      .expect(200);

    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.some((t: any) => t.id === taskId)).toBe(true);
  });

  it('GET /boards/:boardId/tasks/:id — should return a specific task', async () => {
    const res = await request(app.getHttpServer())
      .get(`/boards/${todoBoardId}/tasks/${taskId}`)
      .set('Authorization', `Bearer ${jwt}`)
      .expect(200);

    expect(res.body).toHaveProperty('title', 'E2E Test Task');
    expect(res.body).toHaveProperty('board');
  });

  it('PUT /boards/:boardId/tasks/:id — should update a task', async () => {
    const res = await request(app.getHttpServer())
      .put(`/boards/${todoBoardId}/tasks/${taskId}`)
      .set('Authorization', `Bearer ${jwt}`)
      .send({ title: 'Updated E2E Task', priority: 'low' })
      .expect(200);

    expect(res.body).toHaveProperty('title', 'Updated E2E Task');
    expect(res.body).toHaveProperty('priority', 'low');
  });

  it('DELETE /boards/:boardId/tasks/:id — should delete a task', async () => {
    await request(app.getHttpServer())
      .delete(`/boards/${todoBoardId}/tasks/${taskId}`)
      .set('Authorization', `Bearer ${jwt}`)
      .expect(204);
  });

  it('DELETE /boards/:id — should delete a board', async () => {
    await request(app.getHttpServer())
      .delete(`/boards/${customBoardId}`)
      .set('Authorization', `Bearer ${jwt}`)
      .expect(204);
  });

  // ─── Validation ────────────────────────────────────────────────────

  it('POST /auth/register — should reject invalid payload', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email: 'not-an-email', password: '12' })
      .expect(400);

    expect(res.body).toHaveProperty('message');
  });

  it('POST /boards — should reject unauthenticated request', async () => {
    await request(app.getHttpServer())
      .post('/boards')
      .send({ title: 'Unauthorized Board' })
      .expect(401);
  });

  it('GET /boards/:id — should return 404 for non-existent board', async () => {
    await request(app.getHttpServer())
      .get('/boards/00000000-0000-0000-0000-000000000000')
      .set('Authorization', `Bearer ${jwt}`)
      .expect(404);
  });
});
