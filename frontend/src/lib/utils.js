import { Code2, Megaphone, CalendarDays, BookOpen } from 'lucide-react';

export const cx = (...classes) => classes.filter(Boolean).join(' ');

export const initials = (name) => name.split(' ').map((n) => n[0]).join('').slice(0, 2);

export const fmtDate = (date) =>
  date ? new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '';

export const isOverdue = (date) => date && new Date(date) < new Date('2026-09-09');

// Maps template.icon string values (from mockData templates) to actual lucide-react components
export const Icons = { Code2, Megaphone, CalendarDays, BookOpen };
