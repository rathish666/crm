import { z } from 'zod';

/** True when the string is a real calendar date in YYYY-MM-DD form. */
export function isValidDateOnly(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
  );
}

/**
 * Validation for the add-shop form.
 * All external input passes through here before it reaches SQLite.
 */
export const shopInputSchema = z.object({
  shopName: z
    .string()
    .trim()
    .min(1, 'Shop name is required')
    .max(120, 'Shop name is too long (max 120 characters)'),
  phone: z
    .string()
    .trim()
    .min(1, 'Phone number is required')
    .max(32, 'Phone number is too long')
    .regex(/^[0-9+()\-.\s]+$/, 'Use digits, spaces and + ( ) - only'),
  city: z
    .string()
    .trim()
    .min(1, 'City is required')
    .max(80, 'City is too long (max 80 characters)'),
  followUpAt: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use the format YYYY-MM-DD')
    .nullable()
    .refine((value) => value === null || isValidDateOnly(value), {
      message: 'That date does not exist',
    }),
  conversation: z
    .string()
    .trim()
    .max(2000, 'Conversation is too long (max 2000 characters)'),
});

export const shopIdSchema = z.string().uuid('Invalid shop ID');

export type ShopInputValues = z.infer<typeof shopInputSchema>;
