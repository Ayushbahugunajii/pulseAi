import { Code2, Megaphone, CalendarDays, BookOpen } from 'lucide-react';

export const cx = (...classes) => classes.filter(Boolean).join(' ');

export const initials = (name) => name.split(' ').map((n) => n[0]).join('').slice(0, 2);

export const fmtDate = (date) =>
  date ? new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '';

export const isOverdue = (date) => {
  if (!date) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(date) < today;
};

export function toTitleCase(str) {
  if (!str || typeof str !== 'string') return '';
  const trimmed = str.trim();
  if (!trimmed) return '';
  return trimmed
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

export const Icons = { Code2, Megaphone, CalendarDays, BookOpen };
