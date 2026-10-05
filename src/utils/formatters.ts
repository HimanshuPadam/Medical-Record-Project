/**
 * Formats a doctor's name to ensure it has a single "Dr." prefix.
 * If the student/user already typed "Dr.", "Dr", "dr.", "dr", "Doctor.", or "Doctor",
 * it avoids duplicate prefixes like "Dr. Dr." and standardizes to "Dr. <Name>".
 */
export const formatDoctorName = (name: string): string => {
  if (!name) return '';
  const trimmed = name.trim();
  if (!trimmed) return '';

  // Regex matches single or repeated title prefixes like "Dr.", "Dr", "dr.", "dr", "Doctor.", "Doctor"
  // followed by space, dot, or end of string.
  const prefixRegex = /^(?:(?:dr\.(?:\s*|$)|doctor\.(?:\s*|$)|dr(?:\s+|$)|doctor(?:\s+|$))\s*)+/i;

  if (prefixRegex.test(trimmed)) {
    return trimmed.replace(prefixRegex, 'Dr. ');
  }

  return `Dr. ${trimmed}`;
};
