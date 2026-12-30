export const TOOL_CATEGORIES = [
  {
    id: 'pdf',
    name: 'PDF Tools',
    slug: 'pdf',
    description: 'Merge, split, rotate, convert, and manage PDF documents securely.',
    icon: 'FileText',
    displayOrder: 1,
    isActive: true,
  },
  {
    id: 'image',
    name: 'Image Tools',
    slug: 'image',
    description: 'Compress, resize, crop, convert, and extract text from images.',
    icon: 'Image',
    displayOrder: 2,
    isActive: true,
  },
  {
    id: 'student',
    name: 'Student Tools',
    slug: 'student',
    description: 'Academic calculators, study planner, resume builder, and typing practice.',
    icon: 'GraduationCap',
    displayOrder: 3,
    isActive: true,
  },
  {
    id: 'developer',
    name: 'Developer Tools',
    slug: 'developer',
    description: 'Formatters, encoders, JWT decoder, regex tester, and web utilities.',
    icon: 'Code2',
    displayOrder: 4,
    isActive: true,
  },
  {
    id: 'utility',
    name: 'Daily Utility Tools',
    slug: 'utility',
    description: 'QR generator, password generator, age, EMI, unit, and date calculators.',
    icon: 'Wrench',
    displayOrder: 5,
    isActive: true,
  },
  {
    id: 'business',
    name: 'Business Tools',
    slug: 'business',
    description: 'Invoices, quotations, GST calculator, expense tracker, and udhaar ledger.',
    icon: 'Briefcase',
    displayOrder: 6,
    isActive: true,
  },
  {
    id: 'ai',
    name: 'AI Tools',
    slug: 'ai',
    description: 'AI-powered resume analysis, writing, summarization, and document Q&A.',
    icon: 'Sparkles',
    displayOrder: 7,
    isActive: true,
  },
];

export const CATEGORY_MAP = Object.fromEntries(
  TOOL_CATEGORIES.map((cat) => [cat.slug, cat])
);
