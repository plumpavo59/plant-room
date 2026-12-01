// Plant Room 1.7.0 · front picture: Ru's window, drawn as a paper-cut scene (1200 x 500).
const rad=d=>d*Math.PI/180, R=(n,d=1)=>+n.toFixed(d);
let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const g=(t,inner)=>`<g transform="${t}">${inner}</g>`;
/* ---------- shapes ---------- */
const P={
 alo:'M0 0 C-4 5 -10 8 -15 7 C-18 0 -16 -10 -10 -18 C-7 -23 -4 -27 -1 -31 C2 -27 6 -23 9 -18 C15 -10 17 0 14 7 C9 8 4 5 0 0 Z',
 aloR:'M0 0 L-1 -31 C2 -27 6 -23 9 -18 C15 -10 17 0 14 7 C9 8 4 5 0 0 Z',
 aloV:'M0 -1 L-1 -29 M0 -4 L-12 4 M0 -4 L12 4 M-.4 -12 Q-7 -12 -12 -8 M-.4 -12 Q6 -12 11 -8 M-.7 -19 Q-5 -19 -8 -16 M-.6 -19 Q4 -19 7 -16',
 beg:'M0 0 C4 -8 16 -8 24 0 C30 6 33 16 32 28 C26 22 16 18 8 16 C0 14 -4 6 0 0 Z',
 begS:'M1 2 Q18 4 31 26 L32 28 C26 22 16 18 8 16 C0 14 -4 6 0 0 Z',
 ox:'M0 0 C-5 -6 -11 -12 -12 -16 C-11 -20 -4 -21 0 -16 C4 -21 11 -20 12 -16 C11 -12 5 -6 0 0 Z',
 sn:'M-4.5 0 C-7 -12 -6 -30 0 -43 C6 -30 7 -12 4.5 0 Z',
 po:'M0 0 C-2 -4 -9 -4 -10 2 C-11 9 -5 14 0 18 C5 14 11 9 10 2 C9 -4 2 -4 0 0 Z',
 seg:'M-3.2 0 C-4.2 -3 -4.2 -8 -3.4 -11 L-1.4 -12.2 L0 -10.6 L1.4 -12.2 L3.4 -11 C4.2 -8 4.2 -3 3.2 0 Z',
 lily:'M0 0 C-5 -8 -6 -20 0 -31 C6 -20 5 -8 0 0 Z',
 spathe:'M0 0 C-6 -4 -7 -14 0 -23 C7 -14 6 -4 0 0 Z'
};
const dots=[[4,3],[11,-2],[18,-1],[8,8],[15,5],[22,7],[13,12],[20,14],[26,15],[28,21]];
const L={
 alo:()=>`<path d="${P.alo}" fill="#2c5a3c"/><path d="${P.aloR}" fill="#234a30"/><path d="${P.aloV}" stroke="#efe6c6" stroke-width="1.1" stroke-linecap="round" fill="none"/><path d="${P.alo}" fill="none" stroke="#efe6c6" stroke-width=".7" opacity=".7"/>`,
 went:()=>g('scale(1.28 1.05)',`<path d="${P.alo}" fill="#7b3a63" transform="translate(1.3 1.4)"/><path d="${P.alo}" fill="#4f8d4a"/><path d="${P.aloR}" fill="#447d40"/><path d="${P.aloV}" stroke="#b6d39a" stroke-width=".7" stroke-linecap="round" fill="none"/>`),
 beg:()=>`<path d="${P.beg}" fill="#a53a50" transform="translate(1.2 1.7)"/><path d="${P.beg}" fill="#44633e"/><path d="${P.begS}" fill="#3a5634"/>${dots.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i%3?1:1.25}" fill="#e3e7d8" opacity=".78"/>`).join('')}`,
 ox:()=>`<path d="${P.ox}" fill="#6d2c72"/><path d="${P.ox}" fill="#c8619f" transform="scale(.52)" opacity=".85"/><path d="M0 -1 L0 -15" stroke="#5a2160" stroke-width=".8"/>`,
 jade:()=>`<ellipse cx="0" cy="-7" rx="4.7" ry="7.6" fill="#6d9a4c"/><path d="M0 -14.6 A4.7 7.6 0 0 1 0 .6 A2.6 7.6 0 0 0 0 -14.6Z" fill="#5a8640"/><ellipse cx="-1.6" cy="-8.6" rx="1.6" ry="3.8" fill="#a8c97a" opacity=".75"/>`,
 sn:id=>`<path d="${P.sn}" fill="#2f5b3a"/><path d="${P.sn}" fill="url(#${id})"/><path d="${P.sn}" fill="none" stroke="#d8bf4e" stroke-width="1.1"/>`,
 po:()=>`<path d="${P.po}" fill="#6ea443"/><path d="M0 18 C5 14 11 9 10 2 C9 -4 2 -4 0 0Z" fill="#5f9339"/><path d="M0 3 C-3 7 -3 11 0 15" stroke="#dfe39a" stroke-width="1.8" fill="none" opacity=".8" stroke-linecap="round"/>`,
 lily:()=>`<path d="${P.lily}" fill="#2f6a45"/><path d="M0 0 C5 -8 6 -20 0 -31Z" fill="#285c3b"/><path d="M0 -2 L0 -28" stroke="#5f9970" stroke-width=".7"/>`
};
const band=id=>`<pattern id="${id}" width="7" height="5" patternUnits="userSpaceOnUse"><path d="M0 2.5 Q1.75 .8 3.5 2.5 T7 2.5" stroke="#86ab63" stroke-width="1.1" fill="none" opacity=".9"/></pattern>`;

/* fern frond: from (x,y) at angle a, length len, k = scale */
function frond(x,y,a,len,k,cols){
 const c=Math.cos(rad(a)),s=Math.sin(rad(a));
 const C=[x+c*len*.7,y+s*len*.7],E=[x+c*len*.95,y+s*len*(1-.5*Math.abs(c))+.45*len*c*c];
 const q=t=>[(1-t)**2*x+2*(1-t)*t*C[0]+t*t*E[0],(1-t)**2*y+2*(1-t)*t*C[1]+t*t*E[1]];
 const dq=t=>{const dx=2*(1-t)*(C[0]-x)+2*t*(E[0]-C[0]),dy=2*(1-t)*(C[1]-y)+2*t*(E[1]-C[1]),m=Math.hypot(dx,dy)||1;return [dx/m,dy/m]};
 let o=`<path d="M${R(x)} ${R(y)} Q${R(C[0])} ${R(C[1])} ${R(E[0])} ${R(E[1])}" stroke="${cols[1]}" stroke-width="${R(k*.8,2)}" fill="none" stroke-linecap="round"/>`;
 const step=2.3*k/(len*1.08);
 for(let t=.05;t<.985;t+=step){const [px,py]=q(t),[dx,dy]=dq(t),n=[-dy,dx],l=4.6*k*(1-.62*t),w=1.55*k*(1-.35*t);
  for(const sd of [1,-1]){const vx=n[0]*sd+dx*.55,vy=n[1]*sd+dy*.55,m=Math.hypot(vx,vy),ang=Math.atan2(vy,vx)*180/Math.PI;
   o+=`<ellipse cx="${R(px+vx/m*l/2)}" cy="${R(py+vy/m*l/2)}" rx="${R(l/2)}" ry="${R(w/2)}" transform="rotate(${R(ang)} ${R(px+vx/m*l/2)} ${R(py+vy/m*l/2)})" fill="${cols[0]}"/>`}}
 return o;
}
/* christmas cactus chain */
const FLOWER=`<ellipse cx="0" cy="-4.5" rx="1.7" ry="4.6" fill="#d6406f"/>${[-72,-38,38,72].map(r=>`<ellipse cx="0" cy="-4" rx="1.45" ry="4.1" fill="#ee6f98" transform="translate(0 -8) rotate(${r})"/>`).join('')}<ellipse cx="0" cy="-12.6" rx="1.4" ry="3.8" fill="#f48eb0"/><path d="M0 -8 L0 -15" stroke="#fde6ee" stroke-width=".55"/>`;
function chain(x,y,a,n,s,d,dir,flower){
 let o='';for(let i=0;i<n;i++){o+=g(`translate(${R(x)} ${R(y)}) rotate(${R(a+90)}) scale(${s})`,`<path d="${P.seg}" fill="${i%2?'#69a04d':'#5b9144'}" stroke="#46773a" stroke-width=".5"/>`);
  x+=Math.cos(rad(a))*10.8*s;y+=Math.sin(rad(a))*10.8*s;a=dir>0?Math.min(a+d,96):Math.max(a-d,-276)}
 if(flower)o+=g(`translate(${R(x)} ${R(y)}) rotate(${R(a+90)}) scale(${s})`,FLOWER);
 return o;
}
/* papyrus umbrella */
function umbrella(x,y,r,n,w){let o='';for(let i=0;i<n;i++){const a=-185+i*(190/(n-1))+(rnd()*10-5),c=Math.cos(rad(a)),s=Math.sin(rad(a)),rr=r*(.8+rnd()*.3);
  const ex=x+c*rr,ey=y+s*rr*.55+rr*.38*(1-Math.abs(s)),cx=x+c*rr*.6,cy=y+s*rr*.75;
  o+=`<path d="M${R(x)} ${R(y)} Q${R(cx)} ${R(cy)} ${R(ex)} ${R(ey)}" stroke="${i%2?'#86b858':'#76a94c'}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`}
 return o+`<circle cx="${R(x)}" cy="${R(y)}" r="${w*1.1}" fill="#8a9a4a"/>`}
