/* Statistics.Lab homepage. One card per teaching lesson, not per exercise. */
const HOMEWORKS = [
  {
    id: '01', topic: 'lesson1', eyebrow: 'LESSON 01 / FOUNDATIONS',
    title: 'Elliptic Curves & Ethereum Wallets', summary: 'Two exercises. One complete lesson.',
    description: 'Part 1 explores point addition, double-and-add and statistics over F₁₇. Part 2 builds a wallet address from public BIP-39/BIP-32/44 test vectors and inspects Keccak and EIP-55.',
    tags: ['ECC','Scalar multiplication','Ethereum wallet','BIP-39','Keccak-256'],
    url: 'homeworks/lesson-01/', short: 'kG', mode: 'curve', chapters: '02', accent: 'violet', artRef: 'ECC + WALLET'
  },
  {
    id: '02', topic: 'lesson2', eyebrow: 'LESSON 02 / CRYPTANALYSIS',
    title: 'Encryption & Statistical Cryptanalysis', summary: 'Caesar, secp256k1 and the limits of secrecy.',
    description: 'Encrypt and decrypt the same message, recover Caesar keys from letter statistics, run reproducible length experiments and attack deliberately small ECC private keys.',
    tags: ['Caesar cipher','secp256k1','Chi-square','Monte Carlo','Key recovery'],
    url: 'homeworks/lesson-02/', short: 'χ²', mode: 'wallet', chapters: '07', accent: 'mint', artRef: 'CAESAR + ECC'
  },
  {
    id: '03', topic: 'lesson3', eyebrow: 'LESSON 03 / STOCHASTIC PROCESSES',
    title: 'Penetration Scores, Random Walks & Limit Theorems', summary: 'Many attackers. Many systems. Three normalizations.',
    description: 'Simulate IID Bernoulli or Rademacher attacks; visualize random-walk trajectories, score distributions, variance scaling, convergence in probability and the standard-normal limit.',
    tags: ['Bernoulli','Rademacher','LLN','Central Limit Theorem','Monte Carlo'],
    url: 'homeworks/lesson-03/', short: 'ΣX', mode: 'stochastic', chapters: '08', accent: 'violet', artRef: 'LLN + CLT'
  },
  {
    id: '04', topic: 'lesson4', eyebrow: 'LESSON 04 / INFERENTIAL STATISTICS',
    title: 'Welford Recurrence & Sampling Statistics', summary: 'One-pass variance. Thousands of independent estimators.',
    description: 'Derive Knuth and Welford recurrence formulas, trace online updates, then simulate sampling means and unbiased variances from penetration scores between 0 and 10.',
    tags: ['Welford','Knuth','Sample variance','Unbiasedness','Inference','Monte Carlo'],
    url: 'homeworks/lesson-04/', short: 'μ̂ σ²', mode: 'estimation', chapters: '02', accent: 'violet', artRef: 'MEAN + VARIANCE'
  },
  {
    id: '05', topic: 'lesson5', eyebrow: 'LESSON 05 / NUMERICAL ANALYSIS',
    title: 'Riemann & Lebesgue Integration · Normal CDF', summary: 'Two exercises. Nine functions. Four Gaussian algorithms.',
    description: 'Compare domain midpoint sums with exact preimage-measure level sets, investigate Dirichlet and Thomae, and benchmark numerical quadrature, power series and erf approximations for the Gaussian CDF.',
    tags: ['Riemann', 'Lebesgue', 'Dirichlet', 'Thomae', 'Normal CDF', 'erf', 'Liouville'],
    url: 'homeworks/lesson-05/', short: '∫ Φ', mode: 'estimation', chapters: '02', accent: 'mint', artRef: 'INTEGRATION + CDF'
  },
  {
    id: '06', topic: 'lesson6', eyebrow: 'LESSON 06 / STATISTICAL INDEPENDENCE',
    title: 'Statistical Independence & Chi-Square Analysis', summary: 'Contingency tables, conditional frequencies & statistical evidence.',
    description: 'Analyze any categorical bivariate dataset (X, F). Compute marginal and conditional frequencies, expected counts, Pearson’s chi-square test, p-values and Cramér’s V; distinguish association from causation.',
    tags: ['Independence', 'Contingency table', 'Conditional probability', 'Chi-square', 'p-value', 'Cramér’s V'],
    url: 'homeworks/lesson-06/', short: 'X ⟂ F', mode: 'estimation', chapters: '01', accent: 'violet', artRef: 'INDEPENDENCE + χ²'
  },
  {
    id: '07', topic: 'lesson7', eyebrow: 'LESSON 07 / LIMIT THEOREMS & BAYES',
    title: 'Modes of Convergence & Bayesian Inference', summary: 'Two homeworks. LLN, CLT, square-root-n scaling and Bayes.',
    description: 'Compare probability, almost sure, L² and distributional convergence; simulate sample means and the CLT. Then update priors using likelihoods, an intrusion detector and Beta–Binomial inference.',
    tags: ['Convergence', 'LLN', 'CLT', 'Square-root-n', 'Bayes theorem', 'Prior', 'Likelihood', 'Posterior'],
    url: 'homeworks/lesson-07/', short: '√n · P', mode: 'estimation', chapters: '02', accent: 'mint', artRef: 'CONVERGENCE + BAYES'
  },
  {
    id: '08', topic: 'lesson8', eyebrow: 'LESSON 08 / CORRELATION & REGRESSION',
    title: 'Correlation, Regression & Statistical Independence', summary: 'Two OLS lines, signed geometric mean of slopes and an independence proof.',
    description: 'Explore covariance and Pearson r, derive both least-squares regression lines, verify r² = b(Y|X)·b(X|Y), and prove independence implies uncorrelation. Experiment on editable bivariate datasets.',
    tags: ['Correlation','Pearson r','Regression','Least squares','Covariance','Independence','Geometric mean'],
    url: 'homeworks/lesson-08/', short: 'r · ŷ', mode: 'estimation', chapters: '01', accent: 'violet', artRef: 'CORRELATION + OLS'
  },
  {
    id: '09', topic: 'lesson9', eyebrow: 'LESSON 09 / POISSON & NONLINEAR REGRESSION',
    title: 'Poisson Processes & Quadratic Regression', summary: 'Two exercises. Arrival-time laws and the geometry of R².',
    description: 'Simulate Poisson arrivals, compare exponential and Erlang distributions with theory, and fit both quadratic regression directions. Investigate when R² equals Pearson r² on editable datasets.',
    tags: ['Poisson','Exponential','Erlang','Gamma','Arrival times','Quadratic regression','Pearson r','R²','Least squares'],
    url: 'homeworks/lesson-09/', short: 'λ · x²', mode: 'estimation', chapters: '02', accent: 'mint', artRef: 'POISSON + PARABOLA'
  }
];

