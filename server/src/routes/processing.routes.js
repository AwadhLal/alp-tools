import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import multer from 'multer';
import { env } from '../config/env.js';
import {
  compressPdf,
  protectPdf,
  removeBackground,
  unlockPdf,
} from '../controllers/processing.controller.js';
import { optionalAuth } from '../middlewares/auth.js';

const router = Router();

const processingLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many file processing requests. Please try again shortly.',
    error: { code: 'RATE_LIMITED', details: [] },
  },
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: Math.max(env.MAX_UPLOAD_SIZE_MB, 50) * 1024 * 1024,
    files: 1,
  },
});

router.use(processingLimiter, optionalAuth);

router.post('/pdf/compress', upload.single('file'), compressPdf);
router.post('/pdf/protect', upload.single('file'), protectPdf);
router.post('/pdf/unlock', upload.single('file'), unlockPdf);
router.post('/image/remove-background', upload.single('file'), removeBackground);

export default router;
