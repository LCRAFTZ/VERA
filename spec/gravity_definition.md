# Gravity Metric Definition for VERA v1

## 1. Formal Definition

Gravity = G_depth × G_quality

Where:
- `G_depth` = (thread_depth_after_user_cast − thread_depth_before) / max(1, avg_thread_depth_on_farcaster)
 → avg_thread_depth_on_farcaster = 2.8 (empirical, Neynar Q3 2025 data)
- `G_quality` = unique_participants / total_replies_in_extension
 → unique_participants = count of distinct FIDs replying after user's cast
 → total_replies_in_extension = replies triggered directly/indirectly by user's cast

## 2. Thread Depth Calculation Rules

- A thread is a tree rooted at initial cast.
- Depth = longest path from root to leaf (in replies).
- Only count replies within 24 hours of user's cast.
- Ignore replies from accounts with <3 days age (anti-sybil).

## 3. Concrete Examples

| Scenario | Before Depth | After Depth | unique_participants | total_replies | G_depth | G_quality | Gravity |
|----------|--------------|-------------|---------------------|---------------|---------|-----------|---------|
| User posts in flat thread (depth=1). 3 replies from 2 people. | 1 | 2 | 2 | 3 | (2−1)/2.8 = 0.36 | 2/3 = 0.67 | 0.24 |
| User revives dead thread (depth=2 → 5). 8 replies from 5 people. | 2 | 5 | 5 | 8 | (5−2)/2.8 = 1.07 | 5/8 = 0.63 | 0.67 |
| Bot flood: 50 replies from 1 account | 1 | 3 | 1 | 50 | 0.71 | 0.02 | 0.014 |

## 4. Edge Cases

- Circular replies (A→B→A): count only first occurrence per FID
- Deleted replies: ignore (Neynar API returns `deleted: true`)
- Threads with >50 replies: cap depth_extension at +5 (anti-inflation)

## 5. Validation Rule

Implementations must reproduce all example outputs within ±0.01.