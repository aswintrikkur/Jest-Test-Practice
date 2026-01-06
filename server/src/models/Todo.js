const mongoose = require('mongoose');

/**
 * Todo schema for the TODO app
 * Fields:
 *  - title: todo task title (required)
 *  - description: optional task description
 *  - completed: boolean flag for completion status (default: false)
 *  - user: reference to the User who owns this todo
 *  - createdAt, updatedAt: automatic timestamps
 */
const todoSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    completed: { type: Boolean, default: false },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Todo', todoSchema);
