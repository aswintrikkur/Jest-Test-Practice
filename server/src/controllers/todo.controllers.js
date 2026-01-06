const Todo = require('../models/Todo');

/**
 * GET /api/todos
 * Get all todos for the logged-in user
 */
exports.getTodos = async (req, res, next) => {
  try {
    const userId = req.user && req.user._id ? req.user._id : req.user;
    const todos = await Todo.find({ user: userId }).sort({ createdAt: -1 });

    res.status(200).json({ message: 'Todos retrieved successfully', todos });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/todos/:id
 * Get a single todo by ID (only if it belongs to the user)
 */
exports.getTodoById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user && req.user._id ? req.user._id : req.user;

    const todo = await Todo.findOne({ _id: id, user: userId });
    if (!todo) {
      return res.status(404).json({ message: 'Todo not found' });
    }

    res.status(200).json({ message: 'Todo retrieved successfully', todo });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/todos
 * Create a new todo for the logged-in user
 * Body: { title, description (optional) }
 */
exports.createTodo = async (req, res, next) => {
  try {
    const { title, description } = req.body || {};
    const userId = req.user && req.user._id ? req.user._id : req.user;

    if (!title) {
      return res.status(400).json({ message: 'Title is required' });
    }

    const todo = await Todo.create({ title, description, user: userId });

    res.status(201).json({ message: 'Todo created successfully', todo });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/todos/:id
 * Update a todo (title, description, completed status)
 */
exports.updateTodo = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user && req.user._id ? req.user._id : req.user;
    const { title, description, completed } = req.body || {};

    const todo = await Todo.findOne({ _id: id, user: userId });
    if (!todo) {
      return res.status(404).json({ message: 'Todo not found' });
    }

    if (title !== undefined) todo.title = title;
    if (description !== undefined) todo.description = description;
    if (completed !== undefined) todo.completed = completed;

    await todo.save();

    res.status(200).json({ message: 'Todo updated successfully', todo });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/todos/:id
 * Delete a specific todo
 */
exports.deleteTodo = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user && req.user._id ? req.user._id : req.user;

    const todo = await Todo.findOneAndDelete({ _id: id, user: userId });
    if (!todo) {
      return res.status(404).json({ message: 'Todo not found' });
    }

    res.status(200).json({ message: 'Todo deleted successfully', todo });
  } catch (error) {
    next(error);
  }
};
