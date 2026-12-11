import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const I = require("../lib.js");
const close = (got, want, tol, label) =>
  assert.ok(Math.abs(got - want) <= tol, `${label}: got ${got}, expected ${want}`);

test("a polynomial is evaluated and written the way it is read", () => {
  close(I.evaluate([3, 2, 5], 2), 3 + 4 + 20, 1e-12, "3 + 2x + 5x^2 at x = 2");
  assert.equal(I.toText([3, 2, 5]), '3 + 2x + 5x^2');
  assert.equal(I.toText([1, -2, 1]), '1 - 2x + x^2');
  assert.equal(I.toText([0]), '0');
});

test("the antiderivative raises every power by one", () => {
  assert.deepEqual(I.antiderivative([3, 2, 5]), [0, 3, 1, 5 / 3]);
  assert.deepEqual(I.antiderivative([0, 0, 1]), [0, 0, 0, 1 / 3], "x squared integrates to x cubed over three");
});

test("the definite integral of the standard examples", () => {
  close(I.definiteIntegral([0, 0, 3], 0, 2), 8, 1e-12, "the integral of 3x^2 from 0 to 2");
  close(I.definiteIntegral([1, 2], 1, 2), 4, 1e-12, "the integral of 1 + 2x from 1 to 2");
  close(I.definiteIntegral([0, 1], 0, 1), 0.5, 1e-12, "x from 0 to 1");
  close(I.definiteIntegral([0, 1], 1, 0), -0.5, 1e-12, "swapping the limits flips the sign");
});

test("the area counts the part below the axis as positive", () => {
  close(I.areaUnderCurve([0, 1], -1, 1), 1, 1e-9, "x from -1 to 1 gives two triangles of a half");
  close(I.areaUnderCurve([0, 0, 1], -2, 2), 16 / 3, 1e-9, "x squared from -2 to 2");
  close(I.areaUnderCurve([0, 1], 1, -1), 1, 1e-9, "the limits can be given either way round");
});

test("the trapezium rule from a table of readings", () => {
  close(I.trapezium([0, 0.25, 1], 0.5), 0.375, 1e-12, "x squared read at 0, 0.5 and 1");
  close(I.trapezium([1, 1], 2), 2, 1e-12, "a flat function");
  assert.throws(() => I.trapezium([1], 1), /قراءتين/);
  assert.throws(() => I.trapezium([1, 2], 0), /أكبر من صفر/);
});

test("Simpson's rule is exact for a quadratic", () => {
  const y = [0, 0.25, 1];
  close(I.simpson(y, 0.5), 1 / 3, 1e-12, "and the exact answer for x squared from 0 to 1 is a third");
  assert.throws(() => I.simpson([0, 1], 0.5), /3 قراءات/);
  assert.throws(() => I.simpson([0, 1, 2, 3], 0.5), /فردي/);
});

test("the mean value of a function over an interval", () => {
  close(I.averageValue([0, 0, 3], 0, 2), 4, 1e-12, "3x^2 has a mean of 4 over 0 to 2");
  assert.throws(() => I.averageValue([1], 2, 2), /الطول صفر/);
});

test("nonsense input is refused, not guessed", () => {
  assert.throws(() => I.evaluate([], 1), /معاملات/);
  assert.throws(() => I.evaluate([1, "abc"], 1), /مش رقم/);
  assert.throws(() => I.definiteIntegral([1], "x", 2), /مش رقم/);
});