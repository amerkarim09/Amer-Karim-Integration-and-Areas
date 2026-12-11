// Amer Karim Integration and Areas - the area under a curve by the antiderivative and by numbers (no DOM)
(function (root) {
  'use strict';

  function real(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error('القيمة ' + name + ' مش رقم');
    return n;
  }
  // A polynomial is written constant first: 3 + 2x + 5x^2 is [3, 2, 5]
  function coefficients(list) {
    if (!Array.isArray(list) || !list.length) throw new Error('لازم تدخل معاملات كثيرة الحدود');
    return list.map(function (c, i) {
      var n = Number(c);
      if (!isFinite(n)) throw new Error('المعامل رقم ' + i + ' مش رقم');
      return n;
    });
  }

  function evaluate(list, x) {
    var a = coefficients(list), v = real(x, 'x'), total = 0;
    for (var i = a.length - 1; i >= 0; i--) total = total * v + a[i];
    return total;
  }

  // The antiderivative: the coefficient of x^n becomes its value over n+1
  function antiderivative(list) {
    var a = coefficients(list);
    var out = [0];
    a.forEach(function (c, i) { out.push(c / (i + 1)); });
    return out;
  }

  // The definite integral from a to b, exactly, for a polynomial
  function definiteIntegral(list, a, b) {
    var F = antiderivative(list);
    var lo = real(a, 'الحد الأدنى'), hi = real(b, 'الحد الأعلى');
    return evaluate(F, hi) - evaluate(F, lo);
  }

  // The area between the curve and the x axis, counting the parts below the axis as positive
  function areaUnderCurve(list, a, b) {
    var lo = real(a, 'الحد الأدنى'), hi = real(b, 'الحد الأعلى');
    if (lo === hi) return 0;
    if (lo > hi) { var t = lo; lo = hi; hi = t; }
    // find the roots inside the interval and add the absolute areas of the pieces
    var roots = realRoots(list, lo, hi);
    var points = [lo].concat(roots).concat([hi]);
    var total = 0;
    for (var i = 0; i < points.length - 1; i++) {
      total += Math.abs(definiteIntegral(list, points[i], points[i + 1]));
    }
    return total;
  }

  // Simple root finding by scanning and bisection, enough for the polynomials here
  function realRoots(list, lo, hi) {
    var steps = 2000, found = [];
    var prevX = lo, prevY = evaluate(list, lo);
    for (var i = 1; i <= steps; i++) {
      var x = lo + (hi - lo) * i / steps;
      var y = evaluate(list, x);
      if (prevY === 0) found.push(prevX);
      else if (prevY * y < 0) {
        var left = prevX, right = x;
        for (var k = 0; k < 60; k++) {
          var mid = (left + right) / 2;
          if (evaluate(list, left) * evaluate(list, mid) <= 0) right = mid; else left = mid;
        }
        found.push((left + right) / 2);
      }
      prevX = x; prevY = y;
    }
    return found;
  }

  // The trapezium rule from a table of readings: y values evenly spaced by h
  function trapezium(values, h) {
    if (!Array.isArray(values) || values.length < 2) throw new Error('محتاج قراءتين على الأقل');
    var step = Number(h);
    if (!isFinite(step) || step <= 0) throw new Error('الخطوة h لازم تكون أكبر من صفر');
    var y = values.map(function (v, i) {
      var n = Number(v);
      if (!isFinite(n)) throw new Error('القراءة رقم ' + (i + 1) + ' مش رقم');
      return n;
    });
    var sum = y[0] + y[y.length - 1];
    for (var i = 1; i < y.length - 1; i++) sum += 2 * y[i];
    return sum * step / 2;
  }

  // Simpson's rule needs an odd number of readings (an even number of strips)
  function simpson(values, h) {
    if (!Array.isArray(values) || values.length < 3) throw new Error('سيمبسون محتاج 3 قراءات على الأقل');
    if (values.length % 2 === 0) throw new Error('عدد القراءات لازم يكون فردي لسيمبسون');
    var step = Number(h);
    if (!isFinite(step) || step <= 0) throw new Error('الخطوة h لازم تكون أكبر من صفر');
    var y = values.map(Number);
    if (y.some(function (v) { return !isFinite(v); })) throw new Error('فيه قراءة مش رقم');
    var sum = y[0] + y[y.length - 1];
    for (var i = 1; i < y.length - 1; i++) sum += (i % 2 === 1 ? 4 : 2) * y[i];
    return sum * step / 3;
  }

  // The mean value of a function over an interval: the integral over the length
  function averageValue(list, a, b) {
    var lo = real(a, 'الحد الأدنى'), hi = real(b, 'الحد الأعلى');
    if (lo === hi) throw new Error('الطول صفر');
    return definiteIntegral(list, lo, hi) / (hi - lo);
  }

  function tidy(n) {
    // keep the written formula readable: six significant figures, no long float tails
    var r = Number(n.toPrecision(6));
    return r;
  }

  function toText(list) {
    var a = coefficients(list).map(tidy), parts = [];
    a.forEach(function (c, i) {
      if (c === 0) return;
      var term = i === 0 ? String(c) : (Math.abs(c) === 1 ? '' : String(Math.abs(c))) + 'x' + (i > 1 ? '^' + i : '');
      parts.push((parts.length && c > 0 ? ' + ' : (c < 0 ? ' - ' : '')) + (i === 0 ? Math.abs(c) : term));
    });
    return parts.length ? parts.join('') : '0';
  }

  var api = {
    evaluate: evaluate,
    antiderivative: antiderivative,
    definiteIntegral: definiteIntegral,
    areaUnderCurve: areaUnderCurve,
    realRoots: realRoots,
    trapezium: trapezium,
    simpson: simpson,
    averageValue: averageValue,
    toText: toText
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Integration = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);