/* pothos vine */
const bez=(p,t)=>{const u=1-t;return [0,1].map(i=>u*u*u*p[0][i]+3*u*u*t*p[1][i]+3*u*t*t*p[2][i]+t*t*t*p[3][i])};
function vine(p,count,s0,s1,w,start=.12){
 let o=`<path d="M${p[0]} C${p[1]} ${p[2]} ${p[3]}" stroke="#6b8b3a" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
 for(let i=0;i<count;i++){const t=start+(1-start)*i/(count-1),[x,y]=bez(p,t),[x2,y2]=bez(p,Math.min(t+.01,1)),th=Math.atan2(y2-y,x2-x)*180/Math.PI,sd=i%2?1:-1;
  o+=g(`translate(${R(x)} ${R(y)}) rotate(${R(th-90+sd*42)}) scale(${R(s0+(s1-s0)*t,2)})`,L.po())}
 return o;
}

export function heroScene(label='Hanging Christmas cactus, Boston fern and pothos by a window, with oxalis, papyrus, begonia and jade on the sill and a keyboard below'){
seed=11;
/* ---------- the scene (1200 x 500) ---------- */
const SILL=420;
const pot=(cx,w,h,col,extra='')=>{const t=SILL-h,i=w*.1;return `
 <path d="M${cx-w/2+i} ${SILL} L${cx+w/2-i} ${SILL} L${cx+w/2-i-60} ${SILL+18} L${cx-w/2+i-60} ${SILL+18} Z" fill="#3b2a1a" opacity=".12"/>
 <path d="M${cx-w/2} ${t} L${cx+w/2} ${t} L${cx+w/2-i} ${SILL} L${cx-w/2+i} ${SILL} Z" fill="${col}"/>${extra}
 <path d="M${cx-w/2} ${t} L${cx-w*.18} ${t} L${cx-w*.16} ${SILL} L${cx-w/2+i} ${SILL} Z" fill="#2a1a0e" opacity=".12"/>
 <rect x="${cx-w/2-5}" y="${t-11}" width="${w+10}" height="15" rx="4" fill="${col}"/>
 <rect x="${cx-w/2-5}" y="${t-11}" width="${R((w+10)*.34)}" height="15" rx="4" fill="#2a1a0e" opacity=".1"/>
 <path d="M${cx-w/2-1} ${t-10} H${cx+w/2+2}" stroke="#fff" stroke-width="2" opacity=".35" stroke-linecap="round"/>`};
const bowl=(cx,t,w,h,col,fill2='')=>`<path d="M${cx-w/2} ${t} H${cx+w/2} C${cx+w/2} ${t+h*1.3} ${cx-w/2} ${t+h*1.3} ${cx-w/2} ${t} Z" fill="${col}"/>${fill2?`<path d="M${cx-w/2} ${t} H${cx+w/2} C${cx+w/2} ${t+h*1.3} ${cx-w/2} ${t+h*1.3} ${cx-w/2} ${t} Z" fill="${fill2}"/>`:''}<path d="M${cx-w/2} ${t} C${cx-w/2} ${t+h*1.1} ${cx-w*.1} ${t+h*1.0} ${cx-w*.05} ${t+h*.97} C${cx-w*.3} ${t+h*.9} ${cx-w*.38} ${t+h*.4} ${cx-w*.3} ${t} Z" fill="#2a1a0e" opacity=".12"/><rect x="${cx-w/2-4}" y="${t-8}" width="${w+8}" height="11" rx="4" fill="${col}"/>${fill2?`<rect x="${cx-w/2-4}" y="${t-8}" width="${w+8}" height="11" rx="4" fill="${fill2}"/>`:''}`;
const macrame=(cx,ring,t,w,h)=>{const pts=[-.47,-.16,.16,.47],bot=t+h*.97;let o='';
 const cord=d=>`<path d="${d}" stroke="#b79b72" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#f1e5cc" stroke-width="2" fill="none" stroke-linecap="round"/>`;
 o+=cord(`M${cx} 52 L${cx} ${ring}`);
 pts.forEach(f=>{const x=cx+f*w;o+=cord(`M${cx} ${ring} L${R(cx+f*w*.55)} ${R((ring+t)/2)} L${R(x)} ${t-2} Q${R(x+(cx-x)*.15)} ${R(t+h*.7)} ${cx} ${R(bot)}`)});
 pts.forEach(f=>{o+=`<circle cx="${R(cx+f*w*.55)}" cy="${R((ring+t)/2)}" r="3.2" fill="#e8d8b8" stroke="#b79b72" stroke-width="1"/>`});
 o+=`<circle cx="${cx}" cy="${ring}" r="6" fill="none" stroke="#a88b60" stroke-width="2.4"/><circle cx="${cx}" cy="${R(bot)}" r="4.5" fill="#e8d8b8" stroke="#b79b72"/>`+[-6,-2,2,6].map(d=>cord(`M${cx} ${R(bot)} L${cx+d} ${R(bot+26)}`)).join('');
 return o};

