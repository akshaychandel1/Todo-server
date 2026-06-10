const router = require('express').Router();
const auth = require('../middleware/auth');
const Todo = require('../models/Todo');

function serialize(todo) {
  return {
    id: todo._id.toString(),
    title: todo.title,
    completed: todo.completed,
    priority: todo.priority,
    tags: todo.tags.map((t) => t.toString()),
    dueDate: todo.dueDate || null,
    createdAt: todo.createdAt.toISOString(),
  };
}

router.get('/', auth, async (req, res) => {
  try {
    const todos = await Todo.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.json(todos.map(serialize));
  } catch (err) {
    console.error('GET /todos error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const { title, priority = 'medium', tags = [], dueDate = null } = req.body;
    if (!title?.trim()) return res.status(400).json({ message: 'Title is required' });

    const todo = await Todo.create({
      userId: req.userId,
      title: title.trim(),
      priority,
      tags,
      dueDate: dueDate || null,
    });
    res.status(201).json(serialize(todo));
  } catch (err) {
    console.error('POST /todos error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.patch('/:id', auth, async (req, res) => {
  try {
    const todo = await Todo.findOne({ _id: req.params.id, userId: req.userId });
    if (!todo) return res.status(404).json({ message: 'Todo not found' });

    const { title, completed, priority, tags, dueDate } = req.body;
    if (title !== undefined) todo.title = title.trim();
    if (completed !== undefined) todo.completed = completed;
    if (priority !== undefined) todo.priority = priority;
    if (tags !== undefined) todo.tags = tags;
    if (dueDate !== undefined) todo.dueDate = dueDate || null;

    await todo.save();
    res.json(serialize(todo));
  } catch (err) {
    console.error('PATCH /todos/:id error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    const result = await Todo.deleteOne({ _id: req.params.id, userId: req.userId });
    if (result.deletedCount === 0)
      return res.status(404).json({ message: 'Todo not found' });
    res.json({ success: true });
  } catch (err) {
    console.error('DELETE /todos/:id error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
