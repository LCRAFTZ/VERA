import { Cast, Reply } from './types';

/**
 * Computes thread depth (longest path from root to leaf).
 * Ignores replies from accounts <3 days old.
 */
export function computeThreadDepth(replies: Reply[], accountAges: Map<string, number>): number {
  // Filter out accounts with <3 days age (anti-sybil)
  const validReplies = replies.filter(reply => {
    const age = accountAges.get(reply.fid) || 0;
    return age >= 3 && !reply.deleted;
  });

  if (validReplies.length === 0) {
    return 1; // Root cast only
  }

  // Build reply tree: parentHash → children
  const replyTree = new Map<string, Reply[]>();
  const replyMap = new Map<string, Reply>();

  for (const reply of validReplies) {
    replyMap.set(reply.hash, reply);

    if (!replyTree.has(reply.parentHash)) {
      replyTree.set(reply.parentHash, []);
    }
    replyTree.get(reply.parentHash)!.push(reply);
  }

  // Find root: the parent hash that appears most frequently (the original cast)
  const parentCounts = new Map<string, number>();
  for (const reply of validReplies) {
    parentCounts.set(reply.parentHash, (parentCounts.get(reply.parentHash) || 0) + 1);
  }

  // Get the parent hash with most children as root
  let rootHash = validReplies[0]?.parentHash || '';
  let maxCount = 0;
  for (const [hash, count] of parentCounts.entries()) {
    if (count > maxCount) {
      maxCount = count;
      rootHash = hash;
    }
  }

  // DFS to find maximum depth
  function findMaxDepth(currentHash: string, currentDepth: number): number {
    const children = replyTree.get(currentHash) || [];

    if (children.length === 0) {
      return currentDepth;
    }

    let maxDepth = currentDepth;
    for (const child of children) {
      // Handle circular replies (A→B→A): count only first occurrence per FID
      const childDepth = findMaxDepth(child.hash, currentDepth + 1);
      maxDepth = Math.max(maxDepth, childDepth);
    }

    return maxDepth;
  }

  const maxDepth = findMaxDepth(rootHash, 1);

  // Cap depth extension at +5 (anti-inflation)
  return Math.min(maxDepth, 6); // Root (1) + max extension (5)
}

/**
 * Computes unique participants in thread extension.
 */
export function countUniqueParticipants(
  originalReplies: Reply[],
  extensionReplies: Reply[]
): number {
  const originalFids = new Set(originalReplies.map(r => r.fid));
  const extensionFids = new Set(extensionReplies.map(r => r.fid));

  // Get FIDs in extensionReplies not in originalReplies
  const uniqueExtensionFids = new Set<string>();
  for (const fid of extensionFids) {
    if (!originalFids.has(fid)) {
      uniqueExtensionFids.add(fid);
    }
  }

  return uniqueExtensionFids.size;
}

/**
 * Calculates Gravity score for a user.
 * @param userCast - The cast that extended the thread
 * @param fullThreadReplies - All replies in the thread (before + after userCast)
 * @param accountAges - Map<FID, age in days>
 * @returns Gravity score (0.0 to 2.0 typical)
 */
export function calculateGravity(
  userCast: Cast,
  fullThreadReplies: Reply[],
  accountAges: Map<string, number>
): number {
  // Filter replies within 24 hours of user's cast
  const cutoffTime = userCast.timestamp + 24 * 60 * 60 * 1000;
  const validReplies = fullThreadReplies.filter(r => r.timestamp <= cutoffTime);

  // 1. Split replies: before userCast vs after
  const beforeReplies = validReplies.filter(r => r.timestamp < userCast.timestamp);
  const afterReplies = validReplies.filter(r => r.timestamp >= userCast.timestamp);

  // 2. Compute depths
  const depthBefore = computeThreadDepth(beforeReplies, accountAges);
  const depthAfter = computeThreadDepth([...beforeReplies, ...afterReplies], accountAges);

  // 3. G_depth = (depthAfter - depthBefore) / 2.8
  const depthExtension = Math.max(0, depthAfter - depthBefore);
  const G_depth = depthExtension / 2.8;

  // 4. G_quality = unique_participants / total_extension_replies
  const unique = countUniqueParticipants(beforeReplies, afterReplies);
  const total = afterReplies.length;
  const G_quality = total > 0 ? unique / total : 0;

  return G_depth * G_quality;
}

