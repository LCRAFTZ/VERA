import { calculateSignal } from './signalEngine';
import { calculateGravity } from './gravityEngine';
import { calculateRadius } from './radiusEngine';
import { Cast, Reply, VERAScore } from './types';

/**
 * Calculates full VERA score for a user.
 * @param fid - User's FID
 * @param casts - User's casts (last 30 days)
 * @param replies - All replies in threads user participated in
 * @param accountAges - Map<FID, age in days>
 * @param replierScores - Map<FID, current VERA score>
 * @returns Full VERA score object
 */
export function calculateVERA(
  fid: string,
  casts: Cast[],
  replies: Reply[],
  accountAges: Map<string, number>,
  replierScores: Map<string, number>
): VERAScore {
  // 1. Signal: replies to user's casts
  const signal = calculateSignal(casts, replies, replierScores, accountAges);

  // 2. Gravity: average over user's impactful casts
  let totalGravity = 0;
  let gravityCount = 0;
  for (const cast of casts) {
    const threadReplies = replies.filter(r => r.threadHash === cast.threadHash);
    const gravity = calculateGravity(cast, threadReplies, accountAges);
    if (gravity > 0.1) { // Only count meaningful extensions
      totalGravity += gravity;
      gravityCount++;
    }
  }
  const gravity = gravityCount > 0 ? totalGravity / gravityCount : 0;

  // 3. Radius: replies received by user
  const repliesToUser = replies.filter(r =>
    casts.some(c => c.hash === r.parentHash)
  );
  const radius = calculateRadius(repliesToUser);

  // 4. Final score (v1 weights)
  const veraScore =
    0.5 * Math.min(signal, 100) +
    0.3 * Math.min(gravity * 20, 100) +
    0.2 * Math.min(radius * 25, 100);

  return {
    signal: parseFloat(signal.toFixed(1)),
    gravity: parseFloat(gravity.toFixed(1)),
    radius,
    veraScore: parseFloat(veraScore.toFixed(1)),
    language: "en"
  };
}