(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const grid = $('homework-grid');
  if (!grid) return;
  let filter = 'all';
  const published = HOMEWORKS.length;
  $('published-count').textContent = String(published).padStart(2, '0');
  $('index-count').textContent = String(published).padStart(2, '0');
  $('filter-count').textContent = String(published).padStart(2, '0');

  function renderCards() {
    const query = $('homework-search').value.trim().toLowerCase();
    const records = HOMEWORKS.filter(h =>
      (filter === 'all' || h.topic === filter) &&
      [h.id,h.title,h.summary,h.description,h.eyebrow,...h.tags].join(' ').toLowerCase().includes(query));
    const fragment = document.createDocumentFragment();
    for (const h of records) {
      const article = document.createElement('article');
      article.className = `assignment assignment-${h.accent}`;
      article.innerHTML = `<div class="assignment-top"><span><span class="assignment-indicator"></span> LESSON / ${h.id}</span><span class="assignment-status">● COMPLETED</span></div>
      <div class="assignment-art ${h.mode}" aria-hidden="true"><div class="orbital orbital-a"></div><div class="orbital orbital-b"></div><span class="art-glyph">${h.short}</span><span class="art-caption">${h.eyebrow}</span><span class="art-ref">${h.artRef}</span></div>
      <div class="assignment-body"><p class="assignment-eyebrow">${h.eyebrow}</p><h3>${h.title}</h3><p class="assignment-summary">${h.summary}</p><p class="assignment-description">${h.description}</p><div class="tags">${h.tags.map(t => `<span>${t}</span>`).join('')}</div></div>
      <div class="assignment-bottom"><span><strong>${h.chapters}</strong> CORE LABS / MODULES</span><a href="${h.url}" aria-label="Open Homework ${h.id}: ${h.title}">OPEN LESSON <b>↗</b></a></div>`;
      fragment.append(article);
    }
    grid.replaceChildren(fragment);
    $('no-results').hidden = records.length > 0;
  }

  $('homework-search').addEventListener('input', renderCards);
  document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
    filter = button.dataset.filter;
    document.querySelectorAll('[data-filter]').forEach(b => {
      const active = b === button;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    renderCards();
  }));
  document.addEventListener('keydown', e => {
    if (e.key === '/' && !['INPUT','TEXTAREA'].includes(document.activeElement?.tagName)) {
      e.preventDefault(); $('homework-search').focus();
    }
  });
  renderCards();

  // Original independent, educational toy-ECC preview.
  const p = 17, base = { x: 1, y: 5 };
  const mod = n => ((n % p) + p) % p;
  function inverse(n) { for (let i = 1; i < p; i++) if (mod(n * i) === 1) return i; throw Error('No inverse'); }
  function add(a,b) {
    if (!a) return b;
    if (!b) return a;
    if (a.x === b.x && mod(a.y + b.y) === 0) return null;
    const doubled = a.x === b.x && a.y === b.y;
    const slope = mod((doubled ? 3 * a.x * a.x : b.y - a.y) * inverse(doubled ? 2 * a.y : b.x - a.x));
    const x = mod(slope * slope - a.x - b.x);
    return { x, y: mod(slope * (a.x - x) - a.y) };
  }
  function multiply(k) { let r = null, b = base; while (k) { if (k % 2) r = add(r,b); b = add(b,b); k = Math.floor(k/2); } return r; }
  const valid = [];
  for (let x = 0; x < p; x++) for (let y = 0; y < p; y++) if (mod(y*y) === mod(x*x*x+7)) valid.push({x,y});
  const svg = $('mini-curve'), NS = 'http://www.w3.org/2000/svg';
  const s = (tag,attrs={},label) => {
    const n = document.createElementNS(NS,tag);
    for (const [k,v] of Object.entries(attrs)) n.setAttribute(k,String(v));
    if (label !== undefined) n.textContent = label;
    return n;
  };
  const ptX = x => 44+x*27.9, ptY = y => 256-y*13.8;
  function renderPreview() {
    const k = Number($('demo-k').value), q = multiply(k);
    $('demo-k-text').textContent = `k = ${k}`;
    $('mini-private').textContent = String(k).padStart(2,'0');
    $('mini-public').textContent = q ? `(${q.x}, ${q.y})` : '𝒪';
    $('mini-note').textContent = `${k}G = ${q ? `(${q.x}, ${q.y})` : '𝒪'} · ${q ? 'valid point' : 'identity element (point at infinity)'}`;
    $('demo-k').style.setProperty('--slider-progress', `${((k-1)/16)*100}%`);
    const frag = document.createDocumentFragment();
    for (let v = 0; v <= 16; v += 2) {
      frag.append(s('line',{x1:ptX(v),x2:ptX(v),y1:34,y2:256,class:'mini-gridline'}));
      frag.append(s('line',{x1:44,x2:490,y1:ptY(v),y2:ptY(v),class:'mini-gridline'}));
      if (v%4===0) {
        frag.append(s('text',{x:ptX(v),y:277,class:'mini-axis','text-anchor':'middle'},String(v)));
        frag.append(s('text',{x:32,y:ptY(v)+4,class:'mini-axis','text-anchor':'end'},String(v)));
      }
    }
    for (const v of valid) frag.append(s('circle',{cx:ptX(v.x),cy:ptY(v.y),r:4.1,class:'mini-point'}));
    let last = null;
    for (let i=1;i<=k;i++) {
      const point = multiply(i);
      if (last && point) frag.append(s('line',{x1:ptX(last.x),y1:ptY(last.y),x2:ptX(point.x),y2:ptY(point.y),class:'mini-route'}));
      if (point) last = point; else last = null;
    }
    frag.append(s('circle',{cx:ptX(base.x),cy:ptY(base.y),r:12,class:'mini-base-halo'}));
    frag.append(s('circle',{cx:ptX(base.x),cy:ptY(base.y),r:6,class:'mini-base'}));
    frag.append(s('text',{x:ptX(base.x)+12,y:ptY(base.y)-9,class:'mini-label'},'G'));
    if (q) {
      frag.append(s('circle',{cx:ptX(q.x),cy:ptY(q.y),r:17,class:'mini-target-halo'}));
      frag.append(s('circle',{cx:ptX(q.x),cy:ptY(q.y),r:7,class:'mini-target'}));
      frag.append(s('text',{x:ptX(q.x)+13,y:ptY(q.y)-13,class:'mini-target-label'},'Q = kG'));
    }
    svg.replaceChildren(frag);
  }
  $('demo-k').addEventListener('input',renderPreview);
  renderPreview();
})();
