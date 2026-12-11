# Amer Karim - Integration and Areas

The integration chapter as a working page: the antiderivative of a polynomial, the definite integral, the
area between a curve and the axis (counting the part below the axis as positive area), the trapezium rule
and Simpson's rule from a table of readings, and the mean value of a function.

Every number on the page comes from `lib.js`, the same file the test suite runs, so the page and the tests
cannot drift apart.

## What it does

- **A polynomial written as its coefficients** from the constant up, so `3, 2, 5` is `3 + 2x + 5x^2`, with
  the antiderivative and the definite integral shown, and the function written back in the usual form.
- **The area under a curve** that finds the roots inside the interval and adds the pieces, so the part below
  the axis is not subtracted by accident.
- **The trapezium rule** from a table of readings, and **Simpson's rule** with its requirement of an odd
  number of readings stated in the error message rather than silently giving a wrong number.
- **The mean value** of a function over an interval.
- Refusals: an empty coefficient list, a coefficient that is not a number, a zero step, too few readings and
  an even reading count for Simpson all raise a clear message.

## Run the tests

```bash
npm test
```

Node 18, 20 and 22 are tested in CI (`.github/workflows/ci.yml`), which also checks that the page still
loads `lib.js`.

## Files

- `lib.js` - the polynomial arithmetic, the integrals and both rules, no DOM.
- `index.html` - the page, Arabic, right to left, calling `lib.js`.
- `test/integration.test.mjs` - the suite.

## License

MIT, Amer Karim.