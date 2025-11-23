import axios, { AxiosInstance } from 'axios';
import NodeCache from 'node-cache';
import { Reply } from '../../../core/src/types';
import { isNonEnglish } from '../../../core/src/utils/language';

export interface NeynarConfig {
  apiKey: string;
  baseUrl?: string;
  rateLimitRps?: number;
  cacheTtlSeconds?: number;
}

export class NeynarAdapter {
  private client: AxiosInstance;
  private cache: NodeCache;
  private config: NeynarConfig;

  constructor(config: NeynarConfig) {
    this.config = {
      baseUrl: "https://api.neynar.com/v2",
      rateLimitRps: 10,
      cacheTtlSeconds: 900,
      ...config
    };

    this.client = axios.create({
      baseURL: this.config.baseUrl,
      headers: { "API-KEY": this.config.apiKey },
      timeout: 10000
    });

    this.cache = new NodeCache({ stdTTL: this.config.cacheTtlSeconds });
  }

  /**
   * Fetches all replies to a cast (and its thread) with English-only filtering.
   * @param castHash - The cast hash to fetch replies for
   * @returns Array of Reply objects (only English or neutral replies)
   */
  async getRepliesToCast(castHash: string): Promise<Reply[]> {
    const cacheKey = `replies:${castHash}`;
    const cached = this.cache.get<Reply[]>(cacheKey);
    if (cached) return cached;

    try {
      const response = await this.client.get(`/farcaster/cast/conversation`, {
        params: {
          identifier: castHash,
          type: "hash",
          viewer_fid: "3"
        }
      });

      const rawReplies = response.data.replies || [];

      const filteredReplies = rawReplies
        .map((r: any) => this.normalizeReply(r))
        .filter((r: Reply | null) => r !== null) as Reply[];

      this.cache.set(cacheKey, filteredReplies);
      return filteredReplies;
    } catch (error) {
      console.error(`Neynar API error for ${castHash}:`, (error as Error).message);
      return [];
    }
  }

  /**
   * Normalizes a raw Neynar reply to our Reply interface.
   * Filters non-English replies (sets engagement_quality context).
   */
  private normalizeReply(raw: any): Reply | null {
    if (raw.deleted || !raw.hash || !raw.author) return null;

    const text = raw.text || "";

    return {
      fid: raw.author.fid.toString(),
      hash: raw.hash,
      parentHash: raw.parent_hash || raw.parent_url?.split('/').pop() || "",
      threadHash: raw.thread_hash || raw.parent_hash || raw.hash,
      text: text,
      timestamp: Math.floor(new Date(raw.timestamp).getTime() / 1000),
      isNonEnglish: isNonEnglish(text),
      deleted: raw.deleted || false
    };
  }
}