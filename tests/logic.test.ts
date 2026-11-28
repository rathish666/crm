import { cleanPhone, telUrl, whatsappUrl } from '@/lib/contact';
import { isValidDateOnly, shopInputSchema } from '@/lib/validation';
import { initials } from '@/theme/tokens';

const valid = { shopName: 'Blue Bottle', phone: '+91 98765 43210', city: 'Puducherry', followUpAt: null, conversation: '' };

describe('validation', () => {
  it('accepts a valid shop', () => {
    expect(shopInputSchema.safeParse(valid).success).toBe(true);
  });
  it('rejects missing name and bad phone', () => {
    expect(shopInputSchema.safeParse({ ...valid, shopName: '  ' }).success).toBe(false);
    expect(shopInputSchema.safeParse({ ...valid, phone: 'abc' }).success).toBe(false);
  });
  it('checks real calendar dates', () => {
    expect(isValidDateOnly('2026-02-29')).toBe(false);
    expect(isValidDateOnly('2028-02-29')).toBe(true);
    expect(shopInputSchema.safeParse({ ...valid, followUpAt: '2026-13-01' }).success).toBe(false);
  });
});

describe('contact helpers', () => {
  it('cleans phone numbers', () => {
    expect(cleanPhone('+91 (98765) 43-210')).toBe('+919876543210');
  });
  it('builds links only for usable numbers', () => {
    expect(telUrl('+91 98765 43210')).toBe('tel:+919876543210');
    expect(telUrl('12')).toBeNull();
    expect(whatsappUrl('+91 98765 43210')).toBe('https://wa.me/919876543210');
  });
});

describe('initials', () => {
  it('builds avatar initials', () => {
    expect(initials('Blue Bottle')).toBe('BB');
    expect(initials('cafe')).toBe('CA');
    expect(initials('  ')).toBe('?');
  });
});