const defs=`<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6dfbd"/><stop offset="1" stop-color="#fbf3e5"/></linearGradient>
<clipPath id="glass"><rect x="580" y="78" width="590" height="342"/></clipPath>
<pattern id="weave" width="10" height="8" patternUnits="userSpaceOnUse"><path d="M0 4 Q5 1 10 4 M0 8 Q5 5 10 8" stroke="#a5743f" stroke-width="1.2" fill="none" opacity=".55"/><path d="M5 0 V8" stroke="#e7c896" stroke-width="1" opacity=".45"/></pattern>
<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .4  0 0 0 0 .3  0 0 0 0 .2  0 0 0 .1 0"/></filter>${band('hb')}`;

let h=`<rect width="1200" height="500" fill="#efe3cf"/>
<rect x="580" y="78" width="590" height="342" fill="url(#sky)"/>
<g clip-path="url(#glass)"><circle cx="1060" cy="170" r="84" fill="#f3c48c" opacity=".5"/><circle cx="1060" cy="170" r="140" fill="#f3c48c" opacity=".15"/>
<path d="M580 360 Q700 332 840 352 T1170 338 V420 H580Z" fill="#e6d3b6" opacity=".6"/><rect x="580" y="78" width="590" height="26" fill="#eadbc2"/><path d="M580 104 H1170" stroke="#d9c6a6" stroke-width="2"/></g>
<rect x="580" y="78" width="590" height="342" fill="none" stroke="#e4d1b3" stroke-width="16"/><path d="M875 78 V420" stroke="#e4d1b3" stroke-width="10"/>
<path d="M520 52 H1200" stroke="#9a6b45" stroke-width="6" stroke-linecap="round"/><circle cx="520" cy="52" r="8" fill="#9a6b45"/>`;

