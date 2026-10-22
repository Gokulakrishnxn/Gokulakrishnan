// The address is stored encoded (reversed, then base64) so it never appears as plain text
// in the HTML or the JavaScript bundles, which keeps simple scrapers from harvesting it.
const EMAIL_CODE = "bW9jLmxpYW1nQG54bmhzaXJrYWx1a29H";

export function decodeEmail() {
  return atob(EMAIL_CODE).split("").reverse().join("");
}
