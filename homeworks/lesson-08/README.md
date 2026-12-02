# Lesson 08 — Correlation & Regression

**Statistics.Lab · Samuele Tortora · 2344522**

Standalone, fully client-side HTML/CSS/JavaScript homework page in `homeworks/lesson-08/`. Its navigation and visual system follow the Lesson 07 template.

## Assignment coverage

1. Define covariance and Pearson correlation. Explain the sign, scale, linear interpretation, and why r = 0 does not imply independence.
2. Solve the ordinary least squares problem for **Y on X** by minimizing the sum of vertical squared residuals. Use the normal equations to derive `b_YX = Sxy/Sxx` and `a_YX = meanY - b_YX*meanX`.
3. Solve **X on Y** independently, minimizing horizontal squared residuals: `b_XY = Sxy/Syy`, `a_XY = meanX - b_XY*meanY`. The slopes have different units, and these regression lines should not be confused by algebraically inverting one another.
4. Verify `b_YX * b_XY = r²`, hence `sqrt(b_YX*b_XY) = |r|`. Recover negative correlation with `r = sign(b_YX)*sqrt(b_YX*b_XY)`, provided both variables have nonzero variance.
5. Prove independence implies uncorrelation using `E[XY] = E[X]E[Y]` and covariance. Illustrate failure of the converse via a symmetric X and Y = X².

## Interactive laboratory

- Presets: positive association, negative association, nonlinear/zero correlation, perfect negative linear relation.
- Custom data: paste 3–200 pairs, separated by commas, semicolons or whitespace; a two-column text heading is optional, use decimal points.
- Dynamic scatterplot with both regression lines, centroid, optional Y-on-X residuals and accessible point details.
- Pearson r, slopes, R², intercepts, SSE in both prediction directions, means and Sxx/Syy/Sxy.
- Row-by-row centered-sum table, numerical formula substitution, signed geometric mean identity, explanatory interpretation and error states.

## File layout

- `index.html` — mathematical explanations, proofs and lab UI.
- `style.css` — Lesson 07 visual foundation with Lesson 08 additions.
- `stats.js` — DOM-independent data parsing and numerically stable covariance/regression calculations; also usable in Node.js.
- `app.js` — browser user interface and SVG graphics.
- `test.js` — Node.js mathematical regression and parser tests.

## Deployment

Copy the complete folder to `/homeworks/lesson-08/` in your GitHub Pages repository. Replace the root `index.html` and `assets/site.js` with the updated files from the same package to add Lesson 08 to homepage navigation, filtering and search. Paths are relative, so deployment works at both domain root and repository subdirectory. No JavaScript libraries or server are required.

Test pure computations with `node homeworks/lesson-08/test.js`.
