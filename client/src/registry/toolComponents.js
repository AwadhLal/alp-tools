import { lazy } from 'react';

export const TOOL_COMPONENT_MAP = {
  // PDF Tools
  'merge-pdf': lazy(() => import('@/features/pdf-tools/MergePdfTool')),
  'split-pdf': lazy(() => import('@/features/pdf-tools/SplitPdfTool')),
  'compress-pdf': lazy(() => import('@/features/pdf-tools/CompressPdfTool')),
  'jpg-to-pdf': lazy(() => import('@/features/pdf-tools/JpgToPdfTool')),
  'pdf-to-jpg': lazy(() => import('@/features/pdf-tools/PdfToJpgTool')),
  'rotate-pdf': lazy(() => import('@/features/pdf-tools/RotatePdfTool')),
  'protect-pdf': lazy(() => import('@/features/pdf-tools/ProtectPdfTool')),
  'unlock-pdf': lazy(() => import('@/features/pdf-tools/UnlockPdfTool')),

  // Image Tools
  'image-compressor': lazy(() => import('@/features/image-tools/ImageCompressorTool')),
  'image-resizer': lazy(() => import('@/features/image-tools/ImageResizerTool')),
  'image-cropper': lazy(() => import('@/features/image-tools/ImageCropperTool')),
  'image-converter': lazy(() => import('@/features/image-tools/ImageConverterTool')),
  'passport-size-photo-maker': lazy(() => import('@/features/image-tools/PassportPhotoTool')),
  'signature-resizer': lazy(() => import('@/features/image-tools/SignatureResizerTool')),
  'background-remover': lazy(() => import('@/features/image-tools/BackgroundRemoverTool')),
  'image-to-text': lazy(() => import('@/features/image-tools/ImageToTextTool')),

  // Student Tools
  'cgpa-calculator': lazy(() => import('@/features/student-tools/CgpaCalculatorTool')),
  'percentage-calculator': lazy(() => import('@/features/student-tools/PercentageCalculatorTool')),
  'attendance-calculator': lazy(() => import('@/features/student-tools/AttendanceCalculatorTool')),
  'marks-calculator': lazy(() => import('@/features/student-tools/MarksCalculatorTool')),
  'study-planner': lazy(() => import('@/features/student-tools/StudyPlannerTool')),
  'resume-builder': lazy(() => import('@/features/student-tools/ResumeBuilderTool')),
  'typing-speed-test': lazy(() => import('@/features/student-tools/TypingSpeedTestTool')),
  'word-counter': lazy(() => import('@/features/student-tools/WordCounterTool')),

  // Developer Tools
  'json-formatter': lazy(() => import('@/features/developer-tools/JsonFormatterTool')),
  'base64-encoder-decoder': lazy(() => import('@/features/developer-tools/Base64Tool')),
  'jwt-decoder': lazy(() => import('@/features/developer-tools/JwtDecoderTool')),
  'regex-tester': lazy(() => import('@/features/developer-tools/RegexTesterTool')),
  'uuid-generator': lazy(() => import('@/features/developer-tools/UuidGeneratorTool')),
  'color-picker': lazy(() => import('@/features/developer-tools/ColorPickerTool')),
  'html-preview': lazy(() => import('@/features/developer-tools/HtmlPreviewTool')),
  'url-encoder-decoder': lazy(() => import('@/features/developer-tools/UrlEncoderTool')),

  // Utility Tools
  'age-calculator': lazy(() => import('@/features/utility-tools/AgeCalculatorTool')),
  'emi-calculator': lazy(() => import('@/features/utility-tools/EmiCalculatorTool')),
  'qr-code-generator': lazy(() => import('@/features/utility-tools/QrCodeGeneratorTool')),
  'password-generator': lazy(() => import('@/features/utility-tools/PasswordGeneratorTool')),
  'unit-converter': lazy(() => import('@/features/utility-tools/UnitConverterTool')),
  'discount-calculator': lazy(() => import('@/features/utility-tools/DiscountCalculatorTool')),
  'date-calculator': lazy(() => import('@/features/utility-tools/DateCalculatorTool')),
  'text-case-converter': lazy(() => import('@/features/utility-tools/TextCaseConverterTool')),

  // Business Tools
  'invoice-generator': lazy(() => import('@/features/business-tools/InvoiceGeneratorTool')),
  'quotation-generator': lazy(() => import('@/features/business-tools/QuotationGeneratorTool')),
  'gst-calculator': lazy(() => import('@/features/business-tools/GstCalculatorTool')),
  'profit-calculator': lazy(() => import('@/features/business-tools/ProfitCalculatorTool')),
  'digital-visiting-card': lazy(() => import('@/features/business-tools/DigitalVisitingCardTool')),
  'bill-generator': lazy(() => import('@/features/business-tools/BillGeneratorTool')),
  'expense-tracker': lazy(() => import('@/features/business-tools/ExpenseTrackerTool')),
  'udhaar-manager': lazy(() => import('@/features/business-tools/UdhaarManagerTool')),

  // AI Tools
  'ai-resume-analyzer': lazy(() => import('@/features/ai-tools/AiResumeAnalyzerTool')),
  'ai-email-writer': lazy(() => import('@/features/ai-tools/AiEmailWriterTool')),
  'ai-text-summarizer': lazy(() => import('@/features/ai-tools/AiTextSummarizerTool')),
  'ai-grammar-checker': lazy(() => import('@/features/ai-tools/AiGrammarCheckerTool')),
  'ai-application-writer': lazy(() => import('@/features/ai-tools/AiApplicationWriterTool')),
  'ai-interview-assistant': lazy(() => import('@/features/ai-tools/AiInterviewAssistantTool')),
  'ai-translator': lazy(() => import('@/features/ai-tools/AiTranslatorTool')),
  'ai-document-assistant': lazy(() => import('@/features/ai-tools/AiDocumentAssistantTool')),
};

export function getToolComponent(toolId) {
  return TOOL_COMPONENT_MAP[toolId] || null;
}
