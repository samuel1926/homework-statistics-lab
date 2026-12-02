/* Lesson 08 · Interactive scatterplot and both ordinary least-squares regressions. */
(() => {
  'use strict';
  const {parsePairs, regression} = window.RegressionMath;
  const $ = id => document.getElementById(id);
  const ns = 'http://www.w3.org/2000/svg';
  const presets = {
    positive: 'Study hours,Exam score\n1,2\n2,4\n3,5\n4,4\n5,5\n6,7',
    negative: 'Price,Demand\n1,13\n2,12\n3,10\n4,9\n5,10\n6,7\n7,6\n8,5',
    nonlinear: 'X,Y\n-2,4\n-1,1\n0,0\n1,1\n2,4',
    perfect: 'X,Y\n1,10\n2,8\n3,6\n4,4\n5,2'
  };
  let current = null;

  function fmt(n, digits = 4) {
    if (!Number.isFinite(n)) return 'undefined';
    if (Math.abs(n) < 1e-11) n = 0;
    if (n !== 0 && (Math.abs(n) >= 1e8 || Math.abs(n) < 0.00005)) return n.toExponential(3);
    return Number(n.toFixed(digits)).toLocaleString('en-US', {maximumFractionDigits: digits});
  }
  function equation(target, variable, intercept, slope, predictor) {
    const sign = slope < 0 ? '−' : '+';
    $(target).textContent = `${variable} = ${fmt(intercept)} ${sign} ${fmt(Math.abs(slope))}·${predictor}`;
  }
  function svgEl(tag, attrs, value) {
    const el = document.createElementNS(ns, tag);
    for (const [k,v] of Object.entries(attrs || {})) el.setAttribute(k, String(v));
    if (value !== undefined) el.textContent = String(value);
    return el;
  }
  function clipSegment(x1,y1,x2,y2,box) {
    let lo = 0, hi = 1;
    const dx = x2-x1, dy = y2-y1;
    const p = [-dx,dx,-dy,dy], q = [x1-box.xmin,box.xmax-x1,y1-box.ymin,box.ymax-y1];
    for (let i = 0; i < 4; i++) {
      if (Math.abs(p[i]) < 1e-15) { if (q[i] < 0) return null; continue; }
      const t = q[i] / p[i];
      if (p[i] < 0) lo = Math.max(lo,t); else hi = Math.min(hi,t);
      if (lo > hi) return null;
    }
    return [[x1+lo*dx,y1+lo*dy],[x1+hi*dx,y1+hi*dy]];
  }
  function renderChart(s, showResiduals) {
    const svg = $('regression-chart'), W=680,H=400,L=69,R=657,T=25,B=342;
    const xs=s.details.map(d=>d.x), ys=s.details.map(d=>d.y);
    const loX=Math.min(...xs), hiX=Math.max(...xs), loY=Math.min(...ys), hiY=Math.max(...ys);
    const px=(hiX-loX)*0.14||1, py=(hiY-loY)*0.14||1;
    const box={xmin:loX-px,xmax:hiX+px,ymin:loY-py,ymax:hiY+py};
    const X=x=>L+(x-box.xmin)/(box.xmax-box.xmin)*(R-L);
    const Y=y=>B-(y-box.ymin)/(box.ymax-box.ymin)*(B-T);
    const fragment=document.createDocumentFragment();
    fragment.append(svgEl('title',{},'Scatter diagram and Y-on-X and X-on-Y regression lines'));
    fragment.append(svgEl('desc',{},`${s.n} pairs. Pearson r equals ${fmt(s.r)}. Cyan solid line predicts Y given X; violet dashed line predicts X given Y.`));
    fragment.append(svgEl('rect',{x:L,y:T,width:R-L,height:B-T,fill:'#0e1c2f',stroke:'#32455d','stroke-width':1,rx:4}));
    for (let i=0;i<=5;i++) {
      const x=box.xmin+(box.xmax-box.xmin)*i/5;
      const y=box.ymin+(box.ymax-box.ymin)*i/5;
      const sx=X(x), sy=Y(y);
      fragment.append(svgEl('line',{x1:sx,y1:T,x2:sx,y2:B,stroke:'#273a50','stroke-width':1}));
      fragment.append(svgEl('line',{x1:L,y1:sy,x2:R,y2:sy,stroke:'#273a50','stroke-width':1}));
      fragment.append(svgEl('text',{x:sx,y:B+22,fill:'#93a9c1','font-size':11,'text-anchor':'middle','font-family':'JetBrains Mono,monospace'},fmt(x,2)));
      fragment.append(svgEl('text',{x:L-9,y:sy+4,fill:'#93a9c1','font-size':11,'text-anchor':'end','font-family':'JetBrains Mono,monospace'},fmt(y,2)));
    }
    fragment.append(svgEl('text',{x:(L+R)/2,y:H-10,fill:'#aec1d7','font-size':12,'font-family':'JetBrains Mono,monospace','text-anchor':'middle'},'VARIABLE X'));
    fragment.append(svgEl('text',{x:18,y:T+5,fill:'#aec1d7','font-size':12,'font-family':'JetBrains Mono,monospace'},'Y'));

    if (showResiduals) for (const d of s.details) {
      const fitted=s.aYX+s.bYX*d.x;
      const seg=clipSegment(d.x,d.y,d.x,fitted,box);
      if (seg) fragment.append(svgEl('line',{x1:X(seg[0][0]),y1:Y(seg[0][1]),x2:X(seg[1][0]),y2:Y(seg[1][1]),stroke:'#6bcac9','stroke-width':1.7,'stroke-dasharray':'4 5',opacity:.65}));
    }
    const lines=[
      {p:[box.xmin,s.aYX+s.bYX*box.xmin,box.xmax,s.aYX+s.bYX*box.xmax],color:'#65e6d9',dash:null},
      {p:[s.aXY+s.bXY*box.ymin,box.ymin,s.aXY+s.bXY*box.ymax,box.ymax],color:'#b6a1ff',dash:'10 8'}
    ];
    for (const line of lines) {
      const seg=clipSegment(...line.p,box);
      if (!seg) continue;
      const attrs={x1:X(seg[0][0]),y1:Y(seg[0][1]),x2:X(seg[1][0]),y2:Y(seg[1][1]),stroke:line.color,'stroke-width':3.3,'stroke-linecap':'round'};
      if (line.dash) attrs['stroke-dasharray']=line.dash;
      fragment.append(svgEl('line',attrs));
    }
    for (let i=0;i<s.n;i++) {
      const d=s.details[i];
      const point=svgEl('circle',{cx:X(d.x),cy:Y(d.y),r:5.7,fill:'#e5f9fa',stroke:'#6ac9c8','stroke-width':2.1});
      point.append(svgEl('title',{},`#${i+1}: X = ${fmt(d.x)}, Y = ${fmt(d.y)}`));
      fragment.append(point);
    }
    fragment.append(svgEl('circle',{cx:X(s.meanX),cy:Y(s.meanY),r:10,fill:'none',stroke:'#e9ba7c','stroke-width':1.5,opacity:.8}));
    fragment.append(svgEl('circle',{cx:X(s.meanX),cy:Y(s.meanY),r:4.5,fill:'#ffc889',stroke:'#2d3248','stroke-width':1.3}));
    const text=svgEl('text',{x:Math.min(R-7,X(s.meanX)+11),y:Math.max(T+13,Y(s.meanY)-12),fill:'#f1ca94','font-size':11,'font-family':'JetBrains Mono,monospace','text-anchor':X(s.meanX)>R-100?'end':'start'},'(x̄, ȳ)');
    fragment.append(text);
    svg.replaceChildren(fragment);
    $('point-count').textContent=`n = ${s.n}`;
  }
  function renderRows(s) {
    const tbody=document.createDocumentFragment();
    s.details.forEach((d,i)=>{
      const row=document.createElement('tr');
      [String(i+1),fmt(d.x),fmt(d.y),fmt(d.cx),fmt(d.cy),fmt(d.xx),fmt(d.yy),fmt(d.xy)].forEach(value=>{
        const td=document.createElement('td');td.textContent=value;row.append(td);
      });
      tbody.append(row);
    });
    $('data-table').replaceChildren(tbody);
    const tr=document.createElement('tr');
    ['Σ / total','—','—','0','0',fmt(s.Sxx),fmt(s.Syy),fmt(s.Sxy)].forEach(value=>{
      const td=document.createElement('td');td.textContent=value;tr.append(td);
    });
    $('data-foot').replaceChildren(tr);
  }
  function describe(s) {
    const strength=Math.abs(s.r);
    const direction=s.r>1e-9?'positive':s.r< -1e-9?'negative':'zero';
    const scale=strength>.999999?'perfect':strength>=.7?'strong':strength>=.4?'moderate':strength>1e-9?'weak':'zero';
    $('r-label').textContent=scale==='zero'?'No linear trend detected':`${scale[0].toUpperCase()+scale.slice(1)} ${direction} linear association`;
    const summary=$('lab-interpretation');
    if (scale==='zero') {
      summary.textContent='Interpretation: r = 0, so there is no linear association in these data. Yet a curve can still show strong dependence. Try the nonlinear dataset: Y = X² is determined by X, although both fitted slopes are zero.';
    } else if (scale==='perfect') {
      summary.textContent=`Interpretation: this dataset has a perfect ${direction} linear relationship. Both fitted geometric lines coincide, because every observed point lies on one straight line. The signed geometric mean of the slopes still recovers r.`;
    } else {
      summary.textContent=`Interpretation: there is a ${scale} ${direction} linear association. For each +1 change in X, the fitted Y-on-X prediction changes by ${fmt(s.bYX)} units. About ${fmt(s.r2*100,2)}% of sample Y variation is explained by this simple linear fit (with intercept). This is association, not causation.`;
    }
  }
  function renderStats(s) {
    $('metric-r').textContent=fmt(s.r,5);
    $('metric-byx').textContent=fmt(s.bYX,5);
    $('metric-bxy').textContent=fmt(s.bXY,5);
    $('metric-r2').textContent=fmt(s.r2,5);
    $('mean-x').textContent=fmt(s.meanX);
    $('mean-y').textContent=fmt(s.meanY);
    $('sum-xx').textContent=fmt(s.Sxx);
    $('sum-yy').textContent=fmt(s.Syy);
    $('sum-xy').textContent=fmt(s.Sxy);
    equation('equation-y','ŷ',s.aYX,s.bYX,'x');
    equation('equation-x','x̂',s.aXY,s.bXY,'y');
    $('sse-y').textContent=fmt(s.sseY,5);
    $('sse-x').textContent=fmt(s.sseX,5);
    $('product-equation').textContent=`${fmt(s.bYX,6)} × ${fmt(s.bXY,6)} = ${fmt(s.product,6)} = r²`;
    $('signed-root').textContent=`sgn(${fmt(s.bYX)}) × √${fmt(s.product,6)} = ${fmt(s.signedMean,6)} = r`;
    const ok=Math.abs(s.r-s.signedMean)<1e-10 && Math.abs(s.r2-s.r*s.r)<1e-10;
    const status=$('check-status');status.textContent=ok?'✓ IDENTITY VERIFIED':'CHECK NUMERICAL PRECISION';status.classList.toggle('fail',!ok);
    const details=$('calculation-details');
    details.replaceChildren();
    const rows=[
      `Y on X:  b = Sxy / Sxx = ${fmt(s.Sxy,6)} / ${fmt(s.Sxx,6)} = ${fmt(s.bYX,6)};  a = ȳ − bx̄ = ${fmt(s.meanY,6)} − (${fmt(s.bYX,6)} × ${fmt(s.meanX,6)}) = ${fmt(s.aYX,6)}.`,
      `X on Y:  b = Sxy / Syy = ${fmt(s.Sxy,6)} / ${fmt(s.Syy,6)} = ${fmt(s.bXY,6)};  a = x̄ − bȳ = ${fmt(s.meanX,6)} − (${fmt(s.bXY,6)} × ${fmt(s.meanY,6)}) = ${fmt(s.aXY,6)}.`,
      `Pearson:  r = Sxy / √(Sxx·Syy) = ${fmt(s.Sxy,6)} / √(${fmt(s.Sxx,6)} × ${fmt(s.Syy,6)}) = ${fmt(s.r,6)}.  Note: R² = ${fmt(s.r2,6)} and r² = ${fmt(s.r*s.r,6)}.`
    ];
    for (const row of rows) {const span=document.createElement('span');span.className='formula-line';span.textContent=row;details.append(span);}
    describe(s);
    renderRows(s);
    renderChart(s,$('show-residuals').checked);
  }
  function calculate() {
    try {
      const pairs=parsePairs($('dataset').value);
      const result=regression(pairs);
      current=result;
      $('input-error').hidden=true;
      renderStats(result);
      return true;
    } catch (error) {
      $('input-error').textContent=error.message + ' The displayed results belong to the last valid dataset.';
      $('input-error').hidden=false;
      return false;
    }
  }
  function loadPreset(id) {
    if (!Object.hasOwn(presets,id)) return;
    $('preset').value=id;
    $('dataset').value=presets[id];
    calculate();
  }
  $('preset').addEventListener('change',()=>{
    const value=$('preset').value;
    if(value!=='custom') loadPreset(value);
    else {$('dataset').focus();}
  });
  $('dataset').addEventListener('input',()=>{
    if($('preset').value!=='custom') $('preset').value='custom';
  });
  $('dataset').addEventListener('keydown',event=>{
    if((event.ctrlKey||event.metaKey)&&event.key==='Enter') {event.preventDefault();calculate();}
  });
  $('calculate').addEventListener('click',calculate);
  $('reset').addEventListener('click',()=>loadPreset('positive'));
  $('show-residuals').addEventListener('change',()=>{if(current)renderChart(current,$('show-residuals').checked);});
  $('try-counterexample').addEventListener('click',()=>{
    loadPreset('nonlinear');
    $('interactive-lab').scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});
  });
  loadPreset('positive');
})();
