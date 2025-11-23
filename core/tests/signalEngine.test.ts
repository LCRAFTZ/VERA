import { engagementQuality, continuityFactor, calculateSignal } from '../src/signalEngine';
import { isNonEnglish } from '../src/utils/language';
import { Cast, Reply } from '../src/types';

describe('isNonEnglish', () => {
  test('basic English text', () => {
    expect(isNonEnglish("Hello world")).toBe(false);
  });

  test('Arabic text', () => {
    expect(isNonEnglish("ما رأيك؟")).toBe(true);
  });

  test('mixed English and Arabic', () => {
    expect(isNonEnglish("What do you think? ما رأيك؟")).toBe(true);
  });

  test('empty text', () => {
    expect(isNonEnglish("")).toBe(true);
  });

  test('whitespace only', () => {
    expect(isNonEnglish("   \\n\\t  ")).toBe(true);
  });
});

describe('engagementQuality', () => {
  test('constructive reply with ? and example', () => {
    expect(engagementQuality("What if we use ZK proofs here? I tried it and gas dropped 40%.")).toBe(1.0);
  });

  test('corrective without solution', () => {
    expect(engagementQuality("This is wrong. The contract will revert.")).toBe(0.3);
  });

  test('aggressive with silly', () => {
    expect(engagementQuality("Silly idea. Get a clue.")).toBe(0.0);
  });

  test('non-English (Arabic)', () => {
    expect(engagementQuality("؟")).toBe(0.5);
  });

  test('LOL standalone', () => {
    expect(engagementQuality("LOL")).toBe(0.0);
  });

  test('constructive overrides corrective', () => {
    expect(engagementQuality("Wrong, but what if we fix X?")).toBe(1.0);
  });

  test('question mark but aggressive', () => {
    expect(engagementQuality("What if you learned? Silly question.")).toBe(0.0);
  });

  test('ALL CAPS aggressive', () => {
    expect(engagementQuality("THIS IS WRONG")).toBe(0.0);
  });

  test('multiple exclamation marks', () => {
    expect(engagementQuality("Wrong!!! Really!!!")).toBe(0.0);
  });

  test('constructive with have you tried', () => {
    expect(engagementQuality("Interesting — have you tested edge cases?")).toBe(1.0);
  });

  test('corrective with constructive phrase', () => {
    expect(engagementQuality("This is wrong, but what if we try a different approach?")).toBe(1.0);
  });

  test('too short for constructive', () => {
    expect(engagementQuality("What if?")).toBe(0.5);
  });

  test('corrective only', () => {
    expect(engagementQuality("This is incorrect")).toBe(0.3);
  });

  test('not accurate phrase', () => {
    expect(engagementQuality("Not accurate at all")).toBe(0.3);
  });

  test('quoted text excluded', () => {
    expect(engagementQuality("He said 'solidity is hard'")).toBe(0.5);
  });

  test('standalone lol lowercase', () => {
    expect(engagementQuality("lol")).toBe(0);
  });

  test('nonsense word', () => {
    expect(engagementQuality("This is nonsense")).toBe(0.0);
  });

  test('stupid word', () => {
    expect(engagementQuality("Stupid idea")).toBe(0.0);
  });

  test('empty text', () => {
    expect(engagementQuality("")).toBe(0.5);
  });

  test('whitespace only', () => {
    expect(engagementQuality("   \\n\\t  ")).toBe(0.5);
  });

  test('for example phrase', () => {
    expect(engagementQuality("For example, we could use a different pattern here. What do you think?")).toBe(1.0);
  });

  test('based on phrase', () => {
    expect(engagementQuality("Based on my experience, this approach works better. Have you tried it?")).toBe(1.0);
  });

  test("let's test phrase", () => {
    expect(engagementQuality("Let's test this hypothesis with real data.")).toBe(1.0);
  });

  test('mixed case LOL in sentence', () => {
    expect(engagementQuality("That's lol funny")).toBe(0.5);
  });

  test('caps word under 3 characters', () => {
    expect(engagementQuality("OK, I see")).toBe(0.5);
  });

  test('exactly 2 exclamation marks', () => {
    expect(engagementQuality("Wrong!!")).toBe(0.3);
  });

  test('3 exclamation marks', () => {
    expect(engagementQuality("Wrong!!!")).toBe(0.0);
  });
});

describe('continuityFactor', () => {
  const mockReply = (fid: string, hash: string): Reply => ({
    fid,
    hash,
    parentHash: 'parent',
    threadHash: 'thread',
    text: 'reply text',
    timestamp: 1,
    isNonEnglish: false
  });

  test('new account <7 days', () => {
    const threadReplies = [mockReply('2', 'r1')];
    expect(continuityFactor('2', threadReplies, 3)).toBe(0.5);
  });

  test('first reply in thread', () => {
    const threadReplies = [mockReply('2', 'r1')];
    expect(continuityFactor('2', threadReplies, 30)).toBe(1.0);
  });

  test('multiple replies in thread', () => {
    const threadReplies = [
      mockReply('2', 'r1'),
      mockReply('3', 'r2'),
      mockReply('2', 'r3')
    ];
    expect(continuityFactor('2', threadReplies, 30)).toBe(1.5);
  });

  test('exactly 7 days account age', () => {
    const threadReplies = [mockReply('2', 'r1')];
    expect(continuityFactor('2', threadReplies, 7)).toBe(1.0);
  });

  test('empty thread replies', () => {
    expect(continuityFactor('2', [], 30)).toBe(1.0);
  });
});

