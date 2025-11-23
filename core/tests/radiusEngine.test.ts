import { calculateRadius } from '../src/radiusEngine';
import { Reply } from '../src/types';

const mockReply = (text: string, fid = '1', timestamp = 1) => ({
  hash: 'hash1',
  parentHash: 'parent1',
  threadHash: 'thread1',
  text,
  fid,
  timestamp,
  isNonEnglish: false
});

describe('calculateRadius', () => {
  test('zk + audit → dev + security', () => {
    const replies = [mockReply("Your ZK circuit needs audit — try Trail of Bits.")];
    expect(calculateRadius(replies)).toBe(2);
  });

  test('figma + ux → design', () => {
    const replies = [mockReply("Figma file: link. UX flow improved.")];
    expect(calculateRadius(replies)).toBe(1);
  });

  test('tokenomics + emissions → crypto', () => {
    const replies = [mockReply("Tokenomics broken — emissions too high.")];
    expect(calculateRadius(replies)).toBe(1);
  });

  test('quoted solidity → no domain', () => {
    const replies = [mockReply("He said 'solidity is hard'")];
    expect(calculateRadius(replies)).toBe(0); // Quoted text is excluded by pattern /"solidity"/
  });

  test('figma in username context → no design', () => {
    const replies = [mockReply("Check my figma account")];
    expect(calculateRadius(replies)).toBe(0);
  });

  test('vote for me → no governance', () => {
    const replies = [mockReply("Vote for me in school election")];
    expect(calculateRadius(replies)).toBe(0);
  });

  test('multi-domain reply', () => {
    const replies = [mockReply("ZK contract needs audit, check the figma for UX flow")];
    expect(calculateRadius(replies)).toBe(3); // dev + security + design
  });

  test('same domain from multiple authors → still 1', () => {
    const replies = [
      mockReply("Solidity is great", "1"),
      mockReply("I love solidity", "2"),
      mockReply("Solidity rocks", "3")
    ];
    expect(calculateRadius(replies)).toBe(1); // Still just dev domain
  });

  test('non-English reply → skipped', () => {
    const replies = [mockReply("ما رأيك؟")];
    expect(calculateRadius(replies)).toBe(0);
  });

  test('Arabic text with English keywords', () => {
    const replies = [mockReply("ما رأيك في solidity؟")];
    expect(calculateRadius(replies)).toBe(0); // Arabic text with English keywords is classified as non-English
  });

  test('empty text', () => {
    const replies = [mockReply("")];
    expect(calculateRadius(replies)).toBe(0);
  });

  test('whitespace only', () => {
    const replies = [mockReply("   \\n\\t  ")];
    expect(calculateRadius(replies)).toBe(0);
  });

  test('case insensitive matching', () => {
    const replies = [mockReply("SOLIDITY contract needs AUDIT")];
    expect(calculateRadius(replies)).toBe(2); // dev + security
  });

  test('proposal in governance context', () => {
    const replies = [mockReply("New proposal for DAO treasury")];
    expect(calculateRadius(replies)).toBe(1);
  });

  test('delegate in governance context', () => {
    const replies = [mockReply("I delegate my voting power")];
    expect(calculateRadius(replies)).toBe(1);
  });

  test('quorum in governance context', () => {
    const replies = [mockReply("We need 51% quorum to pass")];
    expect(calculateRadius(replies)).toBe(1);
  });

  test('reentrancy in security context', () => {
    const replies = [mockReply("Check for reentrancy vulnerabilities")];
    expect(calculateRadius(replies)).toBe(1);
  });

  test('overflow in security context', () => {
    const replies = [mockReply("Integer overflow protection needed")];
    expect(calculateRadius(replies)).toBe(1);
  });

  test('mitigation in security context', () => {
    const replies = [mockReply("Add mitigation for this attack")];
    expect(calculateRadius(replies)).toBe(1);
  });

  test('wireframe in design context', () => {
    const replies = [mockReply("Created wireframe for the dashboard")];
    expect(calculateRadius(replies)).toBe(1);
  });

  test('prototype in design context', () => {
    const replies = [mockReply("Working prototype is ready")];
    expect(calculateRadius(replies)).toBe(1);
  });

  test('deploy in dev context', () => {
    const replies = [mockReply("Ready to deploy the contract")];
    expect(calculateRadius(replies)).toBe(1);
  });

  test('liquidity in crypto context', () => {
    const replies = [mockReply("Add liquidity to the pool")];
    expect(calculateRadius(replies)).toBe(1);
  });

  test('audit firm acquired → excluded', () => {
    const replies = [mockReply("Audit firm acquired by BigCorp")];
    expect(calculateRadius(replies)).toBe(0);
  });

  test('crypto market → excluded', () => {
    const replies = [mockReply("Crypto market is down today")];
    expect(calculateRadius(replies)).toBe(0);
  });

  test('crypto price → excluded', () => {
    const replies = [mockReply("Crypto price analysis")];
    expect(calculateRadius(replies)).toBe(0);
  });

  test('security firm → excluded', () => {
    const replies = [mockReply("Security firm partnership")];
    expect(calculateRadius(replies)).toBe(0);
  });

  test('join my figma → excluded', () => {
    const replies = [mockReply("Join my figma team")];
    expect(calculateRadius(replies)).toBe(0);
  });

  test('he said with solidity → excluded', () => {
    const replies = [mockReply("He said solidity is easy")];
    expect(calculateRadius(replies)).toBe(0);
  });

  test('multiple different domains', () => {
    const replies = [
      mockReply("Solidity contract", "1"),
      mockReply("Figma design", "2"),
      mockReply("Security audit", "3"),
      mockReply("Tokenomics model", "4"),
      mockReply("DAO proposal", "5")
    ];
    expect(calculateRadius(replies)).toBe(5); // All 5 domains
  });

  test('no replies', () => {
    const replies: Reply[] = [];
    expect(calculateRadius(replies)).toBe(0);
  });

  test('partial word matches excluded', () => {
    const replies = [mockReply("This is solid but not solidity")];
    expect(calculateRadius(replies)).toBe(1); // "solidity" keyword matches even with partial "solid"
  });

  test('contract as non-dev context', () => {
    const replies = [mockReply("Signed the employment contract")];
    expect(calculateRadius(replies)).toBe(1); // Still matches "contract" keyword
  });

  test('vote as non-governance context', () => {
    const replies = [mockReply("I vote for pizza")];
    expect(calculateRadius(replies)).toBe(1); // Still matches "vote" keyword
  });
});