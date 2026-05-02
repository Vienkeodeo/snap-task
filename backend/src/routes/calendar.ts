import { Router } from 'express';
import { query, queryOne } from '../config/database.js';
import type { CalendarEvent } from '../types/index.js';
import { v4 as uuidv4 } from 'uuid';

export const calendarRouter = Router();

// POST /api/calendar/create — Tạo sự kiện calendar
calendarRouter.post('/create', async (req, res) => {
  try {
    const { task_id, title, description, start_date, end_date, location, all_day } = req.body;

    if (!title || !start_date) {
      return res.status(400).json({ error: 'title and start_date are required' });
    }

    const id = uuidv4();
    const event = await queryOne<CalendarEvent>(
      `INSERT INTO calendar_events (id, task_id, title, description, start_date, end_date, location, all_day, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
      [id, task_id || null, title, description || null, start_date, end_date || null, location || null, all_day || false, new Date().toISOString()]
    );

    res.status(201).json(event);
  } catch (err) {
    console.error('Create calendar event error:', err);
    res.status(500).json({ error: 'Failed to create calendar event' });
  }
});

// GET /api/calendar — Lấy danh sách sự kiện
calendarRouter.get('/', async (req, res) => {
  try {
    const { from, to } = req.query;
    let sql = 'SELECT * FROM calendar_events WHERE 1=1';
    const params: any[] = [];
    let idx = 1;

    if (from) { sql += ` AND start_date >= $${idx++}`; params.push(from); }
    if (to) { sql += ` AND start_date <= $${idx++}`; params.push(to); }
    sql += ' ORDER BY start_date ASC';

    const events = await query<CalendarEvent>(sql, params);
    res.json({ events });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch calendar events' });
  }
});

// GET /api/calendar/:id
calendarRouter.get('/:id', async (req, res) => {
  try {
    const event = await queryOne<CalendarEvent>(
      'SELECT * FROM calendar_events WHERE id = $1',
      [req.params.id]
    );
    if (!event) return res.status(404).json({ error: 'Event not found' });
    res.json(event);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch event' });
  }
});

// DELETE /api/calendar/:id
calendarRouter.delete('/:id', async (req, res) => {
  try {
    await query('DELETE FROM calendar_events WHERE id = $1', [req.params.id]);
    res.json({ message: 'Event deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete event' });
  }
});
