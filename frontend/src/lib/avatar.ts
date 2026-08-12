/**
 * Generates a deterministic HSL color from a string (e.g. username).
 * Returns { bg, text, border } CSS color strings.
 */
export function avatarColorsFromName(name: string): {
  bg: string;
  text: string;
  border: string;
  shadow: string;
} {
  // Simple djb2-style hash
  let hash = 5381;
  for (let i = 0; i < name.length; i++) {
    hash = ((hash << 5) + hash) ^ name.charCodeAt(i);
    hash = hash >>> 0; // unsigned 32-bit
  }

  // Map hash to hue (0–360), fixed saturation & lightness for dark UI
  const hue = hash % 360;
  const saturation = 70;
  const lightness = 62; // bright enough to be visible on dark bg

  return {
    bg:     `hsla(${hue}, ${saturation}%, ${lightness}%, 0.18)`,
    text:   `hsl(${hue}, ${saturation}%, ${lightness}%)`,
    border: `hsla(${hue}, ${saturation}%, ${lightness}%, 0.35)`,
    shadow: `0 4px 14px hsla(${hue}, ${saturation}%, ${lightness}%, 0.35)`,
  };
}

/**
 * Returns the initials from a full name (e.g. "Jan Kowalski" → "JK").
 * Falls back to first character if only one word.
 */
export function nameInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}
