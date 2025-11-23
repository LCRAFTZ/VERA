# VERA Quickstart

## 🚀 Simulate a Score

```bash
git clone https://github.com/LCRAFTZ/VERA
cd VERA && npm install
npm run simulate -- --fid 3
```

This will generate a reputation score for Farcaster user ID 3.

---

## 🖼️ Run the Frame Demo

```bash
npm install
npm run dev
# Open http://localhost:3000/frame-preview
```

The Frame demo provides a visual preview of how VERA scores appear in Farcaster Frames.

![VERA Frame Preview](public/preview.png)

---

## ⚡ Issue Test Attestation (Sepolia)

```bash
export EAS_PRIVATE_KEY="your_private_key"
npm run issue-attestation -- 3 0xYourAddress
```

This creates an on-chain attestation of a VERA score using Ethereum Attestation Service on Sepolia testnet.

**Requirements:**
- Sepolia ETH for gas
- EAS private key with attestation permissions

---

## 📚 Next Steps

- Read the [Grant Proposal](GRANT_PROPOSAL.md) for the full vision
- Explore the [Core Algorithm](core/README.md) for implementation details
- Check [Integration Guide](integration/README.md) for API usage
