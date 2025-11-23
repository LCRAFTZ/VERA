# Radius Metric Definition for VERA v1

## 1. Formal Definition

Radius = count of distinct knowledge domains engaged with by the user in replies received.
A domain is "engaged" if ≥1 reply from that domain's practitioner is received.

## 2. Domain Definitions (English keywords only)

Each domain has:
- Primary keywords (must appear in reply text)
- Exclusion rules (to avoid false positives)

| Domain | Primary Keywords | Exclusion Contexts |
|--------|------------------|--------------------|
| `#dev` | `"solidity"`, `"zk"`, `"contract"`, `"deploy"` | Not in quotes: `"he said 'solidity'"` |
| `#design` | `"figma"`, `"ux"`, `"wireframe"`, `"prototype"` | Not in `"figma account"` (username) |
| `#security` | `"audit"`, `"reentrancy"`, `"overflow"`, `"mitigation"` | Not in news: `"audit firm acquired"` |
| `#crypto` | `"tokenomics"`, `"emissions"`, `"liquidity"` | Not in `"crypto market"` (generic) |
| `#governance` | `"proposal"`, `"vote"`, `"delegate"`, `"quorum"` | Not in `"vote for me"` (non-DAO) |

Classification logic:
1. For each reply R to user's cast:
2. Extract R.text (English-only; non-English → skip)
3. For each domain D:
 - If any primary keyword of D appears in R.text
 - AND not in exclusion context
→ mark D as "engaged by R.author"
4. Radius = number of domains with ≥1 engaged author

## 3. Concrete Examples

| Reply Text | Domains Detected | Reason |
|------------|------------------|--------|
| `"Your ZK circuit needs audit — try Trail of Bits."` | `#dev`, `#security` | "zk" + "audit" |
| `"Figma file: link. UX flow improved."` | `#design` | "figma" + "ux" |
| `"Tokenomics broken — emissions too high."` | `#crypto` | "tokenomics" + "emissions" |
| `"He said 'solidity is hard'"` | none | quoted, excluded |
| `"Vote for me in school election"` | none | non-DAO context |

## 4. Edge Cases

- One author replying with `"zk"` and `"figma"` → counts as 2 domains
- Same domain from 10 authors → still 1 domain
- No replies → Radius = 0

## 5. Validation Rule

Implementations must match all examples exactly.