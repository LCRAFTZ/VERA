#!/usr/bin/env node
import * as dotenv from 'dotenv';
import { NeynarAdapter } from '../../integration/src/adapters/NeynarAdapter';
import { UserDataFetcher } from '../../integration/src/fetchers/UserDataFetcher';
import { calculateVERA } from '../../core/src/veraEngine';
import { EASIssuer } from '../../integration/src/issuers/EASIssuer';

dotenv.config();

async function main() {
  const [fid, recipient] = process.argv.slice(2);
  if (!fid || !recipient) {
    console.error("Usage: node issue-attestation.ts <FID> <RECIPIENT_ADDRESS>");
    process.exit(1);
  }

  try {
    // Validate environment variables
    if (!process.env.NEYNAR_API_KEY) {
      throw new Error("NEYNAR_API_KEY environment variable is required");
    }
    if (!process.env.EAS_PRIVATE_KEY) {
      throw new Error("EAS_PRIVATE_KEY environment variable is required");
    }

    // Initialize components
    const neynar = new NeynarAdapter({ apiKey: process.env.NEYNAR_API_KEY });
    const fetcher = new UserDataFetcher(neynar);
    const issuer = new EASIssuer({
      privateKey: process.env.EAS_PRIVATE_KEY
    });

    // Fetch and calculate
    console.log(`Fetching data for FID ${fid}...`);
    const userData = await fetcher.fetchUserData(fid);
    const score = calculateVERA(
      fid,
      userData.casts,
      userData.replies,
      userData.accountAges,
      userData.replierScores
    );

    // Issue attestation
    console.log(`Issuing VERA attestation for ${score.veraScore}...`);
    const txHash = await issuer.issueCoreAttestation(fid, score, recipient);

    // Output
    console.log(`\n✅ Attestation issued on Sepolia!`);
    console.log(`   Transaction: ${txHash}`);
    console.log(`   Verify at: https://sepolia.easscan.org/attestation/${txHash}`);
    console.log(`   Score: Signal ${score.signal} • Gravity ${score.gravity} • Radius ${score.radius}`);
  } catch (error) {
    console.error("❌ Failed:", (error as Error).message);
    process.exit(1);
  }
}

main().catch((error) => {
  console.error("❌ Unexpected error:", (error as Error).message);
  process.exit(1);
});