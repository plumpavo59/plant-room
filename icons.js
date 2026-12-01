const glyph = {
  home:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  leaf:'<path d="M20 4c-10-1-16 3-16 10a5 5 0 0 0 5 5c7 0 11-5 11-15ZM4 21l9-9"/>',
  bug:'<path d="M8 7 6 4m10 3 2-3M5 11H2m3 5H2m17-5h3m-3 5h3M12 8v12"/><rect x="5" y="7" width="14" height="14" rx="7"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18m-13 5 2 2 5-5"/>',
  note:'<path d="M12 20h9M5 16l-1 4 4-1L20 7l-3-3zM15 6l3 3"/>',
  image:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8" r="1.5"/><path d="m21 16-5-5L5 21"/>',
  book:'<path d="M12 6v15M3 4c4-1 6 0 9 2 3-2 5-3 9-2v15c-4-1-6 0-9 2-3-2-5-3-9-2z"/>',
  box:'<path d="M4 8h16v12H4zM3 4h18v4H3zm6 8h6"/>',
  bulb:'<path d="M9 18h6m-5 4h4M8 15c0-2-3-3-3-7a7 7 0 1 1 14 0c0 4-3 5-3 7"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
  chevron:'<path d="m9 18 6-6-6-6"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/><circle cx="12" cy="12" r="7"/>',
  list:'<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  history:'<path d="M3 12a9 9 0 1 1 2.5 6.2M3 5v7h7m2-5v5l4 2"/>',
  link:'<path d="M10 13a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-2 2m3 5a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l2-2"/>',
  upload:'<path d="M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4"/>'
};
export const icon=(name,size=20)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${glyph[name]??glyph.leaf}</svg>`;



/* ---------- Plant icons (1.7.0): one drawing per leaf type, 48 x 48 ---------- */
const rad=d=>d*Math.PI/180, R=(n,d=1)=>+n.toFixed(d);
const g=(t,inner)=>`<g transform="${t}">${inner}</g>`;
const st=(d,c,w)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const put=(list,inner)=>list.map(([x,y,r,s])=>g(`translate(${x} ${y}) rotate(${r}) scale(${s})`,inner)).join('');
const rng=seed=>()=>(seed=seed*16807%2147483647)/2147483647;
const quad=(a,c,e,t)=>[(1-t)**2*a[0]+2*(1-t)*t*c[0]+t*t*e[0],(1-t)**2*a[1]+2*(1-t)*t*c[1]+t*t*e[1]];
const quadDir=(a,c,e,t)=>{const dx=2*(1-t)*(c[0]-a[0])+2*t*(e[0]-c[0]),dy=2*(1-t)*(c[1]-a[1])+2*t*(e[1]-c[1]),m=Math.hypot(dx,dy)||1;return [dx/m,dy/m]};

export const P={
 beg:'M0 0 C4 -8 16 -8 24 0 C30 6 33 16 32 28 C26 22 16 18 8 16 C0 14 -4 6 0 0 Z',
 begS:'M1 2 Q18 4 31 26 L32 28 C26 22 16 18 8 16 C0 14 -4 6 0 0 Z',
 ox:'M0 0 C-5 -6 -11 -12 -12 -16 C-11 -20 -4 -21 0 -16 C4 -21 11 -20 12 -16 C11 -12 5 -6 0 0 Z',
 went:'M0 0 C-4 5 -10 8 -15 7 C-18 0 -16 -10 -10 -18 C-7 -23 -4 -27 -1 -31 C2 -27 6 -23 9 -18 C15 -10 17 0 14 7 C9 8 4 5 0 0 Z',
 wentR:'M0 0 L-1 -31 C2 -27 6 -23 9 -18 C15 -10 17 0 14 7 C9 8 4 5 0 0 Z',
 wentV:'M0 -1 L-1 -29 M0 -4 L-12 4 M0 -4 L12 4 M-.4 -12 Q-7 -12 -12 -8 M-.4 -12 Q6 -12 11 -8 M-.7 -19 Q-5 -19 -8 -16 M-.6 -19 Q4 -19 7 -16',
 sn:'M-4.5 0 C-7 -12 -6 -30 0 -43 C6 -30 7 -12 4.5 0 Z',
 po:'M0 0 C-2 -4 -9 -4 -10 2 C-11 9 -5 14 0 18 C5 14 11 9 10 2 C9 -4 2 -4 0 0 Z',
 seg:'M-3.4 0 C-4.4 -4 -4.6 -10 -3.6 -13.5 L-1.6 -14.8 L0 -12.6 L1.6 -14.8 L3.6 -13.5 C4.6 -10 4.4 -4 3.4 0 Z',
 lily:'M0 0 C-5 -8 -6 -20 0 -31 C6 -20 5 -8 0 0 Z',
 spathe:'M0 0 C-6 -4 -7 -14 0 -23 C7 -14 6 -4 0 0 Z',
 phil:'M0 0 C-6 2 -12 -2 -12 -10 C-12 -20 -5 -28 0 -36 C5 -28 12 -20 12 -10 C12 -2 6 2 0 0 Z',
 pep:'M0 0 C-4 -3 -4.4 -10 0 -14.5 C4.4 -10 4 -3 0 0Z',
 trad:'M0 0 C-6 -3 -7 -12 0 -21 C7 -12 6 -3 0 0Z',
 oval:'M0 0 C-5 -3 -6 -12 0 -17 C6 -12 5 -3 0 0Z',
 paw:'M0 0 C-5 -2 -6.5 -9 -5.5 -14 C-4.5 -17.5 4.5 -17.5 5.5 -14 C6.5 -9 5 -2 0 0Z',
 aloe:'M-3.4 0 C-3.4 -12 -1.7 -28 0 -40 C1.7 -28 3.4 -12 3.4 0Z',
 hav:'M-3.6 0 C-3.6 -9 -2 -17 0 -25 C2 -17 3.6 -9 3.6 0Z',
 basil:'M0 0 C-6 -3 -7.5 -12 0 -18 C7.5 -12 6 -3 0 0Z',
 narrow:'M0 0 C-4 -4 -5 -14 0 -20 C5 -14 4 -4 0 0Z',
 sage:'M0 0 C-5 -4 -6.5 -15 0 -22 C6.5 -15 5 -4 0 0Z',
 lance:'M0 0 C-3 -6 -3.4 -18 0 -26 C3.4 -18 3 -6 0 0Z',
 pars:'M0 0 C-3 -3 -7 -4 -8 -8 C-6 -9 -4 -8 -3 -10 C-3 -13 -1 -14 0 -16 C1 -14 3 -13 3 -10 C4 -8 6 -9 8 -8 C7 -4 3 -3 0 0Z',
 pet:'M0 0 C-4 -3 -4.4 -9 0 -13.5 C4.4 -9 4 -3 0 0Z',
 spoon:'M0 0 C-1.5 -4 -4.6 -9 -4.4 -15 C-4.2 -19 4.2 -19 4.4 -15 C4.6 -9 1.5 -4 0 0Z'
};
const dots=[[4,3],[11,-2],[18,-1],[8,8],[15,5],[22,7],[13,12],[20,14],[26,15],[28,21]];
const band=id=>`<pattern id="${id}" width="7" height="5" patternUnits="userSpaceOnUse"><path d="M0 2.5 Q1.75 .8 3.5 2.5 T7 2.5" stroke="#86ab63" stroke-width="1.1" fill="none" opacity=".9"/></pattern>`;

/* Alocasia 'Polly': long, sharp arrowhead with scalloped edges and bold white veins. Tip up, petiole joint at 0,0. */
function pollyLeaf(){
 const n=5,tip=-40,base=-3,half=[];
 for(let i=0;i<=n;i++){const t=i/n,y=tip+t*(base-tip),w=13*Math.pow(t,.78);half.push([w,y])}
 let right=`M0 ${tip}`;
 for(let i=1;i<half.length;i++){const [x0,y0]=half[i-1],[x1,y1]=half[i],mx=(x0+x1)/2-1.8,my=(y0+y1)/2+.4;right+=` Q${R(mx)} ${R(my)} ${R(x1)} ${R(y1)}`}
 const lobeR=' C14.5 3 16 8 15.5 13 C10 9.5 4 3 0 0';
 const lp=half.slice().reverse();
 let left=' C-4 3 -10 9.5 -15.5 13 C-16 8 -14.5 3 '+R(-lp[0][0])+' '+R(lp[0][1]);
 for(let i=1;i<lp.length;i++){const [x0,y0]=lp[i-1],[x1,y1]=lp[i],mx=-(x0+x1)/2+1.8,my=(y0+y1)/2+.4;left+=` Q${R(mx)} ${R(my)} ${R(-x1)} ${R(y1)}`}
 const outline=right+lobeR+left+'Z';
 const veins=['M0 -1 L0 -37','M0 -1 L-13.5 11.5','M0 -1 L13.5 11.5',...half.slice(1,-1).map(([w,y])=>`M0 ${R(y+8)} Q${R(w*.35)} ${R(y+5)} ${R(w-1)} ${R(y+.4)} M0 ${R(y+8)} Q${R(-w*.35)} ${R(y+5)} ${R(-w+1)} ${R(y+.4)}`)].join(' ');
 return `<path d="${outline}" fill="#1f3f2b"/><path d="M0 -40 L0 0 C4 3 10 9.5 15.5 13 C16 8 14.5 3 13 -3 L8 -18Z" fill="#163222" opacity=".6"/>`+st(veins,'#e9eedb',1.15)+`<path d="${outline}" fill="none" stroke="#e9eedb" stroke-width=".5" opacity=".7"/>`;
}
/* Boston fern frond: straight-ish rachis, close oblong pinnae, curling a little at the tip */
function frond(a,c,e,n,lmax,wmax,cols){
 let o='';
 for(let i=0;i<n;i++){const t=.04+.94*i/(n-1),[px,py]=quad(a,c,e,t),[dx,dy]=quadDir(a,c,e,t),l=lmax*(1-.78*t)*(t<.12?.82+t*1.5:1)+.8,w=wmax*(1-.45*t);
  for(const sd of [1,-1]){const vx=-dy*sd+dx*.18,vy=dx*sd+dy*.18,m=Math.hypot(vx,vy),ux=vx/m,uy=vy/m,cx=px+ux*l/2,cy=py+uy*l/2,ang=R(Math.atan2(uy,ux)*180/Math.PI);
   o+=`<rect x="${R(cx-l/2)}" y="${R(cy-w/2)}" width="${R(l)}" height="${R(w)}" rx="${R(w/2)}" transform="rotate(${ang} ${R(cx)} ${R(cy)})" fill="${cols[(i+(sd>0?0:1))%2]}"/>`}}
 return o+st(`M${a} Q${c} ${e}`,cols[2],1.2);
}
/* A leaf that tapers to a point along a curve (dracaena, spider plant) */
function taper(a,c,e,w,fill,stripe){
 const L=[],Rt=[];
 for(let i=0;i<=14;i++){const t=i/14,[px,py]=quad(a,c,e,t),[dx,dy]=quadDir(a,c,e,t),h=w*Math.pow(1-t,.75)*(t<.08?.75+t*3:1);L.push([px-dy*h,py+dx*h]);Rt.push([px+dy*h,py-dx*h])}
 const d='M'+L.map(p=>p.map(v=>R(v)).join(' ')).join(' L')+' L'+Rt.reverse().map(p=>p.map(v=>R(v)).join(' ')).join(' L')+'Z';
 let o=`<path d="${d}" fill="${fill}" stroke-linejoin="round"/>`;
 if(stripe){const S=[],T=[];for(let i=0;i<=12;i++){const t=i/12*.9,[px,py]=quad(a,c,e,t),[dx,dy]=quadDir(a,c,e,t),h=w*.32*Math.pow(1-t,.9);S.push([px-dy*h,py+dx*h]);T.push([px+dy*h,py-dx*h])}
  o+=`<path d="M${S.map(p=>p.map(v=>R(v)).join(' ')).join(' L')} L${T.reverse().map(p=>p.map(v=>R(v)).join(' ')).join(' L')}Z" fill="${stripe}"/>`}
 return o;
}
function chain(x,y,a,n,s,d,dir,flower,cols=['#7aa64a','#8bb556']){
 let o='';
 for(let i=0;i<n;i++){o+=g(`translate(${R(x)} ${R(y)}) rotate(${R(a+90)}) scale(${s})`,`<path d="${P.seg}" fill="${cols[i%2]}" stroke="#55813a" stroke-width=".5"/>`);
  x+=Math.cos(rad(a))*13.4*s;y+=Math.sin(rad(a))*13.4*s;a=dir>0?Math.min(a+d,96):Math.max(a-d,-276)}
 if(flower)o+=g(`translate(${R(x)} ${R(y)}) rotate(${R(a+90)}) scale(${s})`,`<ellipse cx="0" cy="-4.5" rx="1.7" ry="4.6" fill="#d6406f"/>${[-72,-38,38,72].map(r=>`<ellipse cx="0" cy="-4" rx="1.45" ry="4.1" fill="#ee6f98" transform="translate(0 -8) rotate(${r})"/>`).join('')}<ellipse cx="0" cy="-12.6" rx="1.4" ry="3.8" fill="#f48eb0"/>`);
 return o;
}
/* Papyrus head: a fountain of long thin rays that rise and arch outwards */
function papyrusHead(x,y,L,n,w,seed){
 const r=rng(seed);let o='';
 for(let i=0;i<n;i++){const a=-172+i*(164/(n-1))+(r()*6-3),c=Math.cos(rad(a)),s=Math.sin(rad(a)),len=L*(.82+r()*.28),up=.5+.5*Math.abs(s);
  o+=st(`M${x} ${y} Q${R(x+c*len*.32)} ${R(y-len*.95*up)} ${R(x+c*len)} ${R(y+s*len*.62)}`,i%3?'#7cae4e':'#699c42',w)}
 return o+`<ellipse cx="${x}" cy="${y}" rx="${w*1.4}" ry="${w*.9}" fill="#6a8f3c"/>`;
}
function vine(p,leaves){
 return st(`M${p}`,'#6b8b3a',1.5)+leaves.map(([x,y,r,s])=>g(`translate(${x} ${y}) rotate(${r}) scale(${s})`,`<path d="${P.po}" fill="#5f9c3e"/><path d="M0 18 C5 14 11 9 10 2 C9 -4 2 -4 0 0Z" fill="#54903a"/>`+st('M0 2 L0 16','#7fb35a',.8)+st('M-3 5 C-5 8 -4 11 -2 13','#d9e08e',1.3))).join('');
}
function serrLeaf(len,wid,col,vein){let L1=[],R1=[];const n=9;
 for(let i=0;i<=n;i++){const t=i/n,w=wid*Math.pow(Math.sin(Math.PI*Math.min(t*1.05,1)),.8)*(i%2&&i<n?1.18:1);L1.push([-w,-t*len]);R1.push([w,-t*len])}
 const d='M0 0 '+L1.map(p=>`L${R(p[0])} ${R(p[1])}`).join(' ')+' '+R1.reverse().map(p=>`L${R(p[0])} ${R(p[1])}`).join(' ')+'Z';
 return `<path d="${d}" fill="${col}" stroke-linejoin="round" stroke="${col}" stroke-width="1.2"/>`+st(`M0 -1 L0 ${-len+2} M0 ${-len*.3} l${-wid*.6} ${-len*.18} M0 ${-len*.3} l${wid*.6} ${-len*.18} M0 ${-len*.55} l${-wid*.5} ${-len*.15} M0 ${-len*.55} l${wid*.5} ${-len*.15}`,vein,.8)}
const star=(x,y,s)=>g(`translate(${x} ${y}) scale(${s})`,[0,72,144,216,288].map(a=>`<ellipse cx="0" cy="-3.4" rx="1.8" ry="3.4" fill="#fffdf7" stroke="#e5c3cf" stroke-width=".5" transform="rotate(${a})"/>`).join('')+'<circle r="1.1" fill="#e9a3b8"/>');
const rosette=c=>g('translate(24 27) scale(1 .9)',[[8,1.3,0,c[0]],[8,1.02,22.5,c[1]],[6,.7,0,c[2]]].map(([n,s,off,col])=>Array.from({length:n},(_,i)=>g(`rotate(${off+i*360/n}) scale(${s})`,`<path d="${P.pet}" fill="${col}" stroke="${c[3]}" stroke-width=".7"/>`)).join('')).join('')+`<circle r="2.2" fill="${c[2]}"/>`);
const jadeLeaf=`<ellipse cx="0" cy="-7" rx="4.7" ry="7.6" fill="#6d9a4c"/><path d="M0 -14.6 A4.7 7.6 0 0 1 0 .6 A2.6 7.6 0 0 0 0 -14.6Z" fill="#5a8640"/><ellipse cx="-1.6" cy="-8.6" rx="1.6" ry="3.8" fill="#a8c97a" opacity=".75"/>`;
const begLeaf=`<path d="${P.beg}" fill="#a53a50" transform="translate(1.2 1.7)"/><path d="${P.beg}" fill="#44633e"/><path d="${P.begS}" fill="#3a5634"/>${dots.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i%3?1:1.25}" fill="#e3e7d8" opacity=".78"/>`).join('')}`;
const oxLeaf=`<path d="${P.ox}" fill="#6d2c72"/><path d="${P.ox}" fill="#c8619f" transform="scale(.52)" opacity=".85"/><path d="M0 -1 L0 -15" stroke="#5a2160" stroke-width=".8"/>`;
let uid=0;

