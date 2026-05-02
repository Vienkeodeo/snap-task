import { Router } from 'express';
import multer from 'multer';
import { analyzeImage } from '../services/geminiService.js';
import type { AnalyzeResult } from '../types/index.js';

export const analyzeRouter = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
});

// POST /api/analyze — Phân tích ảnh bằng AI
analyzeRouter.post('/', upload.single('image'), async (req, res) => {
  try {
    if (!req.file && !req.body.image_url) {
      return res.status(400).json({ error: 'No image provided' });
    }

    let imageData: string;
    let mimeType: string;

    if (req.file) {
      imageData = req.file.buffer.toString('base64');
      mimeType = req.file.mimetype;
    } else {
      imageData = req.body.image_url;
      mimeType = 'image/jpeg';
    }

    const result = await analyzeImage(imageData, mimeType) as AnalyzeResult;
    res.json(result);
  } catch (err: any) {
    console.error('Analyze error:', err);
    res.status(500).json({
      error: 'Failed to analyze image',
      details: err.message,
    });
  }
});

// POST /api/analyze/text — Phân tích text thuần (không có ảnh)
analyzeRouter.post('/text', async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: 'No text provided' });

    const result = await analyzeImage(text, 'text/plain') as AnalyzeResult;
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to analyze text', details: err.message });
  }
});
