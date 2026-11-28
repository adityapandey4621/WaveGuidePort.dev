---
trigger: always_on
---

# Coding standards
- Keep `src/engine/` and `src/algorithms/` framework agnostic and React-free.
- Add JSDoc parameter and return contracts to all public engine and algorithm functions.
- Use ES6 modules, explicit exports, immutable input habits, and clear engineering names.
- Never disguise placeholders as real physics; mark Phase-1 preview values as `SAMPLE DATA`.
- Keep UI components focused and use shared formatters and status semantics.
