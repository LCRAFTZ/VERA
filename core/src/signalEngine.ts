import { isNonEnglish } from './utils/language';
import { Cast, Reply } from './types';

/**
 * Computes engagement_quality(R.text) per /spec/signal_definition.md
 * Must replicate all examples exactly.
 */
export function engagementQuality(text: string): number {
  if (!text || text.trim().length === 0) {
    return 0.5;
  }

  const normalizedText = text.toLowerCase().trim();

  const aggressiveMarkers = [
    'silly',
    'stupid',
    'nonsense',
    'get a clue'
  ];

  if (normalizedText === 'lol') {
    return 0.0;
  }

  const capsWords = text.match(/\b[A-Z]{3,}\b/g) || [];
  if (capsWords.length > 0) {
    return 0.0;
  }

  const exclamationCount = (text.match(/!/g) || []).length;
  if (exclamationCount > 2) {
    return 0.0;
  }

  for (const marker of aggressiveMarkers) {
    if (normalizedText.includes(marker)) {
      return 0.0;
    }
  }

  if (isNonEnglish(text)) {
    return 0.5;
  }

  const constructivePhrases = [
    'what if',
    'have you tried',
    'based on',
    'for example',
    "let's test"
  ];

  const hasQuestionMark = text.includes('?');
  const hasConstructivePhrase = constructivePhrases.some(phrase =>
    normalizedText.includes(phrase)
  );
  const meetsLengthRequirement = text.length >= 15;

  if ((hasQuestionMark || hasConstructivePhrase) && meetsLengthRequirement) {
    return 1.0;
  }

  const correctiveWords = ['wrong', 'incorrect', 'not accurate'];
  const hasCorrective = correctiveWords.some(word => normalizedText.includes(word));

  if (hasCorrective && !hasConstructivePhrase) {
    return 0.3;
  }

  return 0.5;
}

/**
 * Computes continuity_factor(R) per definition:
 * 1.5 if author replied ≥2 times in same thread
 * 1.0 if first reply in thread  
 * 0.5 if account age <7 days
 */
export function continuityFactor(
  authorFid: string,
  threadReplies: Reply[],
  authorAccountAgeDays: number
): number {
  if (authorAccountAgeDays < 7) {
    return 0.5;
  }

  const authorRepliesInThread = threadReplies.filter(r => r.fid === authorFid);

  if (authorRepliesInThread.length >= 2) {
    return 1.5;
  }

  return 1.0;
}

/**
 * Calculates Signal score for a user based on replies to their casts.
 * @param userCasts - Casts authored by the user (within 30 days)
 * @param allReplies - All replies in the thread(s) (fetched from Neynar)
 * @param replierScores - Map<FID, number> of current VERA scores for repliers
 * @param accountAges - Map<FID, number> of account ages in days
 * @returns Signal score (number ≥0)
 */
export function calculateSignal(
  userCasts: Cast[],
  allReplies: Reply[],
  replierScores: Map<string, number>,
  accountAges: Map<string, number>
): number {
  let totalSignal = 0;

  for (const cast of userCasts) {
    const directReplies = allReplies.filter(r => r.parentHash === cast.hash);

    for (const reply of directReplies) {
      const authorScore = replierScores.get(reply.fid) || 0;
      const eq = engagementQuality(reply.text);
      const cf = continuityFactor(
        reply.fid,
        allReplies.filter(r => r.threadHash === cast.threadHash),
        accountAges.get(reply.fid) || 0
      );

      totalSignal += authorScore * eq * cf;
    }
  }

  return totalSignal;
}

