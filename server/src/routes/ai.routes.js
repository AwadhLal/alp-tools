import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import {
  getAiUsage,
  resumeAnalyzer,
  emailWriter,
  textSummarizer,
  grammarChecker,
  applicationWriter,
  interviewAssistant,
  translator,
  documentAssistant,
} from '../controllers/ai.controller.js';
import { requireAuth, requireDb } from '../middlewares/auth.js';
import { validateBody } from '../middlewares/validate.js';

const router = Router();

const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many AI requests per minute. Please slow down.',
    error: { code: 'RATE_LIMITED', details: [] },
  },
});

const resumeSchema = z.object({
  resumeText: z.string().trim().min(30).max(15000),
  jobDescription: z.string().trim().min(20).max(10000),
});

const emailSchema = z.object({
  purpose: z.string().trim().min(5).max(1000),
  recipientContext: z.string().trim().max(500).optional().default('Professional contact'),
  tone: z.enum(['formal', 'friendly', 'concise', 'persuasive']).default('formal'),
  length: z.enum(['short', 'medium', 'detailed']).default('medium'),
});

const summarizerSchema = z.object({
  text: z.string().trim().min(50).max(20000),
  length: z.enum(['short', 'medium', 'detailed']).default('medium'),
  format: z.enum(['paragraphs', 'bullet_points']).default('bullet_points'),
});

const grammarSchema = z.object({
  text: z.string().trim().min(5).max(10000),
});

const applicationSchema = z.object({
  applicationType: z.enum(['leave', 'college', 'job', 'formal_request', 'custom']),
  details: z.string().trim().min(10).max(4000),
  tone: z.enum(['formal', 'polite', 'urgent']).default('formal'),
});

const interviewSchema = z.object({
  role: z.string().trim().min(2).max(120),
  experienceLevel: z.enum(['fresher', 'junior', 'mid', 'senior']).default('junior'),
  focusArea: z.string().trim().max(300).optional().default('General technical and HR'),
});

const translatorSchema = z.object({
  text: z.string().trim().min(1).max(8000),
  sourceLanguage: z.string().trim().min(2).max(40).default('Auto-detect'),
  targetLanguage: z.string().trim().min(2).max(40),
});

const documentSchema = z.object({
  documentText: z.string().trim().min(20).max(25000),
  question: z.string().trim().min(3).max(1000),
});

router.use(requireDb, requireAuth, aiLimiter);

router.get('/usage', getAiUsage);
router.post('/resume-analyzer', validateBody(resumeSchema), resumeAnalyzer);
router.post('/email-writer', validateBody(emailSchema), emailWriter);
router.post('/summarizer', validateBody(summarizerSchema), textSummarizer);
router.post('/grammar-checker', validateBody(grammarSchema), grammarChecker);
router.post('/application-writer', validateBody(applicationSchema), applicationWriter);
router.post('/interview-assistant', validateBody(interviewSchema), interviewAssistant);
router.post('/translator', validateBody(translatorSchema), translator);
router.post('/document-assistant', validateBody(documentSchema), documentAssistant);

export default router;