export const ICONS={
 /* leafy tropicals */
 alocasiaBQ:()=>st('M24 36 Q23 42 21 47','#53794a',2.2)+g('translate(24.5 35) rotate(-6) scale(.84)',pollyLeaf()),
 alocasiaRachel:()=>st('M23 33 Q22 41 19 47','#8a6a72',2.2)+g('translate(24 34) rotate(-8) scale(1.28 1.05)',`<path d="${P.went}" fill="#7b3a63" transform="translate(1.3 1.4)"/><path d="${P.went}" fill="#4f8d4a"/><path d="${P.wentR}" fill="#447d40"/>`+st(P.wentV,'#b6d39a',.7)),
 philodendron:()=>st('M25 47 Q26 43 25.5 39','#8e3b4a',2.2)+g('translate(14 47) rotate(-24)',`<path d="M0 0 C-2.5 -7 -2.5 -16 0 -22 C2.5 -16 2.5 -7 0 0Z" fill="#b14b5c"/>`+st('M0 -1 L0 -20','#8e3b4a',.8))+g('translate(25.5 39) rotate(7)',`<path d="${P.phil}" fill="#2f5f3c"/><path d="M0 0 L0 -36 C5 -28 12 -20 12 -10 C12 -2 6 2 0 0Z" fill="#284f33"/>`+st('M0 -2 L0 -33 M0 -10 L-8 -16 M0 -10 L8 -16 M0 -19 L-6 -25 M0 -19 L6 -25','#6f9a72',.8)),
 pothos:()=>vine('9 4 C30 4 36 16 27 25 C19 33 21 41 30 46',[[21,8,-62,.86],[27,26,58,.92],[27,40,-50,.7]]),
 peaceLily:()=>put([[24,47,-34,.95],[24,47,30,.9],[24,47,-8,1.05]],`<path d="${P.lily}" fill="#2f6a45"/><path d="M0 0 C5 -8 6 -20 0 -31Z" fill="#285c3b"/>`+st('M0 -2 L0 -28','#5f9970',.7))+st('M25 47 Q27 30 28 20','#3d7a4f',1.4)+g('translate(28 21) rotate(8)',`<path d="${P.spathe}" fill="#fbfaf3" stroke="#d6d3c2" stroke-width=".8"/><ellipse cx="-.3" cy="-8" rx="1.6" ry="5" fill="#ecd98e"/>`),
 dracaena:()=>`<rect x="20.5" y="30" width="7" height="17" rx="2" fill="#a37a52"/>`+st('M20.5 35 H27.5 M20.5 40 H27.5 M20.5 44.5 H27.5','#7f5a38',1)+
  [[[24,31],[15,20],[3,23]],[[24,31],[12,28],[3,36]],[[24,31],[19,14],[12,3]],[[24,31],[36,27],[46,35]],[[24,31],[34,18],[45,19]],[[24,31],[27,13],[34,3]]].map(([a,c,e])=>taper(a,c,e,2.6,'#3f7b45','#c6d46c')).join(''),
 ficus:()=>{const r=rng(9);let o=st('M21 31 Q17 21 12 15 M27 31 Q30 20 35 13 M24 30 Q24 21 24.5 11','#7a5a3c',1.6);
  [[12,15,6,7],[35,13,6,7],[24.5,11,5,6],[17,21,4,4],[31,21,4,4]].forEach(([cx,cy,rr,k])=>{for(let i=0;i<k;i++){const a=r()*6.28,d=r()*rr,x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d*.8;o+=`<ellipse cx="${R(x)}" cy="${R(y)}" rx="3" ry="2.3" transform="rotate(${R(r()*180)} ${R(x)} ${R(y)})" fill="${i%2?'#3e7a44':'#5a9a52'}"/>`}});
  return o+`<path d="M8 46 C6 39 10 32 16 32 C18 28 23 28 24 31 C26 28 31 28 33 32 C39 32 42 39 40 46 Z" fill="#b8875a"/><path d="M24 31 C24 37 23 42 22 46" stroke="#8f6340" stroke-width="1.2" fill="none"/><path d="M12 40 C12 36 14 34 17 34 M30 34 C33 34 36 36 36 40" stroke="#d9ad7f" stroke-width="1.2" fill="none" stroke-linecap="round"/><path d="M6 46 H42" stroke="#8f6340" stroke-width="1.4" stroke-linecap="round"/>`},
 peperomia:()=>st('M24 47 Q23 30 25 8','#8b5a4a',1.6)+put([[24,38,-66,1],[24,38,66,1],[24.3,26,-54,.95],[24.3,26,54,.95],[24.8,14,-36,.8],[24.8,14,36,.8],[25,9,0,.62]],`<path d="${P.pep}" fill="#3d6b45"/>`+st('M-1.6 -2 Q-2.5 -7 -1.4 -11.5 M0 -1 L0 -13 M1.6 -2 Q2.5 -7 1.4 -11.5','#a9c79a',.7)),
 prayer:()=>st('M24 47 L24 26','#6b8f4f',2)+put([[24,30,-48,1],[24,30,48,1],[24,30,0,1.1]],`<ellipse cx="0" cy="-10" rx="6" ry="10.5" fill="#4f8a4a"/>`+st('M0 -1 L0 -19','#c4566b',1)),
 mystery:()=>`<path d="M9 47 Q24 39 39 47Z" fill="#b08a62"/>`+st('M24 44 Q23 34 24 27','#5d8f3e',1.8)+put([[24,29,-58,.95],[24,29,58,.95],[24,27,0,.55]],`<path d="${P.oval}" fill="#6aa64c"/>`+st('M0 -1 L0 -15','#4f8a3a',.7)),
 /* ferns and grassy plants */
 fern:()=>frond([13,46],[13,14],[37,7],24,10.5,2.7,['#6aa84a','#5b9a3f','#3f6e2e'])+st('M37 7 Q41 6 41 9.5','#3f6e2e',1.1),
 asparagus:()=>{let o=st('M24 47 Q23 30 25 5','#6f8a4a',1.3);
  [[24.6,10,1,13],[24.2,17,-1,15],[23.9,24,1,17],[23.7,31,-1,18],[23.7,38,1,16]].forEach(([x,y,dir,L])=>{const ex=x+dir*L,ey=y-3;
   o+=st(`M${x} ${y} Q${R(x+dir*L*.5)} ${y-2.5} ${R(ex)} ${ey}`,'#6f8a4a',.9);
   for(let t=.06;t<1;t+=.06){const px=x+(ex-x)*t,py=y+(ey-y)*t-Math.sin(t*Math.PI)*1.2,len=3.6*(1-t)+1.1;for(const a of [-115,-80,-45,60,95,125])o+=st(`M${R(px)} ${R(py)} l${R(dir*Math.cos(rad(a))*len)} ${R(Math.sin(rad(a))*len*(a>0?.7:1))}`,a%2?'#86c45c':'#73b24d',.55)}});
  return o},
 papyrus:()=>st('M24 47 L24 18 M24 47 Q21 38 13 30 M24 47 Q28 37 36 28','#5f8f40',1.4)+papyrusHead(13,30,11,15,.65,7)+papyrusHead(36,28,11,15,.65,13)+papyrusHead(24,18,17,25,.75,5),
 spider:()=>[[[24,45],[18,34],[5,42]],[[24,45],[30,34],[43,42]],[[24,45],[14,26],[3,30]],[[24,45],[34,26],[45,28]],[[24,45],[16,18],[10,6]],[[24,45],[32,18],[38,7]],[[24,45],[24,16],[25,3]]].map(([a,c,e])=>taper(a,c,e,2.2,'#4a8c44','#f2eecb')).join(''),
 soleirolia:()=>{const r=rng(17);let o='';const cols=['#74ad4a','#8fc25e','#5f9a3e','#a2cf6c'];
  for(let i=0;i<520;i++){const a=Math.PI+r()*Math.PI,d=Math.pow(r(),.4),x=24+Math.cos(a)*19*d,y=41+Math.sin(a)*25*d;o+=`<circle cx="${R(x)}" cy="${R(y)}" r="1.3" fill="${cols[i%4]}"/>`}
  for(let i=0;i<40;i++){const side=i%2?1:-1,x=24+side*(15+r()*7),y=38+r()*9;o+=`<circle cx="${R(x)}" cy="${R(y)}" r="1.25" fill="${cols[i%4]}"/>`}
  return o},
 /* colour and flowers */
 begonia:()=>g('translate(16 14) rotate(-6) scale(.92)',begLeaf)+st('M9 47 Q5 27 15.6 14.6','#9a4152',2.4),
 oxalis:()=>st('M24 21 Q21 34 24 47','#5d2a60',1.8)+g('translate(24 21)',[0,120,240].map(r=>g(`rotate(${r})`,oxLeaf)).join('')),
 tradescantia:()=>st('M24 47 Q23 40 24 32 M24 40 Q32 42 38 47','#5e8a42',1.8)+put([[24,32,-50,1.15],[24,32,50,1.15],[24,32,0,1.25],[33,43,70,.75]],`<path d="${P.trad}" fill="#5e9a47"/><path d="M-1.4 -2.5 C-4.4 -6 -4.8 -12 -1.3 -17 C-2.6 -12 -2.6 -6.5 -1.4 -2.5Z M1.4 -2.5 C4.4 -6 4.8 -12 1.3 -17 C2.6 -12 2.6 -6.5 1.4 -2.5Z" fill="#cfe3a0"/>`+st('M0 -1 L0 -19','#4c8238',.7)),
 lantana:()=>st('M24 46 L24 22','#5a7a3e',1.8)+put([[24,40,-62,1],[24,40,62,1],[24,31,-52,.75],[24,31,52,.75]],`<path d="${P.oval}" fill="#4f7f3f"/>`+st('M0 -1 L0 -15','#7ea36a',.7))+
  [[0,0,1,'#f5cd3e'],[4.6,0,6,'#f5b23c'],[9,15,11,'#ec7a4a']].map(([d0,off,n,col])=>Array.from({length:n},(_,i)=>{const a=rad(off+i*360/n),x=24+Math.cos(a)*d0,y=16+Math.sin(a)*d0*.85;return `<circle cx="${R(x)}" cy="${R(y)}" r="2.6" fill="${col}"/><circle cx="${R(x)}" cy="${R(y)}" r=".7" fill="#fff4c8"/>`}).join('')).join('')+
  Array.from({length:7},(_,i)=>{const a=rad(200+i*24),x=24+Math.cos(a)*11.5,y=16+Math.sin(a)*10;return `<circle cx="${R(x)}" cy="${R(y)}" r="2.3" fill="#e65f8c"/>`}).join(''),
 jasmine:()=>st('M8 46 C18 40 14 28 24 24 C34 20 30 10 40 6','#6a7d3e',1.6)+
  put([[14,36,-60,1],[31,17,55,1]],st('M0 0 L0 -12','#4f6e35',.8)+[-3,-6,-9].map(y=>`<ellipse cx="-2.2" cy="${y}" rx="2.2" ry="1.2" fill="#3f6a3a"/><ellipse cx="2.2" cy="${y}" rx="2.2" ry="1.2" fill="#3f6a3a"/>`).join('')+'<ellipse cx="0" cy="-13.5" rx="1.3" ry="2.2" fill="#3f6a3a"/>')+
  [[14,22,-30],[27,8,20],[42,18,40],[33,32,-20]].map(([x,y,r])=>`<ellipse cx="${x}" cy="${y}" rx="1.4" ry="3" fill="#d9708f" transform="rotate(${r} ${x} ${y})"/>`).join('')+star(21,16,1.1)+star(36,11,1)+star(26,31,1.05),
 physalis:()=>st('M8 47 Q12 20 28 12','#5a7a3e',1.8)+st('M28 12 Q30 14 29 18','#5a7a3e',1.2)+g('translate(13 33) rotate(-40) scale(.85)',`<path d="${P.po}" fill="#5b8f45"/>`)+g('translate(19 20) rotate(-130) scale(.6)',`<path d="${P.po}" fill="#6a9e50"/>`)+g('translate(29 18)',`<path d="M0 0 C-8 3 -10 14 0 23 C10 14 8 3 0 0Z" fill="#ef8a3a"/><path d="M0 0 C-4 6 -4 15 0 23 M0 0 C4 6 4 15 0 23 M0 0 L0 23" stroke="#c4621f" stroke-width=".8" fill="none"/>`),
 /* succulents and cacti */
 jade:()=>st('M24 47 L24 31 M24 38 Q19 33 15 28 M24 34 Q29 29 33 24','#8b5e3c',3)+[[24,31,0,1.45],[15,28,-40,1.25],[33,24,40,1.25],[20,36,-82,.95],[28,32,80,.9]].map(([x,y,r,s])=>g(`translate(${x} ${y}) rotate(${r}) scale(${s})`,jadeLeaf)).join(''),
 snake:()=>{const id='pr-band-'+(++uid);return `<defs>${band(id)}</defs>`+[[-19,.82],[17,.86],[0,1]].map(([r,s])=>g(`translate(24 47) rotate(${r}) scale(${s})`,`<path d="${P.sn}" fill="#2f5b3a"/><path d="${P.sn}" fill="url(#${id})"/><path d="${P.sn}" fill="none" stroke="#d8bf4e" stroke-width="1.1"/>`)).join('')},
 christmas:()=>st('M8 6 Q24 0 40 6','#6f7f3f',1.6)+chain(11,5,100,3,.74,4,1,false)+chain(24,3.5,90,3,.8,0,1,true)+chain(37,5,80,3,.74,4,-1,false),
 aloe:()=>put([[24,46,-40,.62],[24,46,40,.62],[24,46,-26,.82],[24,46,26,.82],[24,46,-12,.96],[24,46,12,.96],[24,46,0,1.02]],`<path d="${P.aloe}" fill="#7aa47a"/><path d="M0 -40 C1.7 -28 3.4 -12 3.4 0 L0 0Z" fill="#6a946c"/>`+[[-1.3,-8],[1,-14],[-.9,-20],[.8,-26],[1.2,-5]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r=".7" fill="#e6efe0"/>`).join('')),
 bearpaw:()=>st('M24 47 Q23 34 24 12 M24 31 Q30 26 34 19 M24 24 Q19 20 16 14','#8a7a5a',1.6)+
  put([[24,42,-62,.5],[24,42,62,.5],[24,36,-55,.5],[24,36,55,.5],[24,29,-48,.48],[24,18,-40,.45],[24,18,40,.45],[24,12,0,.42],[29.5,26,-30,.45],[29.5,26,80,.45],[34,19,20,.42],[19.5,19.5,-70,.44],[19.5,19.5,20,.44],[16,14,-20,.4]],`<path d="${P.paw}" fill="#b5cc8e" stroke="#93b06e" stroke-width=".9"/>`+[[-3.6,-16],[-1.2,-17.2],[1.2,-17.2],[3.6,-16]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.2" fill="#a8402e"/>`).join('')),
 coral:()=>[[15,-14,13,'#4c7b48',14],[33,14,13,'#4c7b48',14],[24,0,17,'#578a51',6]].map(([x,tilt,w,col,top])=>{let d=`M${x-2} 47 C${x-2.4} 38 ${x-w/2} ${top+16} ${x-w/2} ${top+6}`;const n=7;for(let i=0;i<n;i++){const x0=x-w/2+i*w/n,x1=x0+w/n;d+=` Q${R(x0+w/n/2)} ${R(top+(i%2?-3.5:1.5))} ${R(x1)} ${R(top+(i%2?5.5:2.5))}`}d+=` C${x+w/2} ${top+16} ${x+2.4} 38 ${x+2} 47Z`;
   return g(`rotate(${tilt} ${x} 47)`,`<path d="${d}" fill="${col}" stroke="#7a6d45" stroke-width="1" stroke-linejoin="round"/>`+st(`M${x} 46 L${x} ${top+5} M${x-1.5} 46 Q${x-w*.28} ${top+20} ${x-w*.38} ${top+5} M${x+1.5} 46 Q${x+w*.28} ${top+20} ${x+w*.38} ${top+5}`,'#8db07c',.8))}).join(''),
 rosetteDark:()=>rosette(['#3f6e4a','#4f8158','#6a9b70','#2f5838']),
 rosettePale:()=>rosette(['#9fc1a0','#b5d2b2','#cfe2c9','#86a988']),
 rosettePurple:()=>rosette(['#6f4f86','#8a6aa0','#a98bbd','#57396c']),
 zebra:()=>put([[24,46,-52,1],[24,46,52,1],[24,46,-30,1.22],[24,46,30,1.22],[24,46,-10,1.4],[24,46,10,1.4]],`<path d="${P.hav}" fill="#2f5a3c"/>`+[4,8,12,16,20].map(y=>st(`M${R(-3.1*(1-y/27))} ${-y} H${R(3.1*(1-y/27))}`,'#eef0e4',1.1)).join('')),
 chunky:()=>put([[24,46,-70,.9],[24,46,70,.9],[24,46,-36,1.08],[24,46,36,1.08],[24,46,0,1.25]],`<path d="${P.spoon}" fill="#8db66c" stroke="#6a9450" stroke-width=".9"/><path d="M0 0 C2 -4 6 -9 5.5 -15 C5 -19 0 -19.5 0 -19.5Z" fill="#7aa45c"/>`+st('M0 -2 L0 -16','#a9cc8a',.7)),
 paleThick:()=>put([-84,-60,-36,-12,12,36,60,84].map(r=>[24,44,r,1.5]),`<ellipse cx="0" cy="-7" rx="3.2" ry="6" fill="#bcd0c4" stroke="#9db4a6" stroke-width=".6"/><circle cx="0" cy="-12.4" r="1" fill="#e2a7a7"/>`)+put([-44,-15,15,44].map(r=>[24,44,r,1.2]),`<ellipse cx="0" cy="-7" rx="3.2" ry="6" fill="#cddcd2" stroke="#9db4a6" stroke-width=".6"/><circle cx="0" cy="-12.4" r="1" fill="#e2a7a7"/>`),
 cactus:()=>{let o=`<ellipse cx="24" cy="31" rx="15" ry="15.5" fill="#5f8f70"/><path d="M24 15.5 C34 18 37 28 35 40 C33 45 30 46.5 24 46.5Z" fill="#547f63"/>`+st('M24 16 V46 M16 18 Q9.5 31 16 44 M32 18 Q38.5 31 32 44','#4d7a5c',1);
  [[24,20],[24,27],[24,34],[24,41],[16.5,23],[14.6,31],[16.5,39],[31.5,23],[33.4,31],[31.5,39]].forEach(([x,y])=>{for(let k=0;k<8;k++){const a=rad(k*45+10);o+=st(`M${x} ${y} l${R(Math.cos(a)*3.4)} ${R(Math.sin(a)*3.4)}`,'#f4efe0',.55)}o+=st(`M${x} ${y} l${R(1.5)} ${-5}`,'#a8794a',.7)+`<circle cx="${x}" cy="${y}" r=".9" fill="#efe6cf"/>`});
  return o},
 /* herbs */
 basil:()=>st('M24 47 V12','#5d8f3e',1.8)+put([[24,37,-58,1.05],[24,37,58,1.05],[24,25,-50,.9],[24,25,50,.9],[24,14,-25,.62],[24,14,25,.62]],`<path d="${P.basil}" fill="#5ea546"/><path d="M0 0 C-6 -3 -7.5 -12 0 -18Z" fill="#77bb5b"/>`+st('M0 -1 L0 -16','#4b8a38',.7)),
 thaiBasil:()=>st('M24 47 V7','#7b3f6e',1.8)+put([[24,39,-60,1],[24,39,60,1],[24,29,-50,.85],[24,29,50,.85]],`<path d="${P.narrow}" fill="#3f7a3c"/>`+st('M0 -1 L0 -18','#2f5e2f',.7))+[20,16,12,8,5].map((y,i)=>`<ellipse cx="22" cy="${y}" rx="${2.6-i*.25}" ry="1.6" fill="#8a4a9a"/><ellipse cx="26" cy="${y}" rx="${2.6-i*.25}" ry="1.6" fill="#a66cb4"/>`).join(''),
 mint:()=>st('M24 47 V12','#5a8f4a',1.8)+put([[24,37,-60,1],[24,37,60,1],[24,25,-45,.85],[24,25,45,.85],[24,14,-20,.6],[24,14,20,.6]],serrLeaf(17,6,'#4fa36a','#a8d9b3')),
 parsley:()=>st('M24 47 Q20 34 13 22 M24 47 Q24 30 24 14 M24 47 Q29 34 36 22','#5b9440',1.4)+put([[13,22,-35,1],[24,14,0,1.05],[36,22,35,1],[19,34,-62,.6],[29.5,34,62,.6]],`<path d="${P.pars}" fill="#4e9a3c"/>`+st('M0 -1 L0 -14 M0 -5 L-6 -8 M0 -5 L6 -8','#86bf6c',.6)),
 sage:()=>st('M24 47 V38','#7d8f72',1.8)+put([[24,44,-66,.72],[24,44,66,.72],[24,42,-38,1],[24,42,38,1],[24,40,-10,1.08],[24,40,14,1.02]],`<path d="${P.sage}" fill="#94aa8b"/><path d="M0 -22 C6.5 -15 5 -4 0 0Z" fill="#879d7f"/>`+[[-2,-5],[2,-7],[-2.5,-10],[2.2,-12],[-1.8,-15],[1.6,-17],[0,-9],[0,-14]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r=".75" fill="#b8c9b0"/>`).join('')+st('M0 -1 L0 -20','#7c9274',.6)),
 chives:()=>`<path d="M8 46.5 H40" stroke="#9a7a55" stroke-width="2" stroke-linecap="round"/>`+[[10,9,8],[13,14,4],[16,5,11],[19,12,18],[22,8,21],[25,4,24],[28,10,27],[31,6,30],[34,13,35],[37,8,40],[40,15,39]].map(([x,top,tx])=>st(`M${x} 46 Q${x} ${R((46+top)/2)} ${tx} ${top}`,'#5a9a45',1.8)).join('')+[[16,5],[31,6]].map(([x,y])=>Array.from({length:9},(_,i)=>{const a=rad(i*40),d=i%2?3.4:2;return `<circle cx="${R(x+Math.cos(a)*d)}" cy="${R(y+Math.sin(a)*d)}" r="1.5" fill="${i%2?'#b47ccc':'#9b5fb9'}"/>`}).join('')).join(''),
 viet:()=>st('M24 47 Q22 34 25 20 Q27 12 24 4','#8a4a4a',1.6)+[[23.3,38],[24.6,28],[25,18],[24.4,9]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.2" fill="#8a4a4a"/>`).join('')+put([[23.3,38,-62,.95],[24.6,28,58,.9],[25,18,-45,.75],[24.4,9,30,.55]],`<path d="${P.lance}" fill="#5f9a4a"/>`+st('M0 -1 L0 -24','#4b8239',.6)+st('M-2.2 -12 L0 -9.5 L2.2 -12','#6a2d3e',1.4))
};

/* Groups set the tile colour. */
export const GROUPS=[
 ['tropical','Leafy tropicals','#e2ecd4',['alocasiaBQ','alocasiaRachel','philodendron','pothos','peaceLily','dracaena','ficus','peperomia','prayer','mystery']],
 ['fern','Ferns and grassy plants','#d9e8e2',['fern','asparagus','papyrus','spider','soleirolia']],
 ['colour','Colour and flowers','#f7e1e4',['begonia','oxalis','tradescantia','lantana','jasmine','physalis']],
 ['succ','Succulents and cacti','#f4e4c8',['jade','snake','christmas','aloe','bearpaw','coral','rosetteDark','rosettePale','rosettePurple','zebra','chunky','paleThick','cactus']],
 ['herb','Herbs','#eff0c8',['basil','thaiBasil','mint','parsley','sage','chives','viet']]
];
export const tileColour=key=>GROUPS.find(gr=>gr[3].includes(key))?.[2]||'#e2ecd4';

/* Which drawing a plant uses: matched on its id and name. */
const RULES=[
 [/alocasia-bq|alocasia.*b&q|polly/,'alocasiaBQ'],[/alocasia/,'alocasiaRachel'],[/maranta|prayer/,'prayer'],[/philodendron/,'philodendron'],
 [/pothos|epipremnum/,'pothos'],[/peace|spathiphyllum/,'peaceLily'],[/snake|sansevieria|trifasciata/,'snake'],[/dracaena/,'dracaena'],[/ficus|bonsai/,'ficus'],[/peperomia/,'peperomia'],
 [/asparagus/,'asparagus'],[/papyrus|cyperus/,'papyrus'],[/fern|nephrolepis/,'fern'],[/spider|chlorophytum/,'spider'],[/soleirolia|mind-your/,'soleirolia'],
 [/begonia/,'begonia'],[/oxalis/,'oxalis'],[/tradescantia/,'tradescantia'],[/lantana/,'lantana'],[/jasmin/,'jasmine'],[/physalis/,'physalis'],
 [/jade|crassula/,'jade'],[/snake|sansevieria/,'snake'],[/christmas|schlumbergera/,'christmas'],[/aloe/,'aloe'],[/bear ?paw|cotyledon/,'bearpaw'],
 [/coral|euphorbia/,'coral'],[/purple.*rosette|rosette.*purple/,'rosettePurple'],[/pale.*rosette/,'rosettePale'],[/rosette|echeveria/,'rosetteDark'],
 [/zebra|haworthia/,'zebra'],[/chunky/,'chunky'],[/thick-leaf|pale.*thick/,'paleThick'],[/cactus/,'cactus'],
 [/thai/,'thaiBasil'],[/basil/,'basil'],[/mint/,'mint'],[/parsley/,'parsley'],[/\bsage\b/,'sage'],[/chive/,'chives'],[/vietnam|\bviet\b|coriander|persicaria/,'viet']
];
const ART={alocasia:'alocasiaRachel',maranta:'prayer',pothos:'pothos',philo:'philodendron',begonia:'begonia',jade:'jade',papyrus:'papyrus',snake:'snake',tradescantia:'tradescantia',oxalis:'oxalis',soleirolia:'soleirolia',dracaena:'dracaena',fern:'fern',ficus:'ficus',spider:'spider',lantana:'lantana',christmas:'christmas',bearpaw:'bearpaw',aloe:'aloe',succulent:'rosettePale',cactus:'cactus',basil:'basil',thai:'thaiBasil',mint:'mint',chives:'chives',parsley:'parsley',sage:'sage',viet:'viet',coriander:'viet',lettuce:'basil'};
export function iconKey(p){
 if(!p)return 'mystery';
 const text=`${p.id||''} ${p.name||''} ${p.latin||''}`.toLowerCase();
 for(const [re,key] of RULES)if(re.test(text))return key;
 return ART[p.art]||(p.group==='Succulents'?'rosettePale':p.group==='Herbs'?'basil':'mystery');
}
export const plantSvg=(key,cls='plant-svg')=>`<svg class="${cls}" viewBox="0 0 48 48" aria-hidden="true">${(ICONS[key]||ICONS.mystery)()}</svg>`;
/* A plant's icon on its group-coloured tile */
export function plantIcon(p,cls='plant-tile'){
 const key=typeof p==='string'?p:iconKey(p);
 return `<span class="${cls}" data-icon="${key}" style="--tile:${tileColour(key)}">${plantSvg(key)}</span>`;
}
/* Older callers pass an art name such as 'basil' */
export const plantArt=(name='basil')=>plantIcon(ICONS[name]?name:(ART[name]||'basil'),'plant-tile plant-art');
export const plantListIcon=p=>plantIcon(p,'plant-tile plant-list-icon');
