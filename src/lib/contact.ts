/** Keeps digits and a leading + only, so the value is safe for tel: and wa.me links. */
export function cleanPhone(phone: string): string {
  const trimmed = phone.trim();
  const digits = trimmed.replace(/\D/g, '');
  return trimmed.startsWith('+') ? `+${digits}` : digits;
}

export function telUrl(phone: string): string | null {
  const cleaned = cleanPhone(phone);
  return cleaned.replace(/\D/g, '').length >= 5 ? `tel:${cleaned}` : null;
}

export function whatsappUrl(phone: string): string | null {
  const digits = cleanPhone(phone).replace(/\D/g, '');
  return digits.length >= 8 ? `https://wa.me/${digits}` : null;
}
