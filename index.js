require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const authRoutes = require('./routes/auth');
const todosRoutes = require('./routes/todos');
const tagsRoutes = require('./routes/tags');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: ['http://localhost:5173','https://todo-client-pi-azure.vercel.app', 'http://localhost:4173'], credentials: true }));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/todos', todosRoutes);
app.use('/api/tags', tagsRoutes);

app.get('/api/health', (_req, res) => res.json({ ok: true }));

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });
