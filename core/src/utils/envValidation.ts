/**
 * Environment variable validation for VERA Protocol
 * Ensures all required environment variables are set before the application starts.
 */

/**
 * Validates that all required environment variables are present
 * @throws Error if any required variable is missing
 */
export function validateEnvironment(): void {
    const required = [
        'NEYNAR_API_KEY'
    ];

    const missing: string[] = [];

    for (const varName of required) {
        if (!process.env[varName]) {
            missing.push(varName);
        }
    }

    if (missing.length > 0) {
        const error = `
╔══════════════════════════════════════════════════════════╗
║  VERA Protocol - Missing Environment Variables          ║
╚══════════════════════════════════════════════════════════╝

The following required environment variables are not set:
${missing.map(v => `  • ${v}`).join('\n')}

Please create a .env file in the project root with these variables.
You can use .env.example as a template:

  cp .env.example .env

Then edit .env and add your actual values.

For more information, see: README.md#environment-setup
`;
        throw new Error(error);
    }
}

/**
 * Validates EAS-specific environment variables (optional feature)
 * @returns true if EAS is configured, false otherwise
 */
export function isEASConfigured(): boolean {
    return !!process.env.EAS_PRIVATE_KEY;
}

/**
 * Get environment variable with type safety
 */
export function getEnv(key: string, defaultValue?: string): string {
    const value = process.env[key];
    if (value === undefined) {
        if (defaultValue !== undefined) {
            return defaultValue;
        }
        throw new Error(`Environment variable ${key} is required but not set`);
    }
    return value;
}

/**
 * Load and validate environment on module import
 */
export function initializeEnvironment(): void {
    // Load .env file if present
    try {
        require('dotenv').config();
    } catch (error) {
        // dotenv not installed or .env doesn't exist - that's ok for some environments
    }

    // Validate required variables
    validateEnvironment();

    console.log('✓ Environment variables validated successfully');
    if (isEASConfigured()) {
        console.log('✓ EAS blockchain features enabled');
    } else {
        console.log('⚠ EAS blockchain features disabled (EAS_PRIVATE_KEY not set)');
    }
}
