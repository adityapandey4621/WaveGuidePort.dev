---
trigger: model_decision
description: Apply when implementing or modifying sorting, searching, filtering, deduplication, or mode indexing routines.
---

# DSA requirements
- Use explicit `Set` canonical deduplication.
- Use explicit `Map` lookup for normalized exact mode labels.
- Use repository-owned merge sort for cutoff ranking; never `Array.prototype.sort()`.
- Use manual binary search for frequency and cutoff-range queries.
- Use explicit linear traversal for propagating counts and extrema.
- Preserve documented time and space complexity.
