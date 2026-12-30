import { z } from 'zod';

export const ToolDefinitionSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  slug: z.string().min(1),
  category: z.enum(['pdf', 'image', 'student', 'developer', 'utility', 'business', 'ai']),
  description: z.string().min(1),
  icon: z.string().min(1),
  processingMode: z.enum(['client', 'server', 'hybrid']),
  accessLevel: z.enum(['free', 'pro', 'business']),
  status: z.enum(['active', 'disabled', 'maintenance']),
  featured: z.boolean().default(false),
  popular: z.boolean().default(false),
  acceptedFormats: z.array(z.string()).default([]),
  maxFileSizeMB: z.number().nonnegative().default(0),
  keywords: z.array(z.string()).default([]),
  seoTitle: z.string().min(1),
  seoDescription: z.string().min(1),
  version: z.string().default('1.0.0'),
});
