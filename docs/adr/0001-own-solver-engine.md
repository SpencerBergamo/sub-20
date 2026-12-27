# Build our own Method solver instead of using cube-solver

sub-20 teaches Methods, so solutions must follow recognisable human Steps and start from a scanned cube state. We will write our own TypeScript solver that looks up memorised Cases (F2L, OLL, PLL, CMLL) in tables and searches for intuitive Steps (Cross, EOLine, Roux blocks, LSE). The `cube-solver` package is used only in tests, to check our results.

## Considered Options

- **Use `cube-solver` at runtime**: rejected because it accepts only a scramble, not a cube state, and covers only Cross, XCross, EOLine, First Block and a full two-phase solve. We would need another solver to derive a scramble, and would still have to write most Steps ourselves.

## Consequences

- We own the correctness and on-device speed of the search Steps.
- Quick Solve is separate: it needs a two-phase solver that accepts a cube state. `cubejs` is the first candidate to evaluate.
