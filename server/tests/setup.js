// tests/setup.js
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongoServer;

/**
 * Starts mongodb-memory-server and connects mongoose.
 * Also clears DB before each test and tears down after all tests.
 */
beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  // With modern mongoose versions the `useNewUrlParser` and
  // `useUnifiedTopology` options are not needed (and can cause
  // a MongoParseError when passed). Just pass the URI and let
  // mongoose use the correct defaults.
  await mongoose.connect(uri);
});

afterEach(async () => {
  // Clear all collections after each test
  const collections = Object.keys(mongoose.connection.collections);
  for (const name of collections) {
    await mongoose.connection.collections[name].deleteMany({});
  }
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  if (mongoServer) {
    await mongoServer.stop();
  }
});
