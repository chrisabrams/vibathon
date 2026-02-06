import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Tailwind class merge utility (required by ShadCN)
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