describe('calculateSignal', () => {
  const mockCast = (hash: string, threadHash: string): Cast => ({
    fid: '1',
    hash,
    threadHash,
    text: 'test cast',
    timestamp: 1
  });

  const mockReply = (fid: string, parentHash: string, text: string): Reply => ({
    fid,
    hash: `reply_${fid}`,
    parentHash,
    threadHash: 'thread1',
    text,
    timestamp: 2,
    isNonEnglish: false
  });

  test('aggressive reply triggers 0 signal', () => {
    const userCasts = [mockCast('c1', 'thread1')];
    const replies = [mockReply('2', 'c1', 'Silly!')];
    const scores = new Map([['2', 50]]);
    const ages = new Map([['2', 30]]);

    expect(calculateSignal(userCasts, replies, scores, ages)).toBe(0);
  });

  test('constructive reply from high-score user', () => {
    const userCasts = [mockCast('c1', 'thread1')];
    const replies = [mockReply('2', 'c1', 'What if we try ZK?')];
    const scores = new Map([['2', 80]]);
    const ages = new Map([['2', 30]]);

    expect(calculateSignal(userCasts, replies, scores, ages)).toBeCloseTo(80, 1);
  });

  test('multiple replies with different qualities', () => {
    const userCasts = [mockCast('c1', 'thread1')];
    const replies = [
      mockReply('2', 'c1', 'What if we use ZK?'),
      mockReply('3', 'c1', 'This is wrong'),
      mockReply('4', 'c1', 'Silly idea')
    ];
    const scores = new Map([['2', 100], ['3', 50], ['4', 75]]);
    const ages = new Map([['2', 30], ['3', 30], ['4', 30]]);

    expect(calculateSignal(userCasts, replies, scores, ages)).toBeCloseTo(115, 1);
  });

  test('new account reduces signal', () => {
    const userCasts = [mockCast('c1', 'thread1')];
    const replies = [mockReply('2', 'c1', 'What if we try ZK?')];
    const scores = new Map([['2', 100]]);
    const ages = new Map([['2', 3]]);

    expect(calculateSignal(userCasts, replies, scores, ages)).toBeCloseTo(50, 1);
  });

  test('multiple author replies increases signal', () => {
    const userCasts = [mockCast('c1', 'thread1')];
    const replies = [
      mockReply('2', 'c1', 'What if we try ZK?'),
      mockReply('2', 'c1', 'And then optimize further?')
    ];
    const scores = new Map([['2', 100]]);
    const ages = new Map([['2', 30]]);

    expect(calculateSignal(userCasts, replies, scores, ages)).toBeCloseTo(300, 1);
  });

  test('missing replier score defaults to 0', () => {
    const userCasts = [mockCast('c1', 'thread1')];
    const replies = [mockReply('2', 'c1', 'What if we try ZK?')];
    const scores = new Map<string, number>();
    const ages = new Map([['2', 30]]);

    expect(calculateSignal(userCasts, replies, scores, ages)).toBe(0);
  });

  test('multiple user casts', () => {
    const userCasts = [
      mockCast('c1', 'thread1'),
      mockCast('c2', 'thread2')
    ];
    const replies = [
      mockReply('2', 'c1', 'What if we try ZK?'),
      mockReply('3', 'c2', 'Based on my experience...')
    ];
    const scores = new Map([['2', 100], ['3', 50]]);
    const ages = new Map([['2', 30], ['3', 30]]);

    expect(calculateSignal(userCasts, replies, scores, ages)).toBeCloseTo(150, 1);
  });

  test('non-English reply', () => {
    const userCasts = [mockCast('c1', 'thread1')];
    const replies = [mockReply('2', 'c1', 'ما رأيك؟')];
    const scores = new Map([['2', 100]]);
    const ages = new Map([['2', 30]]);

    expect(calculateSignal(userCasts, replies, scores, ages)).toBeCloseTo(50, 1);
  });

  test('corrective reply', () => {
    const userCasts = [mockCast('c1', 'thread1')];
    const replies = [mockReply('2', 'c1', 'This is wrong. The contract will revert.')];
    const scores = new Map([['2', 100]]);
    const ages = new Map([['2', 30]]);

    expect(calculateSignal(userCasts, replies, scores, ages)).toBeCloseTo(30, 1);
  });

  test('no replies', () => {
    const userCasts = [mockCast('c1', 'thread1')];
    const replies: Reply[] = [];
    const scores = new Map<string, number>();
    const ages = new Map<string, number>();

    expect(calculateSignal(userCasts, replies, scores, ages)).toBe(0);
  });

  test('reply to different cast ignored', () => {
    const userCasts = [mockCast('c1', 'thread1')];
    const replies = [mockReply('2', 'c2', 'What if we try ZK?')];
    const scores = new Map([['2', 100]]);
    const ages = new Map([['2', 30]]);

    expect(calculateSignal(userCasts, replies, scores, ages)).toBe(0);
  });
});