/* christmas cactus, hanging */
{const cx=630,t=176;let o=macrame(cx,104,t,66,46)+bowl(cx,t,66,46,'#5a4640');
 const st=[[-155,10,1.25,11,-1,1],[-128,11,1.2,10,-1,1],[-108,9,1.2,13,-1,1],[-72,9,1.2,13,1,1],[-52,11,1.2,10,1,1],[-25,10,1.25,11,1,1],[-92,6,1.15,9,1,1]];
 st.forEach(([a,n,s,d,dir,f],i)=>{o+=chain(cx-24+i*8,t+1,a,n,s,d,dir,f)});
 h+=o;}
/* boston fern, hanging */
{const cx=880,t=192;let fr='';
 const A=[-200,-186,-172,-160,-147,-134,-120,-106,-94,-82,-70,-56,-42,-28,-14,0,14];
 A.forEach((a,i)=>{const len=92+rnd()*36-Math.abs(a+90)*.1;fr+=frond(cx+(rnd()*30-15),t+2,a,len,3.1,[['#5c9a45','#4d8a3b','#68a850'][i%3],'#3d7330'])});
 h+=macrame(cx,120,t,118,62)+fr+bowl(cx,t,118,62,'#c79a63','url(#weave)');}
/* pothos, hanging */
{const cx=1110,t=158;let o=macrame(cx,96,t,62,44);
 o+=vine([[1088,160],[1060,250],[1050,360],[1036,470]],11,1.85,1.15,2.6)+vine([[1104,164],[1112,260],[1086,380],[1104,500]],12,1.8,1.1,2.6)+vine([[1126,162],[1160,240],[1150,330],[1178,410]],9,1.8,1.2,2.6)+vine([[1138,160],[1185,190],[1200,240],[1210,300]],5,1.7,1.4,2.4);
 o+=bowl(cx,t,62,44,'#efe3cc');
 [[1090,152,-60],[1104,146,-20],[1120,146,20],[1134,152,60],[1112,140,0]].forEach(([x,y,r])=>{o+=g(`translate(${x} ${y}) rotate(${r+180}) scale(1.75)`,L.po())});
 h+=o;}
