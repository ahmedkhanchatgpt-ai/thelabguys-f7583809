/**
 * Security & Input Sanitization Utilities
 *
 * Where it runs: Client-side across contact forms, URL query pre-fills, and protected contact links.
 * How it works:
 *  1. sanitizeText() strips dangerous HTML/script delimiters, null bytes, and control characters
 *     before rendering or forwarding user-supplied strings.
 *  2. openProtectedEmail() validates email format and constructs `mailto:` URIs at click time,
 *     preventing plain personal Gmail addresses from sitting in static DOM markup for scraper bots.
 */

const UNSAFE_HTML_CHARS_REGEX = /[<>`]/g;

/**
 * Strips non-printable ASCII control bytes (keeps tab \t=9, newline \n=10, carriage return \r=13).
 */
function stripControlChars(input: string): string {
  let out = "";
  for (let i = 0; i < input.length; i++) {
    const code = input.charCodeAt(i);
    const isAllowedControl = code === 9 || code === 10 || code === 13;
    if ((code >= 32 && code !== 127) || isAllowedControl) {
      out += input[i];
    }
  }
  return out;
}

/**
 * Sanitizes untrusted text inputs (e.g., query parameters or form fields).
 * Strips control bytes and angle brackets while capping total length.
 */
export function sanitizeText(raw: string, maxLength = 500): string {
  if (!raw) return "";
  return stripControlChars(raw)
    .replace(UNSAFE_HTML_CHARS_REGEX, "")
    .trim()
    .slice(0, maxLength);
}

/**
 * Validates that a candidate email string has standard syntax without CRLF header injection.
 */
export function isSafeEmail(email: string): boolean {
  if (!email || /[\r\n]/.test(email)) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

/**
 * Opens the user's default email client safely at interaction time without exposing raw email
 * text inside static DOM elements (defends against automated email-harvesting crawlers).
 */
export function openProtectedEmail(email: string, subject = "Project Inquiry", body = ""): void {
  const cleanEmail = email.trim();
  if (!isSafeEmail(cleanEmail)) return;

  const params = new URLSearchParams();
  if (subject) params.set("subject", sanitizeText(subject, 120));
  if (body) params.set("body", sanitizeText(body, 2000));

  const query = params.toString();
  const href = `mailto:${cleanEmail}${query ? `?${query}` : ""}`;
  window.location.href = href;
}
