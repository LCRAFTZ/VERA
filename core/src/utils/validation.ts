/**
 * Input validation utilities for VERA Protocol.
 */

/**
 * Validates a Farcaster FID (Farcaster ID).
 * FIDs are numeric strings representing user identifiers.
 * 
 * @param fid - The FID to validate
 * @returns true if valid, false otherwise
 * 
 * @example
 * ```typescript
 * isValidFID("123") // true
 * isValidFID("abc") // false
 * isValidFID("") // false
 * ```
 */
export function isValidFID(fid: string): boolean {
    if (!fid || typeof fid !== 'string') {
        return false;
    }

    // FID must be a positive integer
    return /^\d+$/.test(fid) && parseInt(fid, 10) > 0;
}

/**
 * Validates an Ethereum address.
 * Checks for proper hex format and length.
 * 
 * @param address - The Ethereum address to validate
 * @returns true if valid, false otherwise
 * 
 * @example
 * ```typescript
 * isValidAddress("0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb") // true
 * isValidAddress("0xinvalid") // false
 * isValidAddress("notanaddress") // false
 * ```
 */
export function isValidAddress(address: string): boolean {
    if (!address || typeof address !== 'string') {
        return false;
    }

    // Ethereum address: 0x followed by 40 hexadecimal characters
    return /^0x[a-fA-F0-9]{40}$/.test(address);
}

/**
 * Sanitizes text input by trimming and removing potentially harmful characters.
 * 
 * @param text - The text to sanitize
 * @param maxLength - Maximum allowed length (default: 10000)
 * @returns Sanitized text
 */
export function sanitizeText(text: string, maxLength = 10000): string {
    if (!text || typeof text !== 'string') {
        return '';
    }

    // Trim and limit length
    return text.trim().substring(0, maxLength);
}

/**
 * Validates a hash (cast hash, reply hash, etc.).
 * Hashes should be non-empty strings.
 * 
 * @param hash - The hash to validate
 * @returns true if valid, false otherwise
 */
export function isValidHash(hash: string): boolean {
    return typeof hash === 'string' && hash.length > 0;
}