/* sill */
h+=`<rect x="0" y="${SILL}" width="1200" height="22" fill="#dcc097"/><path d="M0 ${SILL+1} H1200" stroke="#fff" stroke-width="2" opacity=".35"/><rect x="0" y="${SILL+22}" width="1200" height="58" fill="#cfae84"/>`;
/* oxalis */
{let o='';const pts=Array.from({length:9},()=>[565+rnd()*80,300+rnd()*60,rnd()*16-8,rnd()*50-25,1.25+rnd()*.45]);
 pts.forEach(([x,y,b])=>{o+=`<path d="M605 368 Q${R((x+605)/2+b)} ${R(y+36)} ${R(x)} ${R(y)}" stroke="#5d2a60" stroke-width="2.2" fill="none" stroke-linecap="round"/>`});
 pts.forEach(([x,y,,r,s])=>{o+=g(`translate(${R(x)} ${R(y)}) rotate(${R(r)}) scale(${R(s,2)})`,[0,120,240].map(a=>g(`rotate(${a})`,L.ox())).join(''))});
 o+=[[578,300],[630,292]].map(([x,y])=>g(`translate(${x} ${y})`,[0,72,144,216,288].map(a=>`<ellipse cx="0" cy="-4" rx="2.6" ry="4.4" fill="#f6cfe0" transform="rotate(${a})"/>`).join('')+'<circle r="1.6" fill="#f2d36b"/>')).join('');
 h+=o+pot(605,70,52,'#a9bd95');}
