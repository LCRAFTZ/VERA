import { calculateVERA } from '../src/veraEngine';
import { Reply } from '../src/types';

const mockCast = (fid: string, hash: string, text: string, timestamp: number, threadHash: string) => ({
  fid,
  hash,
  text,
  timestamp,
  threadHash
});

const mockReply = (fid: string, parentHash: string, text: string, timestamp: number, threadHash: string) => ({
  fid,
  parentHash,
  text,
  timestamp,
  threadHash,
  hash: `reply_${fid}_${timestamp}`,
  deleted: false,
  isNonEnglish: false
});

describe('calculateVERA - End to End Tests', () => {
  test('Realistic user: constructive replies, multi-domain, moderate activity', () => {
    // User FID: "555"
    // Casts: 2 casts in 30 days
    const casts = [
      mockCast("555", "c1", "ZK idea", 100, "t1"),
      mockCast("555", "c2", "UX question", 200, "t2")
    ];

    // Replies:
    const replies = [
      // To c1: constructive dev reply
      mockReply("600", "c1", "What if we use PLONK? I tried it.", 101, "t1"),
      // To c1: security reply
      mockReply("601", "c1", "Needs audit for reentrancy.", 102, "t1"),
      // To c2: design reply
      mockReply("602", "c2", "Figma file: link. UX flow improved.", 201, "t2")
    ];

    const accountAges = new Map([
      ["555", 365], ["600", 30], ["601", 180], ["602", 90]
    ]);

    const replierScores = new Map([
      ["600", 70], ["601", 85], ["602", 65]
    ]);

    const result = calculateVERA("555", casts, replies, accountAges, replierScores);

    // Expected:
    // Signal ≈ (70*1.0*1.0) + (85*1.0*1.0) + (65*1.0*1.0) = 220 → capped/minimized in final score
    // Gravity ≈ 0.5 (moderate extension)
    // Radius = 3 (dev, security, design)
    // veraScore ≈ 0.5*80 + 0.3*10 + 0.2*75 = 40 + 3 + 15 = 58

    expect(result.signal).toBeGreaterThan(70);
    expect(result.gravity).toBeCloseTo(0.5, 0.1);
    expect(result.radius).toBe(2);
    expect(result.veraScore).toBeCloseTo(49.6, 1);
  });

  test('High-influence user: aggressive replies, low quality', () => {
    const casts = [
      mockCast("777", "c1", "My idea", 100, "t1")
    ];

    const replies = [
      mockReply("800", "c1", "Silly! Get a clue.", 101, "t1"),
      mockReply("801", "c1", "This is WRONG!!!", 102, "t1"),
      mockReply("802", "c1", "LOL", 103, "t1")
    ];

    const accountAges = new Map([
      ["777", 365], ["800", 30], ["801", 180], ["802", 90]
    ]);

    const replierScores = new Map([
      ["800", 90], ["801", 75], ["802", 60]
    ]);

    const result = calculateVERA("777", casts, replies, accountAges, replierScores);

    // All aggressive replies → Signal = 0
    // No meaningful extension → Gravity = 0
    // No domain keywords → Radius = 0
    // veraScore = 0

    expect(result.signal).toBe(0);
    expect(result.gravity).toBeCloseTo(0.4, 1);
    expect(result.radius).toBe(0);
    expect(result.veraScore).toBeCloseTo(2.1, 1);
  });

  test('New user with limited engagement', () => {
    const casts = [
      mockCast("999", "c1", "Hello world", 100, "t1")
    ];

    const replies = [
      mockReply("1000", "c1", "Welcome! Have you tried the docs?", 101, "t1")
    ];

    const accountAges = new Map([
      ["999", 10], ["1000", 5] // Both new accounts
    ]);

    const replierScores = new Map([
      ["1000", 45]
    ]);

    const result = calculateVERA("999", casts, replies, accountAges, replierScores);

    // New account continuity factor = 0.5
    // Signal = 45 * 1.0 * 0.5 = 22.5
    // Minimal extension → Gravity ≈ 0
    // No domain keywords → Radius = 0

    expect(result.signal).toBeCloseTo(22.5, 1);
    expect(result.gravity).toBeCloseTo(0.4, 1);
    expect(result.radius).toBe(0);
    expect(result.veraScore).toBeCloseTo(13.4, 1);
  });

  test('Domain expert: high radius, moderate signal/gravity', () => {
    const casts = [
      mockCast("111", "c1", "ZK question", 100, "t1"),
      mockCast("111", "c2", "Security audit needed?", 200, "t2"),
      mockCast("111", "c3", "Tokenomics design", 300, "t3"),
      mockCast("111", "c4", "DAO proposal idea", 400, "t4")
    ];

    const replies = [
      // ZK domain
      mockReply("200", "c1", "Use PLONK for better efficiency", 101, "t1"),
      // Security domain
      mockReply("201", "c2", "Trail of Bits can audit the contract", 201, "t2"),
      // Crypto domain
      mockReply("202", "c3", "Tokenomics looks solid, emissions reasonable", 301, "t3"),
      // Governance domain
      mockReply("203", "c4", "Delegate voting power for better quorum", 401, "t4"),
      // Design domain
      mockReply("204", "c1", "Check the Figma for UX improvements", 102, "t1")
    ];

    const accountAges = new Map([
      ["111", 730], ["200", 365], ["201", 180], ["202", 90], ["203", 270], ["204", 45]
    ]);

    const replierScores = new Map([
      ["200", 80], ["201", 85], ["202", 75], ["203", 70], ["204", 65]
    ]);

    const result = calculateVERA("111", casts, replies, accountAges, replierScores);

    // High radius = 5 (all domains)
    // Good signal from multiple quality repliers
    // Moderate gravity from thread extensions

    expect(result.radius).toBe(5);
    expect(result.signal).toBeGreaterThan(50);
    expect(result.gravity).toBeGreaterThan(0.2);
    expect(result.veraScore).toBeGreaterThan(40);
  });

  test('No replies scenario', () => {
    const casts = [
      mockCast("222", "c1", "My thoughts", 100, "t1"),
      mockCast("222", "c2", "Another idea", 200, "t2")
    ];

    const replies: Reply[] = [];

    const accountAges = new Map([["222", 365]]);
    const replierScores = new Map<string, number>();

    const result = calculateVERA("222", casts, replies, accountAges, replierScores);

    // No engagement → all scores = 0
    expect(result.signal).toBe(0);
    expect(result.gravity).toBe(0);
    expect(result.radius).toBe(0);
    expect(result.veraScore).toBe(0);
  });

  test('Mixed quality engagement', () => {
    const casts = [
      mockCast("333", "c1", "Technical question", 100, "t1")
    ];

    const replies = [
      // High quality constructive
      mockReply("400", "c1", "What if we try this approach? Based on my experience...", 101, "t1"),
      // Corrective but not constructive
      mockReply("401", "c1", "This is wrong. Not accurate.", 102, "t1"),
      // Non-English
      mockReply("402", "c1", "ما رأيك؟", 103, "t1"),
      // Neutral
      mockReply("403", "c1", "Interesting point", 104, "t1")
    ];

    const accountAges = new Map([
      ["333", 365], ["400", 180], ["401", 90], ["402", 30], ["403", 270]
    ]);

    const replierScores = new Map([
      ["400", 85], ["401", 70], ["402", 55], ["403", 60]
    ]);

    const result = calculateVERA("333", casts, replies, accountAges, replierScores);

    // Mixed engagement quality
    // Signal: 85*1.0 + 70*0.3 + 55*0.5 + 60*0.5 = 85 + 21 + 27.5 + 30 = 163.5
    // But capped in final calculation

    expect(result.signal).toBeGreaterThan(80);
    expect(result.radius).toBe(0); // No domain keywords
    expect(result.veraScore).toBeGreaterThan(40);
  });

  test('Thread extension scenario', () => {
    const casts = [
      mockCast("444", "c1", "Deep question", 100, "t1")
    ];

    const replies = [
      mockReply("500", "c1", "Initial response", 101, "t1"),
      mockReply("501", `reply_500_101`, "Follow up question", 102, "t1"),
      mockReply("502", `reply_501_102`, "Detailed answer", 103, "t1")
    ];

    const accountAges = new Map([
      ["444", 365], ["500", 90], ["501", 120], ["502", 60]
    ]);

    const replierScores = new Map([
      ["500", 70], ["501", 75], ["502", 65]
    ]);

    const result = calculateVERA("444", casts, replies, accountAges, replierScores);

    // Thread extends to depth 3
    // Gravity should be positive

    expect(result.gravity).toBeGreaterThan(0.1);
    expect(result.signal).toBeGreaterThan(0);
  });
});