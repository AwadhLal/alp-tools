import {
  FileText,
  Image as ImageIcon,
  GraduationCap,
  Code2,
  Wrench,
  Briefcase,
  Sparkles,
} from 'lucide-react';

export const CATEGORY_THEME = {
  pdf: {
    icon: FileText,
    iconBg: 'bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400',
    hoverBorder: 'hover:border-red-300 dark:hover:border-red-800',
    accentText: 'text-red-600 dark:text-red-400',
  },
  image: {
    icon: ImageIcon,
    iconBg: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400',
    hoverBorder: 'hover:border-emerald-300 dark:hover:border-emerald-800',
    accentText: 'text-emerald-600 dark:text-emerald-400',
  },
  student: {
    icon: GraduationCap,
    iconBg: 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400',
    hoverBorder: 'hover:border-blue-300 dark:hover:border-blue-800',
    accentText: 'text-blue-600 dark:text-blue-400',
  },
  developer: {
    icon: Code2,
    iconBg: 'bg-purple-50 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400',
    hoverBorder: 'hover:border-purple-300 dark:hover:border-purple-800',
    accentText: 'text-purple-600 dark:text-purple-400',
  },
  utility: {
    icon: Wrench,
    iconBg: 'bg-orange-50 text-orange-600 dark:bg-orange-950/60 dark:text-orange-400',
    hoverBorder: 'hover:border-orange-300 dark:hover:border-orange-800',
    accentText: 'text-orange-600 dark:text-orange-400',
  },
  business: {
    icon: Briefcase,
    iconBg: 'bg-teal-50 text-teal-600 dark:bg-teal-950/60 dark:text-teal-400',
    hoverBorder: 'hover:border-teal-300 dark:hover:border-teal-800',
    accentText: 'text-teal-600 dark:text-teal-400',
  },
  ai: {
    icon: Sparkles,
    iconBg: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400',
    hoverBorder: 'hover:border-indigo-300 dark:hover:border-indigo-800',
    accentText: 'text-indigo-600 dark:text-indigo-400',
  },
};

export function getCategoryTheme(categorySlug) {
  return CATEGORY_THEME[categorySlug] || CATEGORY_THEME.utility;
}
