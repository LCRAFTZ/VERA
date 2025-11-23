import { Cast, Reply } from '../../../core/src/types';
import { NeynarAdapter } from '../adapters/NeynarAdapter';

export interface UserData {
  fid: string;
  casts: Cast[];
  replies: Reply[];
  accountAges: Map<string, number>;
  replierScores: Map<string, number>; // placeholder for v1 (use 50 as default)
}

export class UserDataFetcher {
  private neynar: NeynarAdapter;

  constructor(neynar: NeynarAdapter) {
    this.neynar = neynar;
  }

  /**
   * Fetches user data for VERA scoring (last 30 days).
   * @param fid - User's FID
   * @returns UserData object ready for calculateVERA
   */
  async fetchUserData(fid: string): Promise<UserData> {
    // Step 1: Fetch user's casts (last 30 days)
    const casts = await this.fetchUserCasts(fid);
    
    // Step 2: Fetch replies to all casts
    const allReplies: Reply[] = [];
    for (const cast of casts) {
      const replies = await this.neynar.getRepliesToCast(cast.hash);
      allReplies.push(...replies);
    }
    
    // Step 3: Build account ages (stub for v1: 30 days for all)
    const accountAges = new Map<string, number>();
    const allFids = new Set<string>();
    allFids.add(fid);
    casts.forEach(c => allFids.add(c.fid));
    allReplies.forEach(r => allFids.add(r.fid));
    
    allFids.forEach(f => accountAges.set(f, 30)); // v1: assume 30 days
    
    // Step 4: Build replier scores (stub for v1: 50 for all)
    const replierScores = new Map<string, number>();
    allFids.forEach(f => replierScores.set(f, 50));
    
    return {
      fid,
      casts,
      replies: allReplies,
      accountAges,
      replierScores
    };
  }

  private async fetchUserCasts(fid: string): Promise<Cast[]> {
    // For v1: use Neynar's user casts endpoint
    try {
      const response = await this.neynar['client'].get(`/farcaster/user/casts`, {
        params: {
          fid: fid,
          limit: 100
        }
      });
      
      return (response.data.casts || [])
        .filter((c: any) => {
          // Only last 30 days
          const castTime = new Date(c.timestamp).getTime();
          const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
          return castTime >= thirtyDaysAgo;
        })
        .map((c: any) => ({
          fid: c.author.fid.toString(),
          hash: c.hash,
          text: c.text || "",
          timestamp: Math.floor(new Date(c.timestamp).getTime() / 1000),
          threadHash: c.thread_hash || c.hash
        }));
    } catch (error) {
      console.error(`Failed to fetch casts for FID ${fid}:`, error);
      return [];
    }
  }
}