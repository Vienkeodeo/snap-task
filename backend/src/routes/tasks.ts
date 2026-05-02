import { Router } from 'express';
import { query, queryOne } from '../config/database.js';
import { CreateTaskSchema } from '../types/index.js';
import type { Task, CreateTaskInput } from '../types/index.js';
import { v4 as uuidv4 } from 'uuid';

export const tasksRouter = Router();

// GET /api/tasks — Lấy danh sách tasks
tasksRouter.get('/', async (req, res) => {
  try {
    const { status, action_type, limit = '20', offset = '0' } = req.query;
    let sql = 'SELECT * FROM tasks WHERE 1=1';
    const params: any[] = [];
    let idx = 1;

    if (status) { sql += ` AND status = $${idx++}`; params.push(status); }
    if (action_type) { sql += ` AND action_type = $${idx++}`; params.push(action_type); }

    sql += ` ORDER BY created_at DESC LIMIT $${idx++} OFFSET $${idx++}`;
    params.push(Number(limit), Number(offset));

    const tasks = await query<Task>(sql, params);
    res.json({ tasks, count: tasks.length });
  } catch (err) {
    console.error('GET /api/tasks error:', err);
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

// GET /api/tasks/:id
tasksRouter.get('/:id', async (req, res) => {
  try {
    const task = await queryOne<Task>(
      'SELECT * FROM tasks WHERE id = $1',
      [req.params.id]
    );
    if (!task) return res.status(404).json({ error: 'Task not found' });
    res.json(task);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch task' });
  }
});

// POST /api/tasks — Tạo task mới
tasksRouter.post('/', async (req, res) => {
  try {
    const parsed = CreateTaskSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Validation failed', details: parsed.error.flatten() });
    }

    const data: CreateTaskInput = parsed.data;
    const id = uuidv4();
    const now = new Date().toISOString();

    const task = await queryOne<Task>(
      `INSERT INTO tasks (id, title, description, action_type, priority, status, due_date, extracted_data, image_url, location, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, 'pending', $6, $7, $8, $9, $10, $10)
       RETURNING *`,
      [id, data.title, data.description || null, data.action_type, data.priority,
       data.due_date || null, data.extracted_data ? JSON.stringify(data.extracted_data) : null,
       data.image_url || null, data.location || null, now]
    );

    res.status(201).json(task);
  } catch (err) {
    console.error('POST /api/tasks error:', err);
    res.status(500).json({ error: 'Failed to create task' });
  }
});

// PATCH /api/tasks/:id — Cập nhật task
tasksRouter.patch('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const fields: string[] = [];
    const values: any[] = [];
    let idx = 1;

    const allowed = ['title', 'description', 'action_type', 'priority', 'status', 'due_date', 'location'];
    for (const key of allowed) {
      if (key in req.body) {
        fields.push(`${key} = $${idx++}`);
        values.push(req.body[key]);
      }
    }

    if (fields.length === 0) return res.status(400).json({ error: 'No fields to update' });

    fields.push(`updated_at = $${idx++}`);
    values.push(new Date().toISOString());
    values.push(id);

    const task = await queryOne<Task>(
      `UPDATE tasks SET ${fields.join(', ')} WHERE id = $${idx} RETURNING *`,
      values
    );

    if (!task) return res.status(404).json({ error: 'Task not found' });
    res.json(task);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update task' });
  }
});

// DELETE /api/tasks/:id
tasksRouter.delete('/:id', async (req, res) => {
  try {
    const result = await query(
      'DELETE FROM tasks WHERE id = $1 RETURNING id',
      [req.params.id]
    );
    if (result.length === 0) return res.status(404).json({ error: 'Task not found' });
    res.json({ message: 'Task deleted', id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete task' });
  }
});
