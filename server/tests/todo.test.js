const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

const TodoControllers = require('../src/controllers/todo.controllers');
const User = require('../src/models/User');
const Todo = require('../src/models/Todo');

let mongoServer;

// simple mock response builder
function mockResponse() {
  const res = {};
  res.status = function (code) {
    this.statusCode = code;
    return this;
  };
  res.json = function (payload) {
    this.body = payload;
    return this;
  };
  return res;
}

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) await mongoServer.stop();
});

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri, { useNewUrlParser: true, useUnifiedTopology: true });
});

beforeEach(async () => {
  // clear DB between tests
  const collections = await mongoose.connection.db.collections();
  for (let coll of collections) {
    await coll.deleteMany({});
  }
});

describe('Todo controllers', () => {
  let user;

  beforeEach(async () => {
    // create a test user to own todos
    user = await User.create({ name: 'Test User', email: 'test@example.com', password: 'password123' });
  });

  test('create todo', async () => {
    const req = { body: { title: 'Write tests', description: 'Create unit tests for todo' }, user };
    const res = mockResponse();

    await TodoControllers.createTodo(req, res, jest.fn());

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('todo');
    const todo = res.body.todo;
    expect(todo).toHaveProperty('title', 'Write tests');
    expect(todo).toHaveProperty('description', 'Create unit tests for todo');
    expect(todo).toHaveProperty('completed', false);

    // ensure it exists in DB
    const dbTodo = await Todo.findById(todo._id).lean();
    expect(dbTodo).toBeTruthy();
    expect(String(dbTodo.user)).toBe(String(user._id));
  });

  test('view todos (list & single)', async () => {
    // create two todos
    const t1 = await Todo.create({ title: 'T1', user: user._id });
    const t2 = await Todo.create({ title: 'T2', user: user._id });

    // list
    const listReq = { user };
    const listRes = mockResponse();
    await TodoControllers.getTodos(listReq, listRes, jest.fn());
    expect(listRes.statusCode).toBe(200);
    expect(Array.isArray(listRes.body.todos)).toBe(true);
    expect(listRes.body.todos.length).toBe(2);

    // single
    const singleReq = { user, params: { id: t1._id } };
    const singleRes = mockResponse();
    await TodoControllers.getTodoById(singleReq, singleRes, jest.fn());
    expect(singleRes.statusCode).toBe(200);
    expect(singleRes.body.todo).toHaveProperty('title', 'T1');
  });

  test('edit todo', async () => {
    const todo = await Todo.create({ title: 'Old', description: 'old', user: user._id });

    const req = { user, params: { id: todo._id }, body: { title: 'New', completed: true } };
    const res = mockResponse();

    await TodoControllers.updateTodo(req, res, jest.fn());

    expect(res.statusCode).toBe(200);
    expect(res.body.todo).toHaveProperty('title', 'New');
    expect(res.body.todo).toHaveProperty('completed', true);

    const dbTodo = await Todo.findById(todo._id).lean();
    expect(dbTodo.title).toBe('New');
    expect(dbTodo.completed).toBe(true);
  });

  test('delete todo', async () => {
    const todo = await Todo.create({ title: 'ToDelete', user: user._id });

    const req = { user, params: { id: todo._id } };
    const res = mockResponse();

    await TodoControllers.deleteTodo(req, res, jest.fn());

    expect(res.statusCode).toBe(200);
    // confirm removed from DB
    const dbTodo = await Todo.findById(todo._id).lean();
    expect(dbTodo).toBeNull();
  });
});
