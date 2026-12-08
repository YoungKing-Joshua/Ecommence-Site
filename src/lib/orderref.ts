import { randomBytes } from "node:crypto";

// 32 characters with no 0/O/1/I, so a uniform byte-to-character mapping has no bias.
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** TS-XXXXX-XXXXX-XXXXX-XXXXX: 20 random characters = 100 bits, not guessable. */
export function newOrderRef() {
  const b = randomBytes(20);
  const c = Array.from(b, (x) => ALPHABET[x % 32]).join("");
  return "TS-" + c.match(/.{5}/g)!.join("-");
}

/** Accepts what people paste (lower case, missing dashes, spaces) and returns the stored form. */
export function normalizeRef(input: string) {
  const s = input.toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (!s.startsWith("TS")) return s;
  const rest = s.slice(2);
  // Orders placed before the longer format used TS- plus 8 characters.
  return rest.length <= 8 ? `TS-${rest}` : "TS-" + (rest.match(/.{1,5}/g) ?? []).join("-");
}

/** 0241234567 -> 024•••••67 */
export function maskPhone(phone: string) {
  const d = phone.replace(/[^\d+]/g, "");
  if (d.length <= 5) return "•".repeat(d.length);
  return d.slice(0, 3) + "•".repeat(d.length - 5) + d.slice(-2);
}