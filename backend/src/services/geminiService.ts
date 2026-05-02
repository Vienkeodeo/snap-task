import { visionModel, textModel } from '../config/gemini.js';
import type { AnalyzeResult } from '../types/index.js';

interface FlashcardCard {
  front: string;
  back: string;
  notes?: string;
}

const SYSTEM_PROMPT = `Bạn là một AI phân tích hình ảnh cho ứng dụng SnapTask. Nhiệm vụ của bạn:
1. Đọc và trích xuất TẤT CẢ văn bản từ hình ảnh (OCR thông minh)
2. Hiểu ngữ cảnh của nội dung
3. Trích xuất các entities: ngày tháng, địa điểm, số điện thoại, email, công việc
4. Gợi ý hành động cụ thể cho người dùng

Phân tích và trả về JSON với cấu trúc:
{
  "raw_text": "văn bản thuần túy trích xuất từ ảnh",
  "summary": "tóm tắt ngắn gọn nội dung",
  "extracted_entities": {
    "dates": ["các ngày tháng tìm được"],
    "locations": ["các địa điểm tìm được"],
    "tasks": ["các công việc cần làm tìm được"],
    "numbers": ["các con số quan trọng"],
    "emails": ["email tìm được"],
    "phone_numbers": ["số điện thoại tìm được"]
  },
  "suggested_action": {
    "type": "calendar" | "reminder" | "flashcard" | "note",
    "title": "tiêu đề hành động ngắn gọn",
    "description": "mô tả hành động chi tiết",
    "confidence": 0.0-1.0
  }
}

Luôn trả về JSON hợp lệ. Không giải thích thêm.`;

export async function analyzeImage(
  imageData: string,
  mimeType: string
): Promise<AnalyzeResult> {
  try {
    let result;

    if (mimeType === 'text/plain') {
      // Text-only analysis
      result = await textModel.generateContent([
        { text: SYSTEM_PROMPT },
        { text: `\n\nVăn bản cần phân tích:\n${imageData}` },
      ]);
    } else {
      // Image analysis
      const imagePart = {
        inlineData: {
          data: imageData,
          mimeType,
        },
      };
      const textPart = { text: SYSTEM_PROMPT };

      result = await visionModel.generateContent([textPart, imagePart]);
    }

    const response = result.response;
    const text = response.text();

    // Parse JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]) as AnalyzeResult;
    }

    // Fallback if no JSON found
    return {
      raw_text: text,
      summary: text.substring(0, 200),
      extracted_entities: {
        dates: [],
        locations: [],
        tasks: [],
        numbers: [],
        emails: [],
        phone_numbers: [],
      },
      suggested_action: {
        type: 'note',
        title: 'Ghi chú từ ảnh',
        description: text.substring(0, 500),
        confidence: 0.5,
      },
    };
  } catch (err: any) {
    console.error('Gemini analyzeImage error:', err);
    throw new Error(`AI analysis failed: ${err.message}`);
  }
}

const FLASHCARD_PROMPT = `Tạo flashcards học tập từ nội dung sau. Mỗi flashcard gồm:
- front: câu hỏi hoặc khái niệm (ngắn gọn, 1-2 dòng)
- back: câu trả lời hoặc giải thích (ngắn gọn, 1-3 dòng)

Trả về JSON array với format:
[
  {
    "front": "câu hỏi 1",
    "back": "câu trả lời 1",
    "notes": "ghi chú thêm (optional)"
  }
]

Tạo 3-10 flashcards tùy độ dài nội dung. Ưu tiên các khái niệm quan trọng nhất.`;

export async function generateFlashcards(
  content: string,
  type: 'text' | 'image'
): Promise<FlashcardCard[]> {
  try {
    let result;

    if (type === 'image') {
      result = await visionModel.generateContent([
        { text: FLASHCARD_PROMPT },
        {
          inlineData: {
            data: content,
            mimeType: 'image/jpeg',
          },
        },
      ]);
    } else {
      result = await textModel.generateContent([
        { text: FLASHCARD_PROMPT },
        { text: `\n\nNội dung:\n${content}` },
      ]);
    }

    const text = result.response.text();
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }

    return [];
  } catch (err: any) {
    console.error('Gemini generateFlashcards error:', err);
    throw new Error(`Flashcard generation failed: ${err.message}`);
  }
}
