import { isNonEnglish } from './utils/language';
import { Reply } from './types';

type Domain = {
  id: string;
  keywords: string[];
  exclusionPatterns: RegExp[];
};

const DOMAINS: Domain[] = [
  {
    id: "dev",
    keywords: ["solidity", "zk", "contract", "deploy"],
    exclusionPatterns: [
      /"solidity"/,
      /"zk"/,
      /\bhe said\b.*solidity/i
    ]
  },
  {
    id: "design",
    keywords: ["figma", "ux", "wireframe", "prototype"],
    exclusionPatterns: [
      /figma account/i,
      /join my figma/i
    ]
  },
  {
    id: "security",
    keywords: ["audit", "reentrancy", "overflow", "mitigation"],
    exclusionPatterns: [
      /audit firm acquired/i,
      /security firm/i
    ]
  },
  {
    id: "crypto",
    keywords: ["tokenomics", "emissions", "liquidity"],
    exclusionPatterns: [
      /crypto market/i,
      /crypto price/i
    ]
  },
  {
    id: "governance",
    keywords: ["proposal", "vote", "delegate", "quorum"],
    exclusionPatterns: [
      /vote for me/i,
      /school election/i,
      /class president/i
    ]
  }
];

/**
 * Checks if text contains domain keyword outside exclusion contexts.
 */
function matchesDomain(text: string, domain: Domain): boolean {
  const lowerText = text.toLowerCase();

  for (const kw of domain.keywords) {
    if (lowerText.includes(kw)) {
      // Check exclusions
      for (const pattern of domain.exclusionPatterns) {
        if (pattern.test(text)) return false;
      }
      return true;
    }
  }
  return false;
}

/**
 * Calculates Radius: count of distinct knowledge domains engaged.
 * @param repliesToUser - Replies received by the user
 * @returns Radius score (integer ≥0)
 */
export function calculateRadius(repliesToUser: Reply[]): number {
  const engagedDomains = new Set<string>();

  for (const reply of repliesToUser) {
    // Skip non-English replies
    if (isNonEnglish(reply.text)) continue;

    for (const domain of DOMAINS) {
      if (matchesDomain(reply.text, domain)) {
        engagedDomains.add(domain.id);
      }
    }
  }

  return engagedDomains.size;
}

