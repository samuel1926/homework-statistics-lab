(() => {
  'use strict';
  const S=Lesson09,$=id=>document.getElementById(id),ns='http://www.w3.org/2000/svg';
  const cyan='#69e6db', violet='#b6a0ff', muted='#9fb5cf';
  const fmt=(v,n=4)=>v==null||!Number.isFinite(v)?'Undefined':Math.abs(v)<1e-12?'0':Math.abs(v)>=1e6||Math.abs(v)<10**(-n)?v.toExponential(3):Number(v.toFixed(n)).toString();
  const put=(id,v)=>{$(id).textContent=v;};
  function el(name,attrs={},text){const e=document.createElementNS(ns,name);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(text!=null)e.textContent=text;return e;}
  function path(svg,coords,color,width=2.7,dash=''){if(!coords.length)return;svg.append(el('path',{d:coords.map(([x,y],i)=>`${i?'L':'M'}${x.toFixed(2)},${y.toFixed(2)}`).join(' '),fill:'none',stroke:color,'stroke-width':width,'stroke-linecap':'round','stroke-linejoin':'round','stroke-dasharray':dash}));}
  function axes(svg,xmin,xmax,ymin,ymax,xlabel,ylabel,height=340){
    const L=68,R=655,T=24,B=height-50,X=v=>L+(v-xmin)/(xmax-xmin)*(R-L),Y=v=>B-(v-ymin)/(ymax-ymin)*(B-T);
    svg.replaceChildren(el('rect',{x:L,y:T,width:R-L,height:B-T,rx:7,fill:'#0a1626'}));
    for(let i=0;i<=5;i++){const x=xmin+(xmax-xmin)*i/5,y=ymin+(ymax-ymin)*i/5;
      svg.append(el('line',{x1:X(x),x2:X(x),y1:T,y2:B,stroke:'#2a3c53'}),el('line',{x1:L,x2:R,y1:Y(y),y2:Y(y),stroke:'#2a3c53'}),el('text',{x:X(x),y:B+19,fill:muted,'font-size':12,'text-anchor':'middle'},fmt(x,2)),el('text',{x:L-9,y:Y(y)+4,fill:muted,'font-size':12,'text-anchor':'end'},fmt(y,2)));}
    svg.append(el('text',{x:(L+R)/2,y:height-9,fill:muted,'font-size':12,'text-anchor':'middle'},xlabel),el('text',{x:L,y:14,fill:muted,'font-size':12},ylabel));return {X,Y,L,R,T,B};
  }
  function rows(id,data){const fragment=document.createDocumentFragment();for(const values of data){const tr=document.createElement('tr');for(const v of values){const td=document.createElement('td');td.textContent=v;tr.append(td);}fragment.append(tr);}$(id).replaceChildren(fragment);}
  let sim=null,fit=null;
  function number(id){const e=$(id);if(!e.value.trim()||!e.checkValidity())throw Error(`Check ${e.parentElement.textContent.trim().split('\n')[0]} (allowed range ${e.min}–${e.max}).`);return Number(e.value);}
  function cdfDistance(sorted,cdf){let d=0;for(let i=0;i<sorted.length;i++){const f=cdf(sorted[i]);d=Math.max(d,Math.abs((i+1)/sorted.length-f),Math.abs(i/sorted.length-f));}return d;}
  function distribution(id,sorted,k,lambda,view){
    const svg=$(id),n=sorted.length,cdf=t=>S.gammaCDF(t,k,lambda);let max=Math.max(sorted[n-1],(k+4*Math.sqrt(k))/lambda),bins=32;
    if(view==='density'){
      const h=max/bins,counts=Array(bins).fill(0);for(const v of sorted)counts[Math.min(bins-1,Math.floor(v/h))]++;
      const emp=counts.map(c=>c/(n*h)),theo=counts.map((_,i)=>(cdf((i+1)*h)-cdf(i*h))/h),peak=Math.max(...emp,...theo)*1.12;
      const {X,Y}=axes(svg,0,max,0,peak,'Time','Probability density');
      emp.forEach((v,i)=>{const r=el('rect',{x:X(i*h)+1,y:Y(v),width:Math.max(1,X(h)-X(0)-2),height:Y(0)-Y(v),fill:cyan,'fill-opacity':.55,stroke:cyan,'stroke-opacity':.65});r.append(el('title',{},`[${fmt(i*h)}, ${fmt((i+1)*h)}]: ${counts[i]} observations`));svg.append(r);});
      path(svg,theo.map((v,i)=>[X((i+.5)*h),Y(v)]),violet,3);theo.forEach((v,i)=>svg.append(el('circle',{cx:X((i+.5)*h),cy:Y(v),r:2,fill:violet})));
    }else{
      const {X,Y}=axes(svg,0,max,0,1,'Time','Cumulative probability');
      const empirical=[[X(0),Y(0)]]; // Exact empirical steps for smaller samples; quantile thinning for display only.
      const skip=Math.max(1,Math.ceil(n/1800));let previous=0;
      for(let i=0;i<n;i+=skip){const end=Math.min(n,i+skip);const v=sorted[end-1];empirical.push([X(v),Y(previous)],[X(v),Y(end/n)]);previous=end/n;}
      empirical.push([X(max),Y(1)]);path(svg,empirical,cyan,2.1);path(svg,Array.from({length:301},(_,i)=>[X(max*i/300),Y(cdf(max*i/300))]),violet,3);
    }
  }
  function drawPath(pathTimes){const svg=$('path-chart'),end=pathTimes.at(-1),max=end*1.08||1,k=pathTimes.length,{X,Y}=axes(svg,0,max,0,k,'Time','N(t)',230);let points=[[X(0),Y(0)]];pathTimes.forEach((v,i)=>points.push([X(v),Y(i)],[X(v),Y(i+1)]));path(svg,points,cyan,3);pathTimes.forEach((v,i)=>{const p=el('circle',{cx:X(v),cy:Y(i+1),r:3.8,fill:violet});p.append(el('title',{},`T${i+1} = ${fmt(v)}`));svg.append(p);});}
  function renderSim(){if(!sim)return;const {lambda,k,m,seed,waitSorted,arrivalSorted,result}=sim;const view=$('dist-view').value;distribution('wait-chart',waitSorted,1,lambda,view);distribution('arrival-chart',arrivalSorted,k,lambda,view);drawPath(result.path);put('wait-label',`n = ${waitSorted.length.toLocaleString()} pooled gaps · Exp(${lambda})`);put('arrival-label',`n = ${m.toLocaleString()} paths · Gamma(${k}, rate ${lambda})`);put('path-label',`First path · T${k} = ${fmt(result.path.at(-1))} · stopped after event ${k}`);
    const w=S.moments(waitSorted),a=S.moments(arrivalSorted),wd=cdfDistance(waitSorted,t=>S.gammaCDF(t,1,lambda)),ad=cdfDistance(arrivalSorted,t=>S.gammaCDF(t,k,lambda));
    rows('moments',[['W',fmt(w.mean),fmt(1/lambda),fmt(w.variance),fmt(1/lambda**2),fmt(wd)], [`T${k}`,fmt(a.mean),fmt(k/lambda),fmt(a.variance),fmt(k/lambda**2),fmt(ad)]]);
    put('poisson-summary',`With λ = ${lambda}, k = ${k}, m = ${m.toLocaleString()} and seed ${seed}, the observed mean gap is ${fmt(w.mean)} (theory ${fmt(1/lambda)}); the mean kth arrival is ${fmt(a.mean)} (theory ${fmt(k/lambda)}). ${k===1?'At k=1 both samples are identical.':'Arrival times accumulate gaps, so their mean and variance grow with k.'} Finite samples fluctuate; changing the seed changes the sample, and increasing m generally improves the approximation. ${view==='cdf'?'Large empirical CDFs are thinned for display; distances use every observation.':''}`);
  }
  function runSim(){try{const lambda=number('rate'),k=number('order'),m=number('paths'),seed=number('seed');const result=S.simulate(lambda,k,m,seed);sim={lambda,k,m,seed,result,waitSorted:result.waits.slice().sort((a,b)=>a-b),arrivalSorted:result.arrivals.slice().sort((a,b)=>a-b)};$('poisson-error').hidden=true;renderSim();}catch(e){put('poisson-error',e.message+' Previous valid results remain displayed.');$('poisson-error').hidden=false;}}
  const presets={symmetric:'-3,9\n-2,4\n-1,1\n0,0\n1,1\n2,4\n3,9',curved:'-4,17\n-3,8\n-2,6\n-1,0\n0,1\n1,2\n2,3\n3,10\n4,15',linear:'-3,-5\n-2,-3\n-1,-1\n0,1\n1,3\n2,5\n3,7',mixed:'0,2\n1,3\n2,5\n3,8\n4,9\n5,15\n6,17\n7,26'};
  function chartFit(){if(!fit)return;const {s,reverse}=fit,svg=$('reg-chart'),[pred,resp]=reverse?['Y','X']:['X','Y'];const min=Math.min(...s.x),max=Math.max(...s.x),dx=(max-min)*.07,x0=min-dx,x1=max+dx,xx=Array.from({length:241},(_,i)=>x0+(x1-x0)*i/240),ys=s.y.concat(xx.map(s.quad),xx.map(s.lin));let ymin=Math.min(...ys),ymax=Math.max(...ys),pad=(ymax-ymin)*.12||1;const {X,Y}=axes(svg,x0,x1,ymin-pad,ymax+pad,`Predictor ${pred}`,`Response ${resp}`,400);
    if($('residuals').checked)s.x.forEach((v,i)=>svg.append(el('line',{x1:X(v),x2:X(v),y1:Y(s.y[i]),y2:Y(s.yhat[i]),stroke:'#d6c48c','stroke-opacity':.5,'stroke-dasharray':'4 4'})));
    path(svg,xx.map(x=>[X(x),Y(s.lin(x))]),cyan,2.5,'7 5');path(svg,xx.map(x=>[X(x),Y(s.quad(x))]),violet,3.2);
    s.x.forEach((v,i)=>{const p=el('circle',{cx:X(v),cy:Y(s.y[i]),r:5,fill:'#e5f9fa',stroke:cyan,'stroke-width':1.4});p.append(el('title',{},`${pred}=${fmt(v)}, ${resp}=${fmt(s.y[i])}`));svg.append(p);});
  }
  function eq(a,b,c,reverse){const v=reverse?'y':'x',out=reverse?'x̂':'ŷ';return `${out} = ${fmt(a,6)} ${b<0?'−':'+'} ${fmt(Math.abs(b),6)}${v}${c===undefined?'':` ${c<0?'−':'+'} ${fmt(Math.abs(c),6)}${v}²`}`;}
  function renderFit(){const {s,reverse}=fit;put('reg-count',`n = ${s.n} · ${reverse?'X from Y':'Y from X'}`);put('metric-r',fmt(s.r,6));put('metric-linear',fmt(s.r21,6));put('metric-quad',fmt(s.r22,6));put('metric-gain',fmt(s.gain,6));put('line-eq',eq(s.lineA,s.lineB,undefined,reverse));put('quad-eq',eq(s.a,s.b,s.c,reverse));put('line-sse',`SSE = ${fmt(s.sse1,6)}`);put('quad-sse',`SSE = ${fmt(s.sse2,6)}`);
    const adj1=s.n>2&&s.r21!==null?1-(1-s.r21)*(s.n-1)/(s.n-2):null;
    rows('fit-table',[['Linear',fmt(s.sst),fmt(s.sse1),fmt(s.sst-s.sse1),fmt(s.r21),fmt(adj1)],['Quadratic',fmt(s.sst),fmt(s.sse2),fmt(s.sst-s.sse2),fmt(s.r22),fmt(s.adj)]]);
    const defined=s.r!==null,ok=defined&&Math.abs(s.r22-s.r*s.r-s.gain)<1e-9&&Math.abs(s.r21-s.r*s.r)<1e-9;
    put('identity-eq',defined?`${fmt(s.r*s.r,6)} + ${fmt(s.gain,6)} = ${fmt(s.r22,6)}`:'Undefined · constant response');put('fitted-corr',s.fittedR===null?'Undefined · constant fit or response':`Corr(response, fit)² = ${fmt(s.fittedR**2,6)}`);put('identity-status',!defined?'NOT DEFINED':ok?'✓ IDENTITY VERIFIED':'CHECK NUMERICAL PRECISION');$('identity-status').classList.toggle('fail',defined&&!ok);
    put('reg-summary',!defined?'The response is constant: SST = 0, so conventional R² and Pearson correlation are undefined. The fitted curve is constant.':`The linear model explains ${fmt(s.r21*100,3)}% of response variation; the quadratic model explains ${fmt(s.r22*100,3)}%. ${s.gain<1e-10?'The quadratic feature contributes no detectable extra variation (equality within numerical tolerance).':`Curvature adds ${fmt(s.gain*100,3)} percentage points of explained variation, so quadratic R² exceeds Pearson r².`} ${s.n===3?'Three distinct predictors allow a quadratic to interpolate all three observations; adjusted R² is undefined.':'Training fit does not measure out-of-sample prediction quality.'}`);
    rows('residual-table',s.x.map((x,i)=>[i+1,fmt(x),fmt(s.y[i]),fmt(s.ylin[i]),fmt(s.yhat[i]),fmt(s.y[i]-s.yhat[i])]));chartFit();
  }
  function runFit(){try{const pairs=S.parsePairs($('dataset').value),reverse=$('direction').value==='reverse';fit={s:S.regression(pairs,reverse),reverse};$('reg-error').hidden=true;renderFit();}catch(e){put('reg-error',e.message+' Previous valid results remain displayed.');$('reg-error').hidden=false;}}
  function download(name,csv){const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  $('simulate').addEventListener('click',runSim);$('new-seed').addEventListener('click',()=>{$('seed').value=(Number($('seed').value)+1)>>>0;runSim();});$('dist-view').addEventListener('change',renderSim);
  $('download-poisson').addEventListener('click',()=>{if(!sim)return;const {result,k,lambda,seed,m}=sim;let lines=['path,event,interarrival,arrival,rate,seed'];for(let i=0;i<m;i++){let t=0;for(let j=0;j<k;j++){const w=result.waits[i*k+j];t+=w;lines.push(`${i+1},${j+1},${w},${t},${lambda},${seed}`);}}download('lesson09-poisson.csv',lines.join('\n'));});
  $('preset').addEventListener('change',()=>{if($('preset').value!=='custom'){$('dataset').value=presets[$('preset').value];runFit();}else $('dataset').focus();});$('dataset').addEventListener('input',()=>{$('preset').value='custom';});$('fit').addEventListener('click',runFit);$('direction').addEventListener('change',runFit);$('residuals').addEventListener('change',chartFit);
  $('download-regression').addEventListener('click',()=>{if(!fit)return;const {s,reverse}=fit;download('lesson09-regression.csv',[[reverse?'Y':'X',reverse?'X':'Y','linear_prediction','quadratic_prediction','quadratic_residual'].join(','),...s.x.map((x,i)=>[x,s.y[i],s.ylin[i],s.yhat[i],s.y[i]-s.yhat[i]].join(','))].join('\n'));});
  $('dataset').value=presets.symmetric;runSim();runFit();
})();