/* papyrus */
{let o='';seed=21;const tops=[[700,168],[730,138],[760,176],[690,214],[748,222],[778,206],[714,250]];
 tops.forEach(([x,y])=>{o+=`<path d="M730 342 Q${R((x+730)/2)} ${R((y+342)/2+10)} ${x} ${y}" stroke="#6c9b4a" stroke-width="3.2" fill="none" stroke-linecap="round"/>`});
 tops.forEach(([x,y])=>{o+=umbrella(x,y,30+rnd()*10,17,2.2)});
 h+=o+pot(730,92,80,'#cf7a52',`<path d="M${730-46+8} 365 H${730+46-8}" stroke="#b9653f" stroke-width="5" opacity=".7"/>`);}
/* begonia */
{let o='';const canes=[[872,346,862,300,850,252],[884,346,896,296,904,262],[878,346,872,320,876,300]];
 canes.forEach(([x0,y0,x1,y1,x2,y2],ci)=>{o+=`<path d="M${x0} ${y0} Q${x1} ${y1} ${x2} ${y2}" stroke="#9a4152" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
  [.5,1].forEach((t,i)=>{const u=1-t,x=u*u*x0+2*u*t*x1+t*t*x2,y=u*u*y0+2*u*t*y1+t*t*y2,left=(i+ci)%2===0;o+=g(`translate(${R(x)} ${R(y)}) rotate(${left?-6:6}) scale(${left?-1.75:1.75} 1.75)`,L.beg())})});
 h+=o+pot(880,78,74,'#d69a45');}
/* jade */
{let o=`<path d="M1010 368 C1008 345 1012 330 1010 306 M1010 344 C994 332 982 318 972 302 M1010 332 C1026 316 1040 306 1050 290 M1010 312 C1006 298 1000 282 996 268" stroke="#8b5e3c" stroke-width="7" fill="none" stroke-linecap="round"/>`;
 [[972,302],[1050,290],[996,268],[1012,306]].forEach(([x,y],k)=>{[-55,-10,40].forEach((r,i)=>{o+=g(`translate(${x} ${y}) rotate(${R(r+(rnd()*12-6))}) scale(${k>2?2:2.5})`,L.jade())})});
 h+=o+pot(1010,92,52,'#efe0c2',`<path d="M${1010-42} 390 H${1010+42}" stroke="#c98a5b" stroke-width="6" opacity=".8"/>`);}
/* keyboard */
{let o=`<rect x="560" y="452" width="660" height="60" rx="6" fill="#5a4a3e"/><rect x="566" y="460" width="660" height="48" fill="#f7f0e2"/>`;
 for(let x=566,i=0;x<1210;x+=24,i++){o+=`<path d="M${x} 460 V508" stroke="#d6c8b1" stroke-width="1.4"/>`;const k=i%7;if(k!==2&&k!==6)o+=`<rect x="${x+16}" y="460" width="15" height="28" rx="2" fill="#3a302a"/>`}
 h+=o;}
/* hanging vines over the keyboard sit in front */
{h+=vine([[1036,470],[1030,480],[1026,490],[1022,500]],2,1.1,1.05,2.2,.5);}
h+=`<rect width="1200" height="500" filter="url(#grain)" style="mix-blend-mode:multiply" pointer-events="none"/>`;
return `<svg class="hero-scene" viewBox="0 0 1200 500" preserveAspectRatio="xMaxYMax slice" role="img" aria-label="${label}"><defs>${defs}</defs>${h}</svg>`;
}
