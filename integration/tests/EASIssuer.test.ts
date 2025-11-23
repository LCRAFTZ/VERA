import { ethers } from 'ethers';
jest.mock('ethers');

describe('EASIssuer', () => {
  let issuer: any;
  let mockWallet: any;
  let mockProvider: any;

  beforeEach(() => {
    // Mock provider
    mockProvider = {
      // Add any provider methods that might be called
    };

    // Mock wallet with sendTransaction method
    mockWallet = {
      sendTransaction: jest.fn().mockResolvedValue({
        wait: jest.fn().mockResolvedValue(undefined),
        hash: "0xabc123"
      })
    };

    // Mock ethers classes
    (ethers.Wallet as any).mockImplementation(() => mockWallet);
    (ethers.JsonRpcProvider as any).mockImplementation(() => mockProvider);
    (ethers.AbiCoder.defaultAbiCoder as any).mockReturnValue({
      encode: jest.fn().mockReturnValue("0xencodedData123")
    });
    (ethers.Interface as any).mockImplementation(() => ({
      encodeFunctionData: jest.fn().mockReturnValue("0xfunctionData123")
    }));
    ethers.ZeroHash = "0x0000000000000000000000000000000000000000000000000000000000000000";

    // Mock the schema file
    jest.mock('../src/schemas/vera-schemas.json', () => ({
      "vera-core": {
        uid: "0x8f4c1d3e5a9b2c7d4e6f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f"
      }
    }), { virtual: true });

    // Import after mock setup
    const { EASIssuer } = require('../src/issuers/EASIssuer');
    issuer = new EASIssuer({ privateKey: "0x123..." });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  test('encodes VERA score correctly', async () => {
    const score = { signal: 71.2, gravity: 5.8, radius: 3, veraScore: 84.5, language: "en" };
    
    await issuer.issueCoreAttestation("3", score, "0xRecipient");

    // Check encoded data contains scaled integers
    const abiEncoderMock = (ethers.AbiCoder.defaultAbiCoder as any).mock.results[0].value;
    expect(abiEncoderMock.encode).toHaveBeenCalledWith(
      ["string", "uint32", "uint32", "uint8", "uint32", "string", "uint64"],
      ["3", 712, 58, 3, 845, "en", expect.any(Number)]
    );

    // Verify transaction was sent with correct parameters
    expect(mockWallet.sendTransaction).toHaveBeenCalledWith({
      to: "0x4200000000000000000000000000000000000021",
      data: "0xfunctionData123",
      gasLimit: 300000
    });
  });

  test('uses correct Sepolia EAS address by default', () => {
    expect(issuer.easAddress).toBe("0x4200000000000000000000000000000000000021");
  });

  test('allows custom EAS contract address', () => {
    const { EASIssuer } = require('../src/issuers/EASIssuer');
    const customIssuer = new EASIssuer({ 
      privateKey: "0x123...", 
      easContractAddress: "0xCustomAddress" 
    });
    expect(customIssuer.easAddress).toBe("0xCustomAddress");
  });

  test('allows custom RPC URL', () => {
    const { EASIssuer } = require('../src/issuers/EASIssuer');
    const customIssuer = new EASIssuer({ 
      privateKey: "0x123...", 
      rpcUrl: "https://custom.rpc.com" 
    });
    expect(ethers.JsonRpcProvider).toHaveBeenCalledWith("https://custom.rpc.com");
  });

  test('builds correct attestation structure', async () => {
    const score = { signal: 50.0, gravity: 30.0, radius: 2, veraScore: 75.0, language: "en" };
    
    await issuer.issueCoreAttestation("42", score, "0xUserAddress");

    // Verify Interface was called with correct attestation structure
    expect(ethers.Interface).toHaveBeenCalledWith([
      "function attest((bytes32,string,address,bytes32,bool,uint64)) returns (bytes32)"
    ]);

    const interfaceMock = (ethers.Interface as any).mock.results[0].value;
    expect(interfaceMock.encodeFunctionData).toHaveBeenCalledWith("attest", [{
      schema: "0x8f4c1d3e5a9b2c7d4e6f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f",
      data: "0xencodedData123",
      recipient: "0xUserAddress",
      refUID: ethers.ZeroHash,
      revocable: true,
      expirationTime: 0
    }]);
  });

  test('handles transaction errors gracefully', async () => {
    const errorWallet = {
      sendTransaction: jest.fn().mockRejectedValue(new Error("Transaction failed"))
    };
    (ethers.Wallet as any).mockImplementation(() => errorWallet);

    const { EASIssuer } = require('../src/issuers/EASIssuer');
    const errorIssuer = new EASIssuer({ privateKey: "0x123..." });

    const score = { signal: 50.0, gravity: 30.0, radius: 2, veraScore: 75.0, language: "en" };
    
    await expect(errorIssuer.issueCoreAttestation("1", score, "0xRecipient"))
      .rejects.toThrow("Transaction failed");
  });

  test('scales different score ranges correctly', async () => {
    const testCases = [
      { input: 0.1, expected: 1 },
      { input: 50.0, expected: 500 },
      { input: 99.9, expected: 999 },
      { input: 71.234, expected: 712 }
    ];

    for (const testCase of testCases) {
      const score = { 
        signal: testCase.input, 
        gravity: testCase.input, 
        radius: 1, 
        veraScore: testCase.input, 
        language: "en" 
      };
      
      await issuer.issueCoreAttestation("1", score, "0xRecipient");
      
      const abiEncoderMock = (ethers.AbiCoder.defaultAbiCoder as any).mock.results[0].value;
      const callArgs = abiEncoderMock.encode.mock.calls[abiEncoderMock.encode.mock.calls.length - 1][1];
      
      expect(callArgs[1]).toBe(testCase.expected); // signal
      expect(callArgs[2]).toBe(testCase.expected); // gravity
      expect(callArgs[4]).toBe(testCase.expected); // veraScore
    }
  });

  test('uses current timestamp', async () => {
    const mockDate = 1234567890;
    jest.spyOn(Date, 'now').mockReturnValue(mockDate * 1000);

    const score = { signal: 50.0, gravity: 30.0, radius: 2, veraScore: 75.0, language: "en" };
    await issuer.issueCoreAttestation("1", score, "0xRecipient");

    const abiEncoderMock = (ethers.AbiCoder.defaultAbiCoder as any).mock.results[0].value;
    const callArgs = abiEncoderMock.encode.mock.calls[0][1];
    expect(callArgs[6]).toBe(mockDate); // timestamp
  });

  test('returns transaction hash on success', async () => {
    const score = { signal: 50.0, gravity: 30.0, radius: 2, veraScore: 75.0, language: "en" };
    const result = await issuer.issueCoreAttestation("1", score, "0xRecipient");
    
    expect(result).toBe("0xabc123");
  });
});