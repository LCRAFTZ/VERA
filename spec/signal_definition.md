# Signal Metric Definition for VERA v1

## 1. Formal Definition

Signal = Σ (for each reply R to user's cast C):
  R.author.veraScore × engagement_quality(R.text) × continuity_factor(R)

Where:
- `veraScore` is the current VERA score of the replier (0 if uncomputed)
- `continuity_factor(R)` =
  1.5 if R.author replied ≥2 times in the same thread (shows dialogue)
  1.0 if R.author is new to the thread
  0.5 if R.author has <7 days account age

## 2. engagement_quality(R.text) — English-only behavioral proxy

Must be computed WITHOUT NLP, using ONLY lexical patterns. Return one of:

### 1.0 (constructive):
✓ Contains at least ONE of:
 - Question mark `?`
 - Phrase: `"what if"`, `"have you tried"`, `"based on"`, `"for example"`, `"let's test"`
✓ AND length ≥ 15 characters
✗ Excludes: sarcastic questions (e.g., `"what if you learned?"`) → handled by aggressive markers below

### 0.3 (corrective but non-constructive):
✓ Contains: `"wrong"`, `"incorrect"`, `"not accurate"`
✗ AND does NOT contain any constructive phrase above

### 0.0 (dismissive/aggressive):
✓ Contains ANY of:
 - `"silly"`, `"stupid"`, `"nonsense"`, `"get a clue"`, `"lol"` (as standalone)
 - ALL CAPS words ≥3 characters (e.g., `"THIS IS WRONG"`)
 - More than 2 exclamation marks (`!!!`)

### 0.5 (neutral/non-English):
✓ Text contains <70% Latin characters (Unicode blocks: Latin-1 Supplement, Latin Extended-A)
✓ OR empty/whitespace-only

## 3. Concrete Examples (Real Farcaster-style casts)

| Reply Text | engagement_quality | Reason |
|------------|--------------------|--------|
| `"What if we use ZK proofs here? I tried it and gas dropped 40%."` | 1.0 | Constructive + length + example |
| `"This is wrong. The contract will revert."` | 0.3 | Corrective, no solution |
| `"Silly idea. Get a clue."` | 0.0 | Aggressive markers |
| `"؟"` (Arabic question mark) | 0.5 | Non-Latin script |
| `"LOL"` | 0.0 | Standalone LOL + caps |
| `"Interesting — have you tested edge cases?"` | 1.0 | Constructive phrasing |

## 4. Edge Cases & Expected Behavior

- A reply with `"?"` but also `"silly"` → `0.0` (aggressive overrides)
- A reply in English with Arabic words (e.g., `"ما رأيك؟"`) → count Latin chars: if ≥70% → evaluate normally; else → 0.5
- A reply with `"wrong"` and `"what if we fix X?"` → `1.0` (constructive overrides corrective)

## 5. Validation Rule

Any implementation must pass all examples above exactly.