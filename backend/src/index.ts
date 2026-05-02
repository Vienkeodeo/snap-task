import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { tasksRouter } from './routes/tasks.js';
import { analyzeRouter } from './routes/analyze.js';
import { flashcardsRouter } from './routes/flashcards.js';
import { calendarRouter } from './routes/calendar.js';
import { healthRouter } from './routes/health.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({ origin: '*' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/health', healthRouter);
app.use('/api/tasks', tasksRouter);
app.use('/api/analyze', analyzeRouter);
app.use('/api/flashcards', flashcardsRouter);
app.use('/api/calendar', calendarRouter);

// Root
app.get('/', (_req, res) => {
  res.json({ name: 'SnapTask AI API', version: '1.0.0', status: 'running' });
});

app.listen(PORT, () => {
  console.log(`SnapTask API running on http://localhost:${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});
