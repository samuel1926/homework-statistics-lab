/* Lesson 09: dependency-free probability and least-squares engine. */
(function(root){
  'use strict';
  const sum = a => a.reduce((s,v)=>s+v,0);
  const dot = (a,b) => sum(a.map((v,i)=>v*b[i]));
  const mean = a => sum(a)/a.length;
  function rng(seed) {
    let state=seed>>>0;
    return ()=>{state=(state+0x6D2B79F5)>>>0;let t=state;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};
  }
  function gammaCDF(t,k,lambda) {
    if(t<=0) return 0;
    const z=lambda*t;
    if(!Number.isFinite(z)||z>745) return 1;
    // Erlang survival function (integer shape).
    let term=1, total=1;
    for(let j=1;j<k;j++){term*=z/j;total+=term;}
    return Math.max(0,Math.min(1,-Math.expm1(Math.log(total)-z)));
  }
  function simulate(lambda,k,m,seed) {
    if(!Number.isFinite(lambda)||lambda<=0||!Number.isInteger(k)||k<1||k>30||!Number.isInteger(m)||m<1||m>30000) throw Error('Invalid simulation parameters.');
    const random=rng(seed), waits=[], arrivals=[], path=[];
    for(let j=0;j<m;j++) {
      let t=0;
      for(let i=0;i<k;i++){
        const w=-Math.log1p(-random())/lambda;
        waits.push(w);t+=w;
        if(j===0)path.push(t);
      }
      arrivals.push(t);
    }
    return {waits,arrivals,path};
  }
  function moments(a){const mu=mean(a);return {mean:mu,variance:mean(a.map(v=>(v-mu)**2))};}
  function parsePairs(text){
    const lines=text.trim().split(/\r?\n/).filter(s=>s.trim());
    if(/^\s*x\s*[,;\s]\s*y\s*$/i.test(lines[0]||''))lines.shift();
    if(lines.length<3||lines.length>1000)throw Error('Enter between 3 and 1,000 pairs.');
    return lines.map((line,i)=>{const a=line.trim().split(/\s*[,;]\s*|\s+/);if(a.length!==2||a.some(v=>!v.trim()||!Number.isFinite(Number(v))||Math.abs(Number(v))>1e9))throw Error(`Invalid pair on data row ${i+1}. Use two finite numbers (absolute value ≤ 10⁹).`);return a.map(Number);});
  }
  function regression(pairs,reverse=false){
    const x=pairs.map(p=>p[reverse?1:0]),y=pairs.map(p=>p[reverse?0:1]);
    const n=x.length,mx=mean(x),my=mean(y),scale=Math.max(...x.map(v=>Math.abs(v-mx)));
    if(!scale||new Set(x).size<3)throw Error('Quadratic regression needs at least three distinct predictor values.');
    const u=x.map(v=>(v-mx)/scale), z=y.map(v=>v-my), uu=dot(u,u), sst=dot(z,z);
    const w=u.map(v=>v*v), mw=mean(w), wc=w.map(v=>v-mw), proj=dot(wc,u)/uu;
    const q=wc.map((v,i)=>v-proj*u[i]), qq=dot(q,q);
    if(qq<1e-24*Math.max(1,dot(wc,wc)))throw Error('Predictor values are too close to distinguish a quadratic term numerically.');
    const slope=dot(z,u)/uu, d=dot(z,q)/qq;
    const lin=t=>my+slope*((t-mx)/scale);
    const quad=t=>{const v=(t-mx)/scale;return my+slope*v+d*(v*v-mw-proj*v);};
    const c=d/(scale*scale), b=(slope-d*proj)/scale-2*c*mx, a=my-d*mw-(slope-d*proj)*mx/scale+c*mx*mx;
    const lineB=slope/scale,lineA=my-lineB*mx;
    const ylin=x.map(lin),yhat=x.map(quad),sse1=sum(y.map((v,i)=>(v-ylin[i])**2)),sse2=sum(y.map((v,i)=>(v-yhat[i])**2));
    const r=sst>0?Math.max(-1,Math.min(1,dot(z,u)/Math.sqrt(uu*sst))):null;
    const r21=sst>0?1-sse1/sst:null,r22=sst>0?1-sse2/sst:null;
    const gain=sst>0?dot(z,q)**2/(qq*sst):null;
    const fitSS=dot(yhat.map(v=>v-my),yhat.map(v=>v-my));
    const fittedR=sst>0&&fitSS>1e-24*sst?dot(z,yhat.map(v=>v-my))/Math.sqrt(sst*fitSS):null;
    const adj=n>3&&r22!==null?1-(1-r22)*(n-1)/(n-3):null;
    return {x,y,n,a,b,c,lineA,lineB,lin,quad,ylin,yhat,sst,sse1,sse2,r,r21,r22,gain,fittedR,adj};
  }
  const api={rng,gammaCDF,simulate,moments,parsePairs,regression};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Lesson09=api;
})(typeof globalThis!=='undefined'?globalThis:this);
