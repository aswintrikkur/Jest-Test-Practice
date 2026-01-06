// src/app.js
const express = require('express');
const cookieParser = require('cookie-parser');

// Route files (you'll create these next)
const authRoutes = require('./routes/auth.routes');
// const userRoutes = require('./routes/user.routes');
const todoRoutes = require('./routes/todo.routes');

const app = express();

// Middlewares
app.use(express.json());
app.use(cookieParser());

// API routes
app.use('/api/auth', authRoutes);
// app.use('/api/users', userRoutes);
app.use('/api/todos', todoRoutes);

// Health check / root
app.get('/', (req, res) => {
  res.json({ message: 'Todo API is running' });
});

// 404 handler
app.use((req, res, next) => {
  res.status(404).json({ message: 'Not found' });
});

// Basic error handler
// (later you can improve this for validation errors, etc.)
app.use((err, req, res, next) => {
  console.error(err);
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    message: err.message || 'Something went wrong',
  });
});

module.exports = app;
