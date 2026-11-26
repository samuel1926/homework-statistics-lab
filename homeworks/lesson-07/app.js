/* Lesson 07 · Statistics.Lab. Fully client-side, independent of external libraries. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const NS = 'http://www.w3.org/2000/svg';
  const format = (v, d = 3) => Number.isFinite(v) ? v.toFixed(d) : '—';
  const percent = (v, d = 1) => `${format(100 * v, d)}%`;
  const int = v => Math.round(v).toLocaleString('en-US');
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

  function svgEl(tag, attrs = {}, text) {
    const el = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([key, val]) => el.setAttribute(key, String(val)));
    if (text !== undefined) el.textContent = String(text);
    return el;
  }
  function path(points) {
    return points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)},${y.toFixed(2)}`).join(' ');
  }
  function setText(id, value) { $(id).textContent = String(value); }
  function activatePreset(attribute, activeValue) {
    document.querySelectorAll(`[${attribute}]`).forEach(button => {
      const active = button.getAttribute(attribute) === activeValue;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }
  function markCustom(attribute) { activatePreset(attribute, '__no_preset__'); }

  // -- Homework 01: IID sample means and standardized CLT fluctuations --
  function mulberry32(initialSeed) {
    let state = initialSeed >>> 0;
    return function () {
      state += 0x6D2B79F5;
      let t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  let seed = 202607;
  function addScaffold(svg, {xmin, xmax, ymin, ymax, yTicks, xTicks, xLabel, yLabel}) {
    const L = 48, R = 493, T = 23, B = 240;
    const x = t => L + (t - xmin) / (xmax - xmin) * (R - L);
    const y = t => B - (t - ymin) / (ymax - ymin) * (B - T);
    const frag = document.createDocumentFragment();
    yTicks.forEach(v => {
      const yy = y(v);
      frag.append(svgEl('line', {x1:L, y1:yy, x2:R, y2:yy, class:'grid-line'}));
      frag.append(svgEl('text', {x: L-7, y:yy+3, class:'axis-text', 'text-anchor':'end'}, format(v, Math.abs(v) < 1 ? 2 : 1)));
    });
    xTicks.forEach(v => {
      const xx = x(v);
      frag.append(svgEl('line', {x1:xx, y1:T, x2:xx, y2:B, class:'grid-line', opacity:'.55'}));
      frag.append(svgEl('text', {x:xx, y:B+17, class:'axis-text', 'text-anchor':'middle'}, v));
    });
    frag.append(svgEl('line',{x1:L,y1:B,x2:R,y2:B,class:'axis'}));
    frag.append(svgEl('line',{x1:L,y1:T,x2:L,y2:B,class:'axis'}));
    frag.append(svgEl('text',{x:(L+R)/2,y:274,class:'axis-text','text-anchor':'middle'},xLabel));
    frag.append(svgEl('text',{x:L,y:14,class:'title-label'},yLabel));
    return {frag,x,y,L,R,T,B};
  }
  function renderTrajectories(trajectories, n, mu, distribution) {
    const el = $('trajectory-chart');
    const lims = distribution === 'bernoulli' ? [0,1] : [-1,1];
    const yTicks = distribution === 'bernoulli' ? [0,.25,.5,.75,1] : [-1,-.5,0,.5,1];
    const kMax = Math.max(2,n);
    const ticks = [...new Set([1,Math.max(2,Math.round(n/4)),Math.max(2,Math.round(n/2)),Math.max(2,Math.round(3*n/4)),n])];
    const p = addScaffold(el,{xmin:1,xmax:kMax,ymin:lims[0],ymax:lims[1],yTicks,xTicks:ticks,xLabel:'OBSERVATIONS k',yLabel:'SAMPLE MEAN'});
    p.frag.append(svgEl('line',{x1:p.L,y1:p.y(mu),x2:p.R,y2:p.y(mu),class:'mean-line'}));
    const colors = ['#62e3d4','#a9a2ff','#68c5e0','#91c8be','#dfc3ff','#81adfb','#8ff0cf','#e7b6cf','#5bb5cf','#baa2fa','#9aeee9','#a0bae0'];
    trajectories.forEach((trajectory,i) => {
      p.frag.append(svgEl('path',{d:path(trajectory.map((v,k)=>[p.x(k+1),p.y(v)])),class:'trajectory',stroke:colors[i]}));
      p.frag.append(svgEl('circle',{cx:p.x(n),cy:p.y(trajectory[n-1]),r:2.5,fill:colors[i]}));
    });
    p.frag.append(svgEl('text',{x:p.R-5,y:clamp(p.y(mu)-9,12,230),class:'title-label','text-anchor':'end'},`μ = ${format(mu,2)}`));
    el.replaceChildren(p.frag);
  }
  function normalPdf(z) { return Math.exp(-z*z/2) / Math.sqrt(2*Math.PI); }
  function renderHistogram(zValues) {
    const bins = 28, left=-4, right=4, binWidth=(right-left)/bins;
    const counts = Array.from({length:bins},()=>0);
    zValues.forEach(z => { if (z >= left && z < right) counts[Math.floor((z-left)/binWidth)]++; });
    const densities = counts.map(c => c / (zValues.length * binWidth));
    const peak = Math.max(.46, ...densities) * 1.15;
    const p = addScaffold($('histogram-chart'),{xmin:left,xmax:right,ymin:0,ymax:peak,yTicks:[0,peak/4,peak/2,peak*3/4],xTicks:[-4,-2,0,2,4],xLabel:'STANDARDIZED Z = √n (X̄ − μ)/σ',yLabel:'DENSITY'});
    densities.forEach((d,i)=> {
      const barLeft=p.x(left+i*binWidth);
      const barRight=p.x(left+(i+1)*binWidth);
      p.frag.append(svgEl('rect',{x:barLeft+.7,y:p.y(d),width:Math.max(0,barRight-barLeft-1.4),height:Math.max(0,p.B-p.y(d)),class:'hist-bar',rx:'1.2'}));
    });
    const normalPoints=[];
    for(let i=0;i<=200;i++) {
      const z=left+(right-left)*i/200;
      normalPoints.push([p.x(z),p.y(normalPdf(z))]);
    }
    p.frag.append(svgEl('path',{d:path(normalPoints),class:'normal-line'}));
    $('histogram-chart').replaceChildren(p.frag);
  }
  function runConvergence() {
    const n=Number($('n-range').value);
    const rep=Number($('rep-select').value);
    const pVal=Number($('p-range').value);
    const eps=Number($('epsilon-range').value);
    const dist=$('dist-select').value;
    const mu=dist==='bernoulli'?pVal:0;
    const variance=dist==='bernoulli'?pVal*(1-pVal):1;
    const sd=Math.sqrt(variance/n);
    $('p-control').hidden=dist!=='bernoulli';
    setText('n-value',n);
    setText('p-value',format(pVal,2));
    setText('epsilon-value',format(eps,2));
    setText('seed-label',seed);
    const rand=mulberry32(seed);
    const means=[], zs=[], trajectories=[];
    let tailCount=0;
    for(let j=0;j<rep;j++) {
      let sum=0;
      const values=j<12?[]:null;
      for(let k=1;k<=n;k++) {
        sum += dist==='bernoulli' ? (rand()<pVal?1:0) : (rand()<.5?1:-1);
        if(values) values.push(sum/k);
      }
      const mean=sum/n;
      means.push(mean);
      zs.push((mean-mu)/sd);
      if(Math.abs(mean-mu)>eps) tailCount++;
      if(values) trajectories.push(values);
    }
    const empiricalMean=means.reduce((a,b)=>a+b,0)/rep;
    const empiricalVariance=means.reduce((a,b)=>a+(b-empiricalMean)**2,0)/(rep-1);
    const mse=variance/n;
    const bound=Math.min(1,variance/(n*eps*eps));
    setText('metric-mu',format(mu,3));
    setText('metric-var',format(variance,4));
    setText('metric-se',format(sd,4));
    setText('metric-tail',percent(tailCount/rep,1));
    setText('metric-mse',format(mse,5));
    setText('metric-empvar',format(empiricalVariance,5));
    setText('metric-bound',percent(bound,1));
    renderTrajectories(trajectories,n,mu,dist);
    renderHistogram(zs);
    $('lln-conclusion').textContent = `At n = ${n}, the theoretical standard error is ${format(sd,4)}: sample means cluster around μ = ${format(mu,2)}. In ${int(rep)} independent replications, ${int(tailCount)} sample means (${percent(tailCount/rep)}) were farther than ε = ${format(eps,2)} from μ. Chebyshev guarantees an upper bound of ${percent(bound)} for this probability. The histogram shows the CLT approximation after √n standardization; it is not an exact normal law for finite n.`;
  }
  ['dist-select','n-range','rep-select','p-range','epsilon-range'].forEach(id => $(id).addEventListener('input',runConvergence));
  $('new-seed').addEventListener('click',()=> { seed=(seed+7919)>>>0;runConvergence(); });

  // -- Homework 02A: binary Bayes rule, positive/negative evidence --
  const bayesPresets={rare:[2,95,10],balanced:[50,85,15],accurate:[10,99,2]};
  function applyBayesPreset(name) {
    const [prior,sens,fpr]=bayesPresets[name];
    $('prior-range').value=prior;$('sensitivity-range').value=sens;$('fpr-range').value=fpr;
    activatePreset('data-bayes-preset',name);
    runBayes();
  }
  function odds(value) {return `${format(value,2)} : 1`;}
  function runBayes() {
    const p=Number($('prior-range').value)/100;
    const sens=Number($('sensitivity-range').value)/100;
    const fpr=Number($('fpr-range').value)/100;
    const t=p*sens, f=(1-p)*fpr, evidence=t+f;
    const posterior=t/evidence;
    const noAlert=p*(1-sens)+(1-p)*(1-fpr);
    const negPosterior=noAlert>0 ? p*(1-sens)/noAlert : NaN;
    setText('prior-value',percent(p,0));setText('sensitivity-value',percent(sens,0));setText('fpr-value',percent(fpr,0));
    setText('posterior-headline',percent(posterior,2));
    setText('prior-odds',odds(p/(1-p)));
    setText('lr-value',`× ${format(sens/fpr,2)}`);
    setText('posterior-odds',odds(posterior/(1-posterior)));
    setText('evidence-value',percent(evidence,2));
    setText('negative-value',Number.isFinite(negPosterior)?percent(negPosterior,2):'Undefined');
    setText('true100-value',format(posterior*100,1));
    $('cohort-true').style.width=`${100*posterior}%`;
    $('cohort-false').style.width=`${100*(1-posterior)}%`;
    setText('tp-count',int(t*10000));setText('fp-count',int(f*10000));
    $('cohort-bar').setAttribute('aria-label',`Among positive alerts, ${percent(posterior)} are true intrusions and ${percent(1-posterior)} are false positives.`);
    $('bayes-interpretation').textContent=`With a ${percent(p,0)} intrusion base rate, ${percent(sens,0)} sensitivity and ${percent(fpr,0)} false-positive rate, a positive alert implies a ${percent(posterior,2)} probability of an actual intrusion.`;
    $('bayes-insight').textContent=`Out of 10,000 sessions, expect about ${int(t*10000)} true positive alerts and ${int(f*10000)} false positive alerts. Therefore P(H | E) = ${format(t,4)} / (${format(t,4)} + ${format(f,4)}) = ${percent(posterior,2)}. This explicitly shows why the prior base rate matters even with a sensitive detector.`;
  }
  document.querySelectorAll('[data-bayes-preset]').forEach(button => button.addEventListener('click',()=>applyBayesPreset(button.dataset.bayesPreset)));
  ['prior-range','sensitivity-range','fpr-range'].forEach(id=>$(id).addEventListener('input',()=>{markCustom('data-bayes-preset');runBayes();}));

  // -- Homework 02B: conjugate Beta–Binomial Bayesian inference --
  const betaPresets={weak:[2,2,12,9],strong:[4,16,12,9],data:[2,2,90,68]};
  function applyBetaPreset(name) {
    const [a,b,n,x]=betaPresets[name];
    $('alpha-range').value=a;$('beta-range').value=b;$('trials-range').value=n;
    $('successes-range').max=n;$('successes-range').value=x;
    activatePreset('data-beta-preset',name);
    runBeta();
  }
  function logGammaInteger(k) {
    // Γ(k) = (k−1)! for the positive integers used by the sliders.
    let answer=0;
    for (let j=2;j<k;j++) answer+=Math.log(j);
    return answer;
  }
  function betaPdf(theta,a,b) {
    const x=clamp(theta,1e-12,1-1e-12);
    const logBeta=logGammaInteger(a)+logGammaInteger(b)-logGammaInteger(a+b);
    return Math.exp((a-1)*Math.log(x)+(b-1)*Math.log1p(-x)-logBeta);
  }
  function credibleInterval(a,b) {
    // Trapezoidal CDF integration and linear interpolation of 2.5/97.5% quantiles.
    const N=4000, width=1/N;
    let previous=betaPdf(0,a,b),cumulative=0;
    let qLow=null,qHigh=null;
    for(let i=1;i<=N;i++) {
      const density=betaPdf(i/N,a,b);
      const next=cumulative+(previous+density)*.5*width;
      if(qLow===null && next>=.025) qLow=(i-1+(0.025-cumulative)/(next-cumulative))/N;
      if(qHigh===null && next>=.975) qHigh=(i-1+(0.975-cumulative)/(next-cumulative))/N;
      cumulative=next;previous=density;
    }
    return [qLow??0,qHigh??1];
  }
  function renderBetaChart(a,b,pa,pb) {
    const pointsPrior=[],pointsPosterior=[];
    const D=280;
    let maxD=0;
    for(let i=0;i<=D;i++) {
      const t=i/D;
      const pr=betaPdf(t,a,b),po=betaPdf(t,pa,pb);
      maxD=Math.max(maxD,pr,po);
      pointsPrior.push([t,pr]);pointsPosterior.push([t,po]);
    }
    const yMax=Math.max(1.05,maxD*1.12);
    const p=addScaffold($('beta-chart'),{xmin:0,xmax:1,ymin:0,ymax:yMax,yTicks:[0,yMax/4,yMax/2,3*yMax/4],xTicks:[0,.25,.5,.75,1],xLabel:'UNKNOWN SUCCESS PROBABILITY θ',yLabel:'PROBABILITY DENSITY'});
    // Replace x tick label generated by the common chart scaffold with readable decimals.
    [...p.frag.childNodes].filter(el=>el.nodeType===1&&el.tagName==='text'&&el.getAttribute('y')==='257').forEach(el=>{el.textContent=format(Number(el.textContent),2);});
    p.frag.append(svgEl('path',{d:path(pointsPrior.map(([t,d])=>[p.x(t),p.y(d)])),fill:'none',stroke:'#66e4d7','stroke-width':'2.6'}));
    p.frag.append(svgEl('path',{d:path(pointsPosterior.map(([t,d])=>[p.x(t),p.y(d)])),fill:'none',stroke:'#c2aaff','stroke-width':'3'}));
    const postMean=pa/(pa+pb);
    p.frag.append(svgEl('line',{x1:p.x(postMean),x2:p.x(postMean),y1:p.T,y2:p.B,stroke:'#b9a2f5','stroke-dasharray':'5 6',opacity:'.6'}));
    $('beta-chart').replaceChildren(p.frag);
  }
  function runBeta() {
    const a=Number($('alpha-range').value),b=Number($('beta-range').value);
    const n=Number($('trials-range').value);
    $('successes-range').max=String(n);
    if(Number($('successes-range').value)>n) $('successes-range').value=String(n);
    const x=Number($('successes-range').value);
    const pa=a+x,pb=b+n-x;
    const priorMean=a/(a+b),sampleRate=x/n,posteriorMean=pa/(pa+pb);
    const [low,high]=credibleInterval(pa,pb);
    setText('alpha-value',a);setText('beta-value',b);setText('trials-value',n);setText('successes-value',x);
    setText('beta-name',`Beta(${pa}, ${pb})`);
    setText('prior-mean',percent(priorMean,1));setText('sample-rate',percent(sampleRate,1));
    setText('posterior-mean',percent(posteriorMean,1));
    setText('credible-interval',`${percent(low,1)} – ${percent(high,1)}`);
    $('beta-insight').textContent=`The prior Beta(${a}, ${b}) has mean ${percent(priorMean,1)} and prior strength α+β = ${a+b}. After ${x} successes in ${n} attempts, the likelihood updates it to Beta(${pa}, ${pb}), whose mean is ${percent(posteriorMean,1)}. A 95% equal-tailed credible interval is [${percent(low,1)}, ${percent(high,1)}]. When n grows, the likelihood typically outweighs a fixed prior, and the posterior concentrates near the observed success rate.`;
    renderBetaChart(a,b,pa,pb);
  }
  document.querySelectorAll('[data-beta-preset]').forEach(button => button.addEventListener('click',()=>applyBetaPreset(button.dataset.betaPreset)));
  ['alpha-range','beta-range','trials-range','successes-range'].forEach(id=>$(id).addEventListener('input',()=>{markCustom('data-beta-preset');runBeta();}));

  runConvergence();
  applyBayesPreset('rare');
  applyBetaPreset('weak');
})();
