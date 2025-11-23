#!/usr/bin/env node
import * as dotenv from 'dotenv';
dotenv.config();

import { NeynarAdapter } from '../../integration/src/adapters/NeynarAdapter';
import { UserDataFetcher } from '../../integration/src/fetchers/UserDataFetcher';
import { calculateVERA } from '../../core/src/veraEngine';

async function main() {
  const fid = process.argv[2];
  if (!fid) {
    console.error("Usage: node full-simulate.ts <FID>");
    process.exit(1);
  }

  try {
    // Initialize adapter
    const neynar = new NeynarAdapter({
      apiKey: process.env.NEYNAR_API_KEY || "YOUR_KEY_HERE"
    });

    // Fetch user data
    const fetcher = new UserDataFetcher(neynar);
    console.log(`Fetching data for FID ${fid}...`);
    const userData = await fetcher.fetchUserData(fid);

    if (userData.casts.length === 0) {
      console.log("No casts found in last 30 days.");
      return;
    }

    // Calculate VERA
    console.log(`Calculating VERA score for ${userData.casts.length} casts and ${userData.replies.length} replies...`);
    const score = calculateVERA(
      fid,
      userData.casts,
      userData.replies,
      userData.accountAges,
      userData.replierScores
    );

    // Output
    console.log(`\n✅ VERA Score for FID ${fid}:`);
    console.log(`   Signal: ${score.signal}`);
    console.log(`   Gravity: ${score.gravity}`);
    console.log(`   Radius: ${score.radius}`);
    console.log(`   VERA: ${score.veraScore}`);
    console.log(`   Language: ${score.language}`);
    console.log(`\nℹ️  Note: v1 uses stubbed replier scores (50) and account ages (30 days).`);
  } catch (error) {
    console.error("❌ Simulation failed:", (error as Error).message);
    process.exit(1);
  }
}

main();