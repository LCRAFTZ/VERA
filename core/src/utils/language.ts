/**
 * Language detection utilities for VERA Protocol.
 * Detects if text is predominantly non-Latin (for English-only mode).
 */

/**
 * Detects if text is predominantly non-English based on Latin character ratio.
 * Returns true if <70% of characters are in Latin-1 Supplement or Latin Extended-A blocks.
 * 
 * @param text - The text to analyze
 * @returns true if text is non-English, false otherwise
 * 
 * @example
 * ```typescript
 * isNonEnglish("Hello world") // false
 * isNonEnglish("مرحبا") // true
 * isNonEnglish("") // true
 * ```
 */
export function isNonEnglish(text: string): boolean {
  if (!text || text.trim().length === 0) {
    return true;
  }

  let latinCharCount = 0;
  let totalCharCount = 0;

  for (const char of text) {
    // Skip whitespace characters
    if (/\s/.test(char)) {
      continue;
    }

    const codePoint = char.codePointAt(0) || 0;
    
    // Latin blocks: Basic Latin, Latin-1 Supplement, Latin Extended-A
    if ((codePoint >= 0x0000 && codePoint <= 0x007F) ||
        (codePoint >= 0x0080 && codePoint <= 0x00FF) ||
        (codePoint >= 0x0100 && codePoint <= 0x017F)) {
      latinCharCount++;
    }
    
    totalCharCount++;
  }

  if (totalCharCount === 0) {
    return true;
  }

  const latinRatio = latinCharCount / totalCharCount;
  return latinRatio < 0.7;
}
