import {
  Utensils,
  Bus,
  GraduationCap,
  ShoppingBag,
  Film,
  HeartPulse,
  Building2,
  MoreHorizontal,
} from 'lucide-react';

export const CATEGORIES = [
  {
    name: 'Food',
    color: '#0F4C81',
    bgClass: 'bg-blue-50',
    textClass: 'text-blue-800',
    borderClass: 'border-blue-200',
    dotClass: 'bg-[#0F4C81]',
    icon: Utensils,
  },
  {
    name: 'Travel',
    color: '#0D9488',
    bgClass: 'bg-teal-50',
    textClass: 'text-teal-800',
    borderClass: 'border-teal-200',
    dotClass: 'bg-teal-600',
    icon: Bus,
  },
  {
    name: 'Education',
    color: '#4F46E5',
    bgClass: 'bg-indigo-50',
    textClass: 'text-indigo-800',
    borderClass: 'border-indigo-200',
    dotClass: 'bg-indigo-600',
    icon: GraduationCap,
  },
  {
    name: 'Shopping',
    color: '#D97706',
    bgClass: 'bg-amber-50',
    textClass: 'text-amber-800',
    borderClass: 'border-amber-200',
    dotClass: 'bg-amber-600',
    icon: ShoppingBag,
  },
  {
    name: 'Entertainment',
    color: '#7C3AED',
    bgClass: 'bg-violet-50',
    textClass: 'text-violet-800',
    borderClass: 'border-violet-200',
    dotClass: 'bg-violet-600',
    icon: Film,
  },
  {
    name: 'Health',
    color: '#E11D48',
    bgClass: 'bg-rose-50',
    textClass: 'text-rose-800',
    borderClass: 'border-rose-200',
    dotClass: 'bg-rose-600',
    icon: HeartPulse,
  },
  {
    name: 'Hostel',
    color: '#0284C7',
    bgClass: 'bg-sky-50',
    textClass: 'text-sky-800',
    borderClass: 'border-sky-200',
    dotClass: 'bg-sky-600',
    icon: Building2,
  },
  {
    name: 'Other',
    color: '#64748B',
    bgClass: 'bg-slate-100',
    textClass: 'text-slate-700',
    borderClass: 'border-slate-200',
    dotClass: 'bg-slate-500',
    icon: MoreHorizontal,
  },
];

export const CATEGORY_MAP = Object.fromEntries(
  CATEGORIES.map((category) => [category.name, category])
);

export const CATEGORY_NAMES = CATEGORIES.map((category) => category.name);
