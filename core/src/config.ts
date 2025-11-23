/**
 * Configuration for VERA Protocol v1
 * Centralized configuration to replace hard-coded values throughout the system.
 */

export interface VERAConfig {
    gravity: GravityConfig;
    signal: SignalConfig;
    radius: RadiusConfig;
    weights: WeightsConfig;
    api: APIConfig;
}

export interface GravityConfig {
    /**
     * Average thread depth on Farcaster (empirical, Neynar Q3 2025 data)
     */
    avgThreadDepth: number;

    /**
     * Maximum depth extension to prevent inflation
     */
    maxDepthExtension: number;

    /**
     * Minimum account age in days to count (anti-sybil)
     */
    minAccountAgeDays: number;

    /**
     * Window in hours to count replies after cast
     */
    replyWindowHours: number;
}

export interface SignalConfig {
    /**
     * Minimum account age for full continuity factor
     */
    minAccountAgeDays: number;

    /**
     * Minimum text length for constructive engagement
     */
    constructiveMinLength: number;

    /**
     * Continuity factors
     */
    continuityFactors: {
        repeated: number;      // >= 2 replies in thread
        new: number;           // First reply in thread
        newAccount: number;    // Account < 7 days old
    };
}

export interface RadiusConfig {
    /**
     * Knowledge domains with keywords and exclusions
     */
    domains: Domain[];
}

export interface Domain {
    id: string;
    name: string;
    keywords: string[];
    exclusionPatterns: string[]; // Will be converted to RegExp
}

export interface WeightsConfig {
    /**
     * VERA score component weights
     */
    signal: number;   // Default: 0.5 (50%)
    gravity: number;  // Default: 0.3 (30%)
    radius: number;   // Default: 0.2 (20%)
}

export interface APIConfig {
    /**
     * Neynar API configuration
     */
    neynar: {
        baseUrl: string;
        rateLimitRps: number;
        cacheTtlSeconds: number;
    };

    /**
     * EAS configuration
     */
    eas: {
        contractAddress: string;
        rpcUrl: string;
    };
}

/**
 * Default VERA configuration
 */
export const defaultConfig: VERAConfig = {
    gravity: {
        avgThreadDepth: 2.8,
        maxDepthExtension: 5,
        minAccountAgeDays: 3,
        replyWindowHours: 24
    },

    signal: {
        minAccountAgeDays: 7,
        constructiveMinLength: 15,
        continuityFactors: {
            repeated: 1.5,
            new: 1.0,
            newAccount: 0.5
        }
    },

    radius: {
        domains: [
            {
                id: "dev",
                name: "Development",
                keywords: ["solidity", "zk", "contract", "deploy"],
                exclusionPatterns: ['"solidity"', '"zk"', '\\bhe said\\b.*solidity']
            },
            {
                id: "design",
                name: "Design",
                keywords: ["figma", "ux", "wireframe", "prototype"],
                exclusionPatterns: ['figma account', 'join my figma']
            },
            {
                id: "security",
                name: "Security",
                keywords: ["audit", "reentrancy", "overflow", "mitigation"],
                exclusionPatterns: ['audit firm acquired', 'security firm']
            },
            {
                id: "crypto",
                name: "Crypto Economics",
                keywords: ["tokenomics", "emissions", "liquidity"],
                exclusionPatterns: ['crypto market', 'crypto price']
            },
            {
                id: "governance",
                name: "Governance",
                keywords: ["proposal", "vote", "delegate", "quorum"],
                exclusionPatterns: ['vote for me', 'school election', 'class president']
            }
        ]
    },

    weights: {
        signal: 0.5,
        gravity: 0.3,
        radius: 0.2
    },

    api: {
        neynar: {
            baseUrl: "https://api.neynar.com/v2",
            rateLimitRps: 10,
            cacheTtlSeconds: 900
        },
        eas: {
            contractAddress: "0x4200000000000000000000000000000000000021",
            rpcUrl: "https://sepolia.base.org"
        }
    }
};

/**
 * Get configuration with environment variable overrides
 */
export function getConfig(): VERAConfig {
    const config = { ...defaultConfig };

    // Allow environment variable overrides
    if (process.env.NEYNAR_BASE_URL) {
        config.api.neynar.baseUrl = process.env.NEYNAR_BASE_URL;
    }
    if (process.env.EAS_CONTRACT_ADDRESS) {
        config.api.eas.contractAddress = process.env.EAS_CONTRACT_ADDRESS;
    }
    if (process.env.EAS_RPC_URL) {
        config.api.eas.rpcUrl = process.env.EAS_RPC_URL;
    }

    return config;
}
