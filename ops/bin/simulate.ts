#!/usr/bin/env node

import { calculateVERA } from '../../core/src/veraEngine';
import * as fs from 'fs';
import * as path from 'path';

// Read mock data from /ops/mock/sample_user.json
const mockDataPath = path.join(__dirname, '../mock/sample_user.json');

try {
  const mockData = JSON.parse(fs.readFileSync(mockDataPath, 'utf8'));
  
  const result = calculateVERA(
    mockData.fid,
    mockData.casts,
    mockData.replies,
    new Map(Object.entries(mockData.accountAges)),
    new Map(Object.entries(mockData.replierScores))
  );

  console.log(`\n🔍 VERA Score Analysis for FID ${mockData.fid}`);
  console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
  console.log(`📊 Signal:     ${result.signal.toFixed(1)} (Quality of engagement received)`);
  console.log(`🌍 Gravity:    ${result.gravity.toFixed(1)} (Thread extension ability)`);
  console.log(`🎯 Radius:     ${result.radius} (Knowledge domain breadth)`);
  console.log(`⭐ VERA:       ${result.veraScore.toFixed(1)} (Overall influence score)`);
  console.log(`🌐 Language:   ${result.language.toUpperCase()}`);
  console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
  
  // Provide interpretation
  console.log(`\n💡 Interpretation:`);
  if (result.veraScore >= 80) {
    console.log(`   Exceptional influence - Top 1% of users`);
  } else if (result.veraScore >= 60) {
    console.log(`   High influence - Top 10% of users`);
  } else if (result.veraScore >= 40) {
    console.log(`   Moderate influence - Active contributor`);
  } else if (result.veraScore >= 20) {
    console.log(`   Emerging influence - Building presence`);
  } else {
    console.log(`   Minimal influence - Early stage or limited engagement`);
  }
  
  console.log(`\n📈 Component Breakdown:`);
  if (result.signal > 50) {
    console.log(`   • Strong engagement quality from other users`);
  } else if (result.signal > 20) {
    console.log(`   • Moderate engagement quality`);
  } else {
    console.log(`   • Limited quality engagement`);
  }
  
  if (result.gravity > 0.5) {
    console.log(`   • Excellent thread extension capability`);
  } else if (result.gravity > 0.2) {
    console.log(`   • Good conversation depth extension`);
  } else {
    console.log(`   • Limited thread extension`);
  }
  
  if (result.radius >= 3) {
    console.log(`   • Broad knowledge domain attraction`);
  } else if (result.radius >= 1) {
    console.log(`   • Moderate domain diversity`);
  } else {
    console.log(`   • Limited domain diversity`);
  }
  
  console.log(`\n`);
  
} catch (error) {
  console.error(`❌ Error reading mock data: ${error}`);
  console.error(`   Make sure sample_user.json exists in ops/mock/`);
  process.exit(1);
}