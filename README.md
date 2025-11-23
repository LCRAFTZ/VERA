<div align="center">

# VERA Protocol

**Verifiable Engagement & Reputation Analytics**

A comprehensive scoring protocol that transforms Farcaster social data into quantifiable reputation scores through advanced multi-dimensional metrics.

[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue.svg)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-20.0+-green.svg)](https://nodejs.org/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Tests](https://img.shields.io/badge/Tests-Passing-brightgreen.svg)](./core/tests)

</div>

---

## Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [Architecture](#-architecture)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Configuration](#configuration)
- [Usage](#-usage)
  - [Running Simulations](#running-simulations)
  - [Issuing Attestations](#issuing-attestations)
- [VERA Metrics Explained](#-vera-metrics-explained)
  - [Signal (50%)](#1-signal-50)
  - [Gravity (30%)](#2-gravity-30)
  - [Radius (20%)](#3-radius-20)
- [Project Structure](#-project-structure)
- [API Reference](#-api-reference)
- [Testing](#-testing)
- [Development](#-development)
- [Contributing](#-contributing)
- [Roadmap](#-roadmap)
- [License](#-license)

---
 Overview

**VERA Protocol (v1)** is a sophisticated reputation scoring system designed specifically for Farcaster, the decentralized social network. It analyzes user interactions, engagement patterns, and network dynamics to generate a comprehensive reputation score that reflects genuine contribution quality and community impact.

### What is VERA?

VERA stands for **Verifiable Engagement & Reputation Analytics**. Unlike traditional social media metrics that can be easily gamed through vanity metrics like follower counts, VERA employs a multi-dimensional approach that evaluates:

- **Quality of engagement** rather than just quantity
- **Network effects** and conversation depth
- **Cross-domain expertise** and influence
- **Temporal patterns** and sustained contribution

### Why VERA?

In decentralized social networks, establishing trust and identifying valuable contributors is crucial. VERA provides:

- **Sybil Resistance**: Score calculation penalizes bot-like behavior and low-quality engagement
- **Fair Evaluation**: Weight given to constructive dialogue over aggressive or dismissive behavior
- **Blockchain Verifiability**: Scores can be attested on-chain via Ethereum Attestation Service (EAS)
- **Transparent Metrics**: Open-source algorithm with clearly defined calculation rules

---

## Key Features

- ** Multi-Dimensional Scoring**: Combines Signal, Gravity, and Radius metrics for holistic reputation assessment
- **Blockchain Integration**: On-chain attestations via EAS (Ethereum Attestation Service) on Base Sepolia
- **Anti-Gaming Mechanisms**: Built-in protection against bots, spam, and manipulation
- **Real-Time Analysis**: Fetch and analyze live Farcaster data using Neynar API
- **Comprehensive Testing**: Full test suite with unit and integration tests
- **Simulation Tools**: Test scoring algorithms with real or mock data
- **Transparent Calculations**: Open-source implementation with detailed metric definitions
- **TypeScript-First**: Type-safe implementation for reliability and maintainability

---

## Architecture

VERA Protocol is organized into three main layers:

```
┌─────────────────────────────────────────────────────┐
│              Application Layer (ops/)               │
│  - CLI tools (simulate, issue-attestation)          │
│  - User-facing scripts and utilities                │
└─────────────────────────┬───────────────────────────┘
                          │
┌─────────────────────────▼───────────────────────────┐
│           Core Protocol Layer (core/)               │
│  - VERA scoring algorithms                          │
│  - Metric calculators (Signal, Gravity, Radius)     │
│  - Business logic and validation                    │
└─────────────────────────┬───────────────────────────┘
                          │
┌─────────────────────────▼───────────────────────────┐
│         Integration Layer (integration/)            │
│  - Neynar API client (Farcaster data)               │
│  - EAS attestation service (blockchain)             │
│  - External service adapters                        │
└─────────────────────────────────────────────────────┘
```

### Technology Stack

- **Language**: TypeScript 5.0+
- **Runtime**: Node.js 20.0+
- **Testing**: Jest
- **Blockchain**: Ethers.js 6.x, EAS SDK
- **API Integration**: Axios, Neynar API
- **Caching**: node-cache
- **Environment Management**: dotenv

---

## Getting Started

### Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v20.0 or higher)
- **npm** (v9.0 or higher)
- **Git**

You'll also need:
- **Neynar API Key**: Get one from [neynar.com](https://neynar.com/)
- **EAS Private Key**: For blockchain attestation features (optional for testing)

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/yourusername/vera-protocol.git
   cd vera-protocol
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Build the project**:
   ```bash
   npm run build
   ```

4. **Verify installation**:
   ```bash
   npm test
   ```

### Configuration

1. **Create environment file**:
   ```bash
   cp .env.example .env
   ```

2. **Edit `.env` with your credentials**:
   ```bash
   # Required: Neynar API Configuration
   NEYNAR_API_KEY=your_neynar_api_key_here

   # Required for attestations: EAS Configuration
   EAS_PRIVATE_KEY=your_private_key_here

   # Optional: Advanced Configuration
   # NEYNAR_BASE_URL=https://api.neynar.com/v2
   # EAS_CONTRACT_ADDRESS=0x4200000000000000000000000000000000000021
   # EAS_RPC_URL=https://sepolia.base.org
   ```

> [!CAUTION]
> Never commit your `.env` file to version control. The `.env.example` file is provided as a template only.

---

## 💻 Usage

### Running Simulations

VERA provides multiple simulation modes to test and understand the scoring mechanism:

#### Basic Simulation
Runs a simple scoring simulation with mock data:
```bash
npm run simulate
```

#### Full Simulation
Fetches real Farcaster data and calculates complete VERA scores:
```bash
npm run full-simulate
```

**Example output**:
```
VERA Score Calculation for FID: 3
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Signal Score:    45.2 / 50.0  (90.4%)
Gravity Score:   22.8 / 30.0  (76.0%)
Radius Score:    16.0 / 20.0  (80.0%)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
TOTAL VERA SCORE: 84.0 / 100
```

### Issuing Attestations

Once you've calculated a VERA score, you can attest it on-chain using EAS:

```bash
npm run issue-attestation -- <fid> <recipient_address>
```

**Example**:
```bash
npm run issue-attestation -- 3 0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb
```

**What happens**:
1. Fetches Farcaster data for the specified FID
2. Calculates VERA score components
3. Creates an EAS attestation
4. Submits to Base Sepolia blockchain
5. Returns attestation UID and transaction hash

### 🖼️ Demo Preview

Experience the VERA Frame interface:

![VERA Frame Preview](public/preview.png)

**Try it yourself:**
```bash
npm run dev
# Open http://localhost:3000/frame-preview
```

The Frame demo showcases how VERA reputation scores appear in Farcaster, featuring:
- Real-time score display with visual hierarchy
- Breakdown of Signal, Gravity, and Radius metrics
- Base-aligned professional design
- Interactive preview interface

---

## VERA Metrics Explained

VERA scores are calculated from three complementary dimensions, each capturing a different aspect of user reputation:

### 1. Signal (50%)

**Measures content quality and engagement received**

Signal quantifies the quality of interactions a user generates. It evaluates:
- **Engagement Quality**: Whether replies are constructive, corrective, or dismissive
- **Replier Reputation**: Weighted by the VERA score of those engaging with you
- **Conversation Continuity**: Rewards sustained dialogue vs. one-off comments
- **Account Age**: Discounts engagement from new/suspicious accounts

#### Calculation Formula

```
Signal = Σ (for each reply R to user's cast C):
  R.author.veraScore × engagement_quality(R.text) × continuity_factor(R)
```

#### Engagement Quality Scoring

| Score | Classification | Criteria | Example |
|-------|----------------|----------|---------|
| **1.0** | Constructive | Contains questions, suggestions, or examples; ≥15 chars | `"What if we use ZK proofs? I tried it and gas dropped 40%."` |
| **0.5** | Neutral | Non-English or generic short comments | `"Interesting"` |
| **0.3** | Corrective | Points out errors without solutions | `"This is wrong. The contract will revert."` |
| **0.0** | Dismissive | Contains aggressive markers, all caps, excessive punctuation | `"Silly idea. Get a clue!!!"` |

#### Continuity Factor

- **1.5x**: Author has replied ≥2 times in the same thread (shows dialogue)
- **1.0x**: Author is new to the thread
- **0.5x**: Author has <7 days account age (anti-sybil)

> [!NOTE]
> Signal metric uses lexical pattern matching without NLP to ensure deterministic, verifiable calculations.

**[Full Signal Specification →](./spec/signal_definition.md)**

---

### 2. Gravity (30%)

**Measures conversation depth and unique participation**

Gravity captures how much a user's contributions extend and enrich conversations:
- **Thread Depth Extension**: How much deeper conversations go after your input
- **Unique Participants**: Diversity of people engaging after your cast
- **Quality vs. Quantity**: Penalizes bot floods, rewards diverse engagement

#### Calculation Formula

```
Gravity = G_depth × G_quality

Where:
  G_depth = (thread_depth_after - thread_depth_before) / 2.8
  G_quality = unique_participants / total_replies
```

#### Example Scenarios

| Scenario | Before Depth | After Depth | Participants | Replies | G_depth | G_quality | **Gravity** |
|----------|--------------|-------------|--------------|---------|---------|-----------|-------------|
| Flat thread with diverse replies | 1 | 2 | 2 | 3 | 0.36 | 0.67 | **0.24** |
| Revives dead thread | 2 | 5 | 5 | 8 | 1.07 | 0.63 | **0.67** |
| Bot flood attack | 1 | 3 | 1 | 50 | 0.71 | 0.02 | **0.014** |

> [!IMPORTANT]
> Gravity is designed to resist bot manipulation by considering participant diversity, not just reply volume.

 **[Full Gravity Specification →](./spec/gravity_definition.md)**

---

### 3. Radius (20%)

**Measures cross-domain expertise and influence**

Radius evaluates the breadth of knowledge domains a user engages:
- **Domain Detection**: Identifies expertise areas based on reply content
- **Cross-Domain Reach**: Counts distinct knowledge domains engaging with you
- **Specialist vs. Generalist**: Rewards both deep expertise and broad influence

#### Supported Domains

| Domain | Keywords | Example Reply |
|--------|----------|---------------|
| **#dev** | `solidity`, `zk`, `contract`, `deploy` | `"Your ZK circuit needs optimization"` |
| **#design** | `figma`, `ux`, `wireframe`, `prototype` | `"Figma file looks great, UX improved"` |
| **#security** | `audit`, `reentrancy`, `overflow`, `mitigation` | `"Needs audit — check for reentrancy"` |
| **#crypto** | `tokenomics`, `emissions`, `liquidity` | `"Emissions schedule should be adjusted"` |
| **#governance** | `proposal`, `vote`, `delegate`, `quorum` | `"Great proposal, will delegate votes"` |

#### Calculation

```
For each reply R to user's cast:
  1. Extract R.text (English only)
  2. For each domain D:
     - If primary keyword appears AND not in exclusion context
     → Mark D as engaged
  3. Radius = count of distinct engaged domains
```

> [!TIP]
> Maximum Radius score is 5 (one per domain). Achieve higher scores by generating engagement across multiple expertise areas.

**[Full Radius Specification →](./spec/radius_definition.md)**

---

## Project Structure

```
vera-protocol/
├── core/                      # Core protocol implementation
│   ├── src/                   # Source code
│   │   ├── metrics/           # Signal, Gravity, Radius calculators
│   │   ├── scoring/           # VERA score aggregation
│   │   ├── types/             # TypeScript type definitions
│   │   └── utils/             # Helper functions
│   └── tests/                 # Unit tests
│
├── integration/               # External service integrations
│   ├── src/
│   │   ├── neynar/            # Farcaster data fetching
│   │   ├── eas/               # Blockchain attestation
│   │   └── cache/             # Caching layer
│   └── tests/                 # Integration tests
│
├── ops/                       # Operational tools
│   ├── bin/                   # CLI scripts
│   │   ├── simulate.ts        # Basic simulation
│   │   ├── full-simulate.ts   # Full VERA calculation
│   │   └── issue-attestation.ts
│   └── utils/                 # Operation utilities
│
├── spec/                      # Metric specifications
│   ├── signal_definition.md
│   ├── gravity_definition.md
│   └── radius_definition.md
│
├── dist/                      # Compiled JavaScript (generated)
├── .env.example               # Environment template
├── package.json               # Dependencies and scripts
├── tsconfig.json              # TypeScript configuration
└── README.md                  # This file
```

---

##  API Reference

### Core Scoring Functions

#### `calculateVERAScore(fid: number): Promise<VERAScore>`

Calculates complete VERA score for a Farcaster user.

**Parameters**:
- `fid`: Farcaster ID of the user

**Returns**:
```typescript
{
  signal: number;      // 0-50
  gravity: number;     // 0-30
  radius: number;      // 0-20
  total: number;       // 0-100
  breakdown: {
    signalDetails: SignalMetrics;
    gravityDetails: GravityMetrics;
    radiusDetails: RadiusMetrics;
  }
}
```

#### `calculateSignal(replies: Reply[]): SignalMetrics`

Calculates Signal metric from reply data.

#### `calculateGravity(thread: Thread, userCast: Cast): GravityMetrics`

Calculates Gravity metric from thread structure.

#### `calculateRadius(replies: Reply[]): RadiusMetrics`

Calculates Radius metric from reply content.

### Integration Services

#### `NeynarClient.getUserData(fid: number): Promise<UserData>`

Fetches user data from Farcaster via Neynar API.

#### `EASService.issueAttestation(score: VERAScore, recipient: string): Promise<AttestationUID>`

Issues on-chain attestation via Ethereum Attestation Service.

---

## Testing

VERA includes comprehensive test coverage for all components.

### Run All Tests
```bash
npm test
```

### Run Tests in Watch Mode
```bash
npm run test:watch
```

### Run Specific Test Suite
```bash
npm test -- signal.test.ts
```

### Test Coverage
```bash
npm test -- --coverage
```

### Test Structure

- **Unit Tests** (`core/tests/`): Test individual metric calculators
- **Integration Tests** (`integration/tests/`): Test API integrations and end-to-end flows
- **Validation Tests**: Verify examples from specification documents

---

## Development

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm run build` | Compile TypeScript to JavaScript |
| `npm test` | Run test suite |
| `npm run lint` | Check code style with ESLint |
| `npm run typecheck` | Type-check without building |
| `npm run dev` | Run TypeScript files directly with ts-node |

### Code Style

This project uses:
- **ESLint** for linting
- **TypeScript strict mode** for type safety
- **Prettier** (recommended) for formatting

### Making Changes

1. Create a feature branch: `git checkout -b feature/my-feature`
2. Make your changes with tests
3. Run tests: `npm test`
4. Run linter: `npm run lint`
5. Commit with descriptive message
6. Push and create a pull request

---

## Contributing

Contributions are welcome! Here's how you can help:

### Areas for Contribution

- **New Domains**: Add expertise domains to Radius metric
- **Metric Refinement**: Improve calculation algorithms
- **Performance**: Optimize data fetching and caching
- **Documentation**: Improve guides and examples
- **Testing**: Add test cases and edge case coverage

### Contribution Guidelines

1. **Fork** the repository
2. **Create** a feature branch
3. **Write** tests for new functionality
4. **Ensure** all tests pass
5. **Update** documentation as needed
6. **Submit** a pull request with clear description

> [!NOTE]
> All contributions must include tests and follow the existing code style.

---

## 🗺️ Roadmap

### Version 1.x (Current)
- [x] Core metric implementations (Signal, Gravity, Radius)
- [x] Neynar API integration
- [x] EAS attestation support
- [x] Basic simulation tools
- [x] Comprehensive test suite

### Version 2.0 (Planned)
- [ ] Additional expertise domains
- [ ] Historical score tracking
- [ ] Batch processing for multiple FIDs
- [ ] GraphQL API endpoint
- [ ] Web dashboard for score visualization
- [ ] Mainnet deployment (Base L2)

### Future Considerations
- [ ] Machine learning enhancements for domain detection
- [ ] Multi-chain attestation support
- [ ] Integration with other decentralized social protocols
- [ ] Reputation token system
- [ ] Community governance for metric weights

---

## 📄 License

This project is licensed under the **MIT License**. See [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- **Farcaster Team**: For building an amazing decentralized social protocol
- **Neynar**: For providing robust API infrastructure
- **Ethereum Attestation Service**: For trustless attestation framework
- **Base**: For scalable L2 infrastructure

---

## Support & Community

Have questions, suggestions, or collaboration ideas? Feel free to reach out!

- Email: logiccrafterdz@gmail.com
- Website: https://www.logiccrafterdz.site
- Farcaster: https://farcaster.xyz/esta
- Twitter/X: https://x.com/Arana_lib

---

<div align="center">

**Built with ❤️ for the decentralized future**

Made for [Farcaster](https://farcaster.xyz) | Powered by [Neynar](https://neynar.com) | Secured by [EAS](https://attest.sh)

</div>