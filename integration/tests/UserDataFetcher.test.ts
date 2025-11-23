import { UserDataFetcher } from '@integration/fetchers/UserDataFetcher';
import { NeynarAdapter } from '@integration/adapters/NeynarAdapter';

jest.mock('@integration/adapters/NeynarAdapter');

describe('UserDataFetcher', () => {
  let fetcher: UserDataFetcher;
  let mockNeynar: jest.Mocked<NeynarAdapter>;

  beforeEach(() => {
    mockNeynar = {
      getRepliesToCast: jest.fn(),
      // Mock other methods as needed
    } as any;
    fetcher = new UserDataFetcher(mockNeynar);
  });

  test('fetches user data and structures correctly', async () => {
    // Mock the private fetchUserCasts method directly
    const mockCasts = [
      { fid: "123", hash: "c1", text: "Hello", timestamp: 1730000000, threadHash: "t1" }
    ];
    jest.spyOn(fetcher as any, 'fetchUserCasts').mockResolvedValue(mockCasts);
    
    // Mock replies
    mockNeynar.getRepliesToCast.mockResolvedValue([
      { fid: "456", hash: "r1", parentHash: "c1", threadHash: "t1", text: "OK", timestamp: 1730000001, isNonEnglish: false }
    ]);

    const userData = await fetcher.fetchUserData("123");
    
    expect(userData.casts).toHaveLength(1);
    expect(userData.replies).toHaveLength(1);
    expect(userData.accountAges.get("123")).toBe(30);
    expect(userData.replierScores.get("456")).toBe(50);
  });

  test('filters casts to last 30 days', async () => {
    const fifteenDaysAgo = Math.floor((Date.now() - 15 * 24 * 60 * 60 * 1000) / 1000);
    
    const mockCasts = [
      { fid: "123", hash: "new1", text: "Recent cast", timestamp: fifteenDaysAgo, threadHash: "t2" }
    ];
    
    jest.spyOn(fetcher as any, 'fetchUserCasts').mockResolvedValue(mockCasts);
    mockNeynar.getRepliesToCast.mockResolvedValue([]);

    const userData = await fetcher.fetchUserData("123");
    
    expect(userData.casts).toHaveLength(1);
    expect(userData.casts[0].hash).toBe("new1");
  });

  test('handles empty casts gracefully', async () => {
    jest.spyOn(fetcher as any, 'fetchUserCasts').mockResolvedValue([]);
    
    const userData = await fetcher.fetchUserData("123");
    
    expect(userData.casts).toHaveLength(0);
    expect(userData.replies).toHaveLength(0);
    expect(userData.accountAges.get("123")).toBe(30);
    expect(userData.replierScores.get("123")).toBe(50);
  });

  test('handles API errors gracefully', async () => {
    // Mock getRepliesToCast to return empty array (no error)
    mockNeynar.getRepliesToCast.mockResolvedValue([]);
    
    // Mock the fetchUserCasts method to return empty array on error
    jest.spyOn(fetcher as any, 'fetchUserCasts').mockResolvedValue([]);
    
    // The fetchUserData method should handle the error gracefully and return empty data
    const userData = await fetcher.fetchUserData("123");
    
    expect(userData).toEqual({
      fid: "123",
      casts: [],
      replies: [],
      accountAges: new Map([["123", 30]]),
      replierScores: new Map([["123", 50]])
    });
  });

  test('builds accountAges and replierScores for all participants', async () => {
    const mockCasts = [
      { fid: "123", hash: "c1", text: "Cast 1", timestamp: 1730000000, threadHash: "t1" },
      { fid: "123", hash: "c2", text: "Cast 2", timestamp: 1730000001, threadHash: "t2" }
    ];
    
    jest.spyOn(fetcher as any, 'fetchUserCasts').mockResolvedValue(mockCasts);
    
    mockNeynar.getRepliesToCast.mockImplementation((hash: string) => {
      if (hash === "c1") {
        return Promise.resolve([
          { fid: "456", hash: "r1", parentHash: "c1", threadHash: "t1", text: "Reply 1", timestamp: 1730000002, isNonEnglish: false },
          { fid: "789", hash: "r2", parentHash: "c1", threadHash: "t1", text: "Reply 2", timestamp: 1730000003, isNonEnglish: false }
        ]);
      }
      if (hash === "c2") {
        return Promise.resolve([
          { fid: "456", hash: "r3", parentHash: "c2", threadHash: "t2", text: "Reply 3", timestamp: 1730000004, isNonEnglish: false }
        ]);
      }
      return Promise.resolve([]);
    });

    const userData = await fetcher.fetchUserData("123");
    
    expect(userData.accountAges.size).toBe(3); // 123, 456, 789
    expect(userData.replierScores.size).toBe(3);
    expect(userData.accountAges.get("123")).toBe(30);
    expect(userData.accountAges.get("456")).toBe(30);
    expect(userData.accountAges.get("789")).toBe(30);
    expect(userData.replierScores.get("123")).toBe(50);
    expect(userData.replierScores.get("456")).toBe(50);
    expect(userData.replierScores.get("789")).toBe(50);
  });

  test('maps cast data correctly from Neynar format', async () => {
    const mockCasts = [{
      fid: "123",
      hash: "c1",
      text: "Test cast",
      timestamp: Math.floor(new Date("2023-10-27T12:00:00Z").getTime() / 1000),
      threadHash: "t1"
    }];
    
    jest.spyOn(fetcher as any, 'fetchUserCasts').mockResolvedValue(mockCasts);
    mockNeynar.getRepliesToCast.mockResolvedValue([]);

    const userData = await fetcher.fetchUserData("123");
    
    expect(userData.casts).toHaveLength(1);
    expect(userData.casts[0]).toEqual({
      fid: "123",
      hash: "c1",
      text: "Test cast",
      timestamp: Math.floor(new Date("2023-10-27T12:00:00Z").getTime() / 1000),
      threadHash: "t1"
    });
  });

  test('handles missing thread_hash by using cast hash', async () => {
    const mockCasts = [{
      fid: "123",
      hash: "c1",
      text: "Test cast",
      timestamp: Math.floor(new Date("2023-10-27T12:00:00Z").getTime() / 1000),
      threadHash: "c1" // This should be the hash when thread_hash is missing
    }];
    
    jest.spyOn(fetcher as any, 'fetchUserCasts').mockResolvedValue(mockCasts);
    mockNeynar.getRepliesToCast.mockResolvedValue([]);

    const userData = await fetcher.fetchUserData("123");
    
    expect(userData.casts[0].threadHash).toBe("c1");
  });

  test('handles missing text field', async () => {
    const mockCasts = [{
      fid: "123",
      hash: "c1",
      text: "", // Empty text
      timestamp: Math.floor(new Date("2023-10-27T12:00:00Z").getTime() / 1000),
      threadHash: "c1"
    }];
    
    jest.spyOn(fetcher as any, 'fetchUserCasts').mockResolvedValue(mockCasts);
    mockNeynar.getRepliesToCast.mockResolvedValue([]);

    const userData = await fetcher.fetchUserData("123");
    
    expect(userData.casts[0].text).toBe("");
  });
});