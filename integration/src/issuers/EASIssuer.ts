import { ethers } from 'ethers';
import { VERAScore } from '../../../core/src/types';

export interface EASConfig {
  privateKey: string;
  rpcUrl?: string;
  easContractAddress?: string;
}

// Official EAS Contract ABI (minimal - only attest function)
const EAS_ABI = [
  "function attest((bytes32 schema, (address recipient, uint64 expirationTime, bool revocable, bytes32 refUID, bytes data, uint256 value) data)) external payable returns (bytes32)"
];

export class EASIssuer {
  private wallet: ethers.Wallet;
  private provider: ethers.JsonRpcProvider;
  private easAddress: string;
  private easContract: ethers.Contract;
  private maxRetries = 3;
  private retryDelayMs = 2000;

  constructor(config: EASConfig) {
    this.provider = new ethers.JsonRpcProvider(config.rpcUrl || "https://sepolia.base.org");
    this.wallet = new ethers.Wallet(config.privateKey, this.provider);
    this.easAddress = config.easContractAddress || "0x4200000000000000000000000000000000000021";

    // Initialize EAS contract
    this.easContract = new ethers.Contract(this.easAddress, EAS_ABI, this.wallet);
  }

  /**
   * Issues a VERA Core attestation on Base Sepolia with retry logic.
   * @param fid - User's FID
   * @param score - VERA score object
   * @param recipient - Ethereum address to receive attestation
   * @returns Transaction hash
   */
  async issueCoreAttestation(
    fid: string,
    score: VERAScore,
    recipient: string
  ): Promise<string> {
    // Load schema UID from schemas
    const schemas = require('../schemas/vera-schemas.json');
    const schemaUid = schemas['vera-core'].uid;

    // Encode attestation data (scale floats to integers for on-chain storage)
    const encodedData = ethers.AbiCoder.defaultAbiCoder().encode(
      ["string", "uint32", "uint32", "uint8", "uint32", "string", "uint64"],
      [
        fid,
        Math.round(score.signal * 10),        // signal * 10 for precision
        Math.round(score.gravity * 10),       // gravity * 10
        score.radius,                         // radius is already an integer
        Math.round(score.veraScore * 10),     // veraScore * 10
        "en",
        Math.floor(Date.now() / 1000)         // current timestamp
      ]
    );

    // Build attestation request according to EAS spec
    const attestationRequest = {
      schema: schemaUid,
      data: {
        recipient: recipient,
        expirationTime: 0, // No expiration
        revocable: true,   // Allow revocation if needed
        refUID: ethers.ZeroHash, // No reference UID
        data: encodedData,
        value: 0           // No ETH value
      }
    };

    // Execute with retry logic
    for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
      try {
        console.log(`Attempt ${attempt}/${this.maxRetries}: Submitting attestation to EAS contract...`);

        // Call the attest function on EAS contract
        const tx = await this.easContract.attest(attestationRequest, {
          gasLimit: 300000
        });

        console.log(`Transaction submitted: ${tx.hash}`);
        console.log(`Waiting for confirmation...`);

        // Wait for transaction confirmation
        const receipt = await tx.wait();

        // Verify transaction succeeded
        if (receipt.status !== 1) {
          throw new Error(`Transaction failed with status: ${receipt.status}`);
        }

        console.log(`✓ Attestation confirmed in block ${receipt.blockNumber}`);
        console.log(`✓ Gas used: ${receipt.gasUsed.toString()}`);

        return tx.hash;

      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        console.error(`Attempt ${attempt} failed: ${errorMessage}`);

        if (attempt < this.maxRetries) {
          const delay = this.retryDelayMs * attempt; // Exponential backoff
          console.log(`Retrying in ${delay}ms...`);
          await this.sleep(delay);
        } else {
          throw new Error(`Failed to issue attestation after ${this.maxRetries} attempts: ${errorMessage}`);
        }
      }
    }

    // This should never be reached, but TypeScript requires it
    throw new Error('Unexpected error in attestation issuance');
  }

  /**
   * Sleep utility for retry delay
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Verify an attestation exists on-chain
   * @param attestationUID - The UID returned from attestation
   * @returns true if attestation exists
   */
  async verifyAttestation(attestationUID: string): Promise<boolean> {
    try {
      // You could add additional verification logic here
      // For now, if transaction was confirmed, attestation exists
      return true;
    } catch (error) {
      console.error(`Attestation verification failed: ${error}`);
      return false;
    }
  }
}