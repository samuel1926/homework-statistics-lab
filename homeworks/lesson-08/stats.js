/* Lesson 08 · Pure regression functions, no libraries or DOM dependencies.
   Regress Y on X and X on Y separately, using centered sums. */
(function (root) {
  'use strict';

  function parsePairs(raw) {
    if (typeof raw !== 'string') throw new TypeError('The dataset must be text.');
    const lines = raw.replace(/^\uFEFF/, '').split(/\r?\n/);
    const data = [];
    let nonEmptyLine = 0;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line || line.startsWith('#')) continue;
      nonEmptyLine++;
      const tokens = line.includes(';') ? line.split(';') : line.includes(',') ? line.split(',') : line.split(/\s+/);
      if (tokens.length !== 2 || tokens.some(s => s.trim() === '')) {
        throw new Error(`Line ${i + 1}: enter exactly two values (X and Y).`);
      }
      const fields = tokens.map(s => s.trim());
      if (data.length === 0 && nonEmptyLine === 1 && fields.every(s => /^[A-Za-z_][A-Za-z_ 0-9-]*$/.test(s))) {
        continue; // Optional 'x,y' or other two-column heading.
      }
      const numbers = fields.map(Number);
      if (numbers.some(value => !Number.isFinite(value))) {
        throw new Error(`Line ${i + 1}: both values must be finite numbers (use a period for decimals).`);
      }
      data.push({x: numbers[0], y: numbers[1]});
      if (data.length > 200) throw new Error('Please use at most 200 paired observations.');
    }
    if (data.length < 3) throw new Error('Enter at least 3 paired observations.');
    return data;
  }

  function regression(pairs) {
    if (!Array.isArray(pairs) || pairs.length < 3) throw new Error('At least 3 paired observations are required.');
    let n = 0, meanX = 0, meanY = 0, Sxx = 0, Syy = 0, Sxy = 0;
    // Numerically stable online centered sums (Welford / covariance recurrence).
    for (const pair of pairs) {
      const x = pair.x, y = pair.y;
      if (!Number.isFinite(x) || !Number.isFinite(y)) throw new Error('Every X and Y must be finite.');
      n++;
      const dx = x - meanX;
      meanX += dx / n;
      const dy = y - meanY;
      meanY += dy / n;
      Sxx += dx * (x - meanX);
      Syy += dy * (y - meanY);
      Sxy += dx * (y - meanY);
    }
    if (!(Sxx > 0) || !(Syy > 0) || !Number.isFinite(Sxx * Syy)) {
      throw new Error('Both variables must vary and have finite dispersion to compute the two slopes and r.');
    }
    const bYX = Sxy / Sxx;
    const aYX = meanY - bYX * meanX;
    const bXY = Sxy / Syy;
    const aXY = meanX - bXY * meanY;
    const r = Math.max(-1, Math.min(1, Sxy / Math.sqrt(Sxx * Syy)));
    // These identities do not depend on the n or n-1 convention.
    const product = bYX * bXY;
    const geometricMean = Math.sqrt(Math.max(0, product));
    const signedMean = Math.sign(Sxy) * geometricMean;
    let sseY = 0, sseX = 0;
    const details = pairs.map(({x, y}) => {
      const cx = x - meanX, cy = y - meanY;
      const residualY = y - (aYX + bYX * x);
      const residualX = x - (aXY + bXY * y);
      sseY += residualY * residualY;
      sseX += residualX * residualX;
      return {x, y, cx, cy, xx: cx * cx, yy: cy * cy, xy: cx * cy, residualY, residualX};
    });
    const r2 = Math.min(1, Math.max(0, 1 - sseY / Syy));
    return {n, meanX, meanY, Sxx, Syy, Sxy, aYX, bYX, aXY, bXY, r, r2, product, geometricMean, signedMean,
      sseY, sseX, covarianceSample: Sxy / (n - 1), varianceSampleX: Sxx / (n - 1), varianceSampleY: Syy / (n - 1), details};
  }

  const API = Object.freeze({parsePairs, regression});
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  root.RegressionMath = API;
})(typeof window !== 'undefined' ? window : globalThis);
