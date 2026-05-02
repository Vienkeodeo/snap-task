import { z } from 'zod';

export const CreateTaskSchema = z.object({
  title: z.string().min(1).max(255),
  description: z.string().optional(),
  action_type: z.enum(['calendar', 'reminder', 'flashcard', 'note']),
  priority: z.enum(['low', 'medium', 'high']).default('medium'),
  due_date: z.string().datetime().optional(),
  extracted_data: z.record(z.any()).optional(),
  image_url: z.string().url().optional(),
  location: z.string().optional(),
});

export type CreateTaskInput = z.infer<typeof CreateTaskSchema>;

export interface Task {
  id: string;
  title: string;
  description: string | null;
  action_type: 'calendar' | 'reminder' | 'flashcard' | 'note';
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'completed' | 'dismissed';
  due_date: string | null;
  extracted_data: Record<string, any> | null;
  image_url: string | null;
  location: string | null;
  created_at: string;
  updated_at: string;
}

export interface AnalyzeResult {
  raw_text: string;
  summary: string;
  extracted_entities: {
    dates: string[];
    locations: string[];
    tasks: string[];
    numbers: string[];
    emails: string[];
    phone_numbers: string[];
  };
  suggested_action: {
    type: 'calendar' | 'reminder' | 'flashcard' | 'note';
    title: string;
    description: string;
    confidence: number;
  };
}

export interface Flashcard {
  id: string;
  task_id: string;
  front: string;
  back: string;
  notes: string | null;
  created_at: string;
}

export interface CalendarEvent {
  id: string;
  task_id: string;
  title: string;
  description: string | null;
  start_date: string;
  end_date: string | null;
  location: string | null;
  all_day: boolean;
  created_at: string;
}
