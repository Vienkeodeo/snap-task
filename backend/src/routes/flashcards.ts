import { Router } from 'express';
import { query, queryOne } from '../config/database.js';
import { generateFlashcards } from '../services/geminiService.js';
import type { Flashcard } from '../types/index.js';
import { v4 as uuidv4 } from 'uuid';

export const flashcardsRouter = Router();

// GET /api/flashcards/:taskId — Lấy flashcards theo task
flashcardsRouter.get('/:taskId', async (req, res) => {
  try {
    const flashcards = await query<Flashcard>(
      'SELECT * FROM flashcards WHERE task_id = $1 ORDER BY created_at ASC',
      [req.params.taskId]
    );
    res.json({ flashcards });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch flashcards' });
  }
});

// POST /api/flashcards/generate — Tạo flashcards từ ảnh hoặc text
flashcardsRouter.post('/generate', async (req, res) => {
  try {
    const { task_id, text, image_base64 } = req.body;
    if (!text && !image_base64) {
      return res.status(400).json({ error: 'No text or image provided' });
    }

    const cards = await generateFlashcards(text || image_base64, image_base64 ? 'image' : 'text');

    const inserted: Flashcard[] = [];
    for (const card of cards) {
      const id = uuidv4();
      const created = await queryOne<Flashcard>(
        `INSERT INTO flashcards (id, task_id, front, back, notes, created_at)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
        [id, task_id || null, card.front, card.back, card.notes || null, new Date().toISOString()]
      );
      if (inserted) inserted.push(inserted);
    }

    res.status(201).json({ flashcards: cards });
  } catch (err: any) {
    console.error('Generate flashcards error:', err);
    res.status(500).json({ error: 'Failed to generate flashcards', details: err.message });
  }
});

// DELETE /api/flashcards/:id
flashcardsRouter.delete('/:id', async (req, res) => {
  try {
    await query('DELETE FROM flashcards WHERE id = $1', [req.params.id]);
    res.json({ message: 'Flashcard deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete flashcard' });
  }
});

// PATCH /api/flashcards/:id — Cập nhật flashcard (VD: đánh dấu đã học)
flashcardsRouter.patch('/:id', async (req, res) => {
  try {
    const { front, back, notes } = req.body;
    const card = await queryOne<Flashcard>(
      `UPDATE flashcards SET front = COALESCE($1, front), back = COALESCE($2, back), notes = COALESCE($3, notes) WHERE id = $4 RETURNING *`,
      [front, back, notes, req.params.id]
    );
    if (!card) return res.status(404).json({ error: 'Flashcard not found' });
    res.json(card);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update flashcard' });
  }
});
