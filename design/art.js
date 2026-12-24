// Drawings of the prototype: isometric models, the neck, the headstock and the icons. All return SVG text.
// Local guitar coords: origin at the bottom of the body, neck pointing up.
function guitar(o={}){const {top='#E9A94B',side='#B8692B',dark='#3A2018',ink='none',w=0,rose='#D9573F'}=o;
const body='M0,0C-27,0-39,-14-39,-33C-39,-51-26,-53-26,-65C-26,-74-30,-77-30,-85C-30,-96-16,-101 0,-101C16,-101 30,-96 30,-85C30,-77 26,-74 26,-65C26,-53 39,-51 39,-33C39,-14 27,0 0,0Z';
const pegs=[-168,-176,-184].map(y=>`<path d="M-13,${y}h-5M13,${y}h5" stroke="${ink=='none'?'#F6EBD8':ink}" stroke-width="${3+w*.6}" stroke-linecap="round"/><path d="M-13,${y}h-5M13,${y}h5" stroke="#F6EBD8" stroke-width="3" stroke-linecap="round"/>`).join('');
const str=[-4,-2.4,-.8,.8,2.4,4].map(x=>`<path d="M${x*1.3},-27L${x},-160" stroke="#FFF7E6" stroke-width=".6" opacity=".9"/>`).join('');
return `<g stroke="${ink}" stroke-width="${w}" stroke-linejoin="round">${pegs}<path d="${body}" fill="${side}" transform="translate(2.5,2.5)"/><path d="${body}" fill="${top}"/>
<circle cy="-64" r="15" fill="${rose}" stroke="none"/><circle cy="-64" r="11.5" fill="${dark}"/>
<path d="M-7,-73L-6,-161H6L7,-73Z" fill="${dark}"/><path d="M-9,-161L-12,-193Q0,-199 12,-193L9,-161Z" fill="${side}"/>
<path d="M-6,-167L-7,-188M6,-167L7,-188" stroke="${dark}" stroke-width="4" stroke-linecap="round"/>
<path d="M-17,-29h34v7h-34z" fill="${dark}"/></g>${[-84,-95,-108,-121,-134,-147].map(y=>`<path d="M-6.4,${y}H6.4" stroke="#D9C9A8" stroke-width=".9"/>`).join('')}${str}`}
// Player in pajamas, seated, left foot on a footstool, neck pointing up to the viewer's right.
function player(o={}){const {pj='#6CB6C9',pj2='#4E97AC',skin='#E8A77C',hair='#3B2230',slip='#E4572E',ink='none',w=0,pat='',g={},stool='#8A5A3C'}=o;
const limb=(d,c,k)=>`${w?`<path d="${d}" stroke="${ink}" stroke-width="${k+2*w}"/>`:''}<path d="${d}" stroke="${c}" stroke-width="${k}"/>`;
return `<g fill="none" stroke-linecap="round" stroke-linejoin="round">
<path d="M66,176h68v14H66zM74,190l-6,54M126,190l6,54" fill="${stool}" stroke="${ink=='none'?stool:ink}" stroke-width="${w||7}"/>
<path d="M136,232h38v13h-38z" fill="${stool}" stroke="${ink}" stroke-width="${w}"/>
${limb('M84,164C64,168 54,176 50,186L48,228',pj2,25)}${limb('M116,164C136,160 150,166 154,176L155,214',pj,25)}
<path d="M34,246q-2,-15 14,-15q14,0 15,15z" fill="${slip}" stroke="${ink}" stroke-width="${w}"/><path d="M142,232q-1,-15 13,-15q20,2 21,15z" fill="${slip}" stroke="${ink}" stroke-width="${w}"/>
<path d="M66,96Q70,80 88,78H112Q130,80 134,96L130,172H70Z" fill="${pj}" stroke="${ink}" stroke-width="${w}"/>${pat}
<path d="M88,78L100,96L112,78Z" fill="${skin}" stroke="${ink}" stroke-width="${w}"/><path d="M86,76L92,96L100,95ZM114,76L108,96L100,95Z" fill="#fff" stroke="${ink}" stroke-width="${w*.8}"/>
<path d="M92,62v18h16v-18z" fill="${skin}"/>
<path d="M76,40C76,18 124,18 124,42C124,64 114,74 100,74C86,74 76,62 76,40Z" fill="${skin}" stroke="${ink}" stroke-width="${w}"/>
<path d="M73,46C66,26 78,8 98,10C108,2 134,10 130,34Q130,42 125,46Q124,32 112,28Q96,36 82,30Q76,36 76,48Z" fill="${hair}" stroke="${ink}" stroke-width="${w}"/>
<path d="M86,48q4,3.500 8,0M107,48q4,3.500 8,0M95,60q6,5 12,-1" stroke="#3B1F22" stroke-width="2.4"/><path d="M83,55h5M113,55h5" stroke="#E4572E" stroke-width="4" opacity=".35"/>
${limb('M128,98C150,112 164,128 166,124L171,104',pj,21)}
<g transform="translate(66,166) rotate(56)">${guitar({ink,w,...g})}</g>
${limb('M72,98C48,112 34,126 40,138C48,146 70,140 84,136',pj2,21)}
<path d="M88,136q10,-7 18,-2M88,138q11,-2 17,5" stroke="${ink=='none'?skin:ink}" stroke-width="${7+2*w}"/><path d="M88,136q10,-7 18,-2M88,138q11,-2 17,5" stroke="${skin}" stroke-width="7"/>
<path d="M166,98l5,-8M171,100l6,-7M175,103l6,-6" stroke="${ink=='none'?skin:ink}" stroke-width="${5.500+2*w}"/><path d="M166,98l5,-8M171,100l6,-7M175,103l6,-6" stroke="${skin}" stroke-width="5.500"/></g>`}

const PJ=['#5C9DF0','#FF8FA3','#46B5B0','#FFC36B','#B58CFF','#FF8A5C','#7BC97A'];
const hex=(h)=>[16,8,0].map(b=>parseInt(h.slice(1),16)>>b&255);
const toHex=(a)=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const shade=(h,k)=>toHex(hex(h).map(v=>v*k));
// An unlit model keeps its shapes and loses its colour.
const unlit=(h)=>{const [r,g,b]=hex(h),l=(r*.3+g*.6+b*.1)/255;return toHex([52+l*62,38+l*52,104+l*82])};

// An isometric pen: x grows to the lower right, y to the lower left, z up.
function pen(u,ox,oy,lit=true){
  const c=(h)=>lit?h:unlit(h);
  const P=(x,y,z=0)=>[ox+(x-y)*.866*u,oy+(x+y)*.5*u-z*u];
  const poly=(ps,f,e='')=>`<path d="M${ps.map(p=>p.map(v=>v.toFixed(1)).join()).join('L')}Z" fill="${f}" ${e}/>`;
  const box=(x,y,z,a,b,h,col)=>{const k=c(col);return poly([P(x,y+b,z),P(x+a,y+b,z),P(x+a,y+b,z+h),P(x,y+b,z+h)],shade(k,.87))+poly([P(x+a,y,z),P(x+a,y+b,z),P(x+a,y+b,z+h),P(x+a,y,z+h)],shade(k,.7))+poly([P(x,y,z+h),P(x+a,y,z+h),P(x+a,y+b,z+h),P(x,y+b,z+h)],k)};
  const right=(x,z,a,h,f)=>poly([P(x,0,z),P(x+a,0,z),P(x+a,0,z+h),P(x,0,z+h)],c(f));
  const left=(y,z,b,h,f)=>poly([P(0,y,z),P(0,y+b,z),P(0,y+b,z+h),P(0,y,z+h)],c(f));
  const flat=(x,y,a,b,f,z=0)=>poly([P(x,y,z),P(x+a,y,z),P(x+a,y+b,z),P(x,y+b,z)],c(f));
  const disc=(x,y,z,r,f,e='')=>{const [a,b]=P(x,y,z);return `<ellipse cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" rx="${(r*1.2247*u).toFixed(1)}" ry="${(r*.707*u).toFixed(1)}" fill="${c(f)}" ${e}/>`};
  const cyl=(x,y,z,r,h,f)=>{const k=c(f),[a,b]=P(x,y,z),rx=r*1.2247*u,ry=r*.707*u;return `<path d="M${a-rx},${b}v${-h*u}h${2*rx}v${h*u}a${rx},${ry} 0 0 1 ${-2*rx},0z" fill="${shade(k,.8)}"/>`+disc(x,y,z+h,r,f)};
  const floor=(col,edge,h=1.1)=>box(0,0,-h,10,10,h,edge)+flat(0,0,10,10,col);
  const planks=(a,b)=>Array.from({length:10},(_,i)=>flat(0,i,10,1,i%2?a:b)).join('');
  const walls=(l,r,h=6.5,t='#FFD0C4')=>poly([P(0,0,0),P(10,0,0),P(10,0,h),P(0,0,h)],c(r))+poly([P(0,0,0),P(0,10,0),P(0,10,h),P(0,0,h)],c(l))+box(-.4,-.4,h,10.4,.4,.25,t)+box(-.4,0,h,.4,10,.25,t);
  const man=(x,y,z=0,i=0,k=1)=>{if(!lit)return '';const [a,b]=P(x,y,z),s=u*k,p=c(PJ[i%7]);return `<g transform="translate(${a.toFixed(1)},${b.toFixed(1)})"><g class="hop" style="--d:${(i*.37%1).toFixed(2)}s"><path d="M${-.5*s},0V${-.95*s}a${.5*s},${.45*s} 0 0 1 ${s},0V0a${.5*s},${.22*s} 0 0 1 ${-s},0Z" fill="${p}"/><path d="M${-.16*s},${-1.35*s}V${.1*s}M${.2*s},${-1.3*s}V${.1*s}" stroke="#ffffff" stroke-opacity="${lit?.35:.08}" stroke-width="${.12*s}"/><circle cy="${-1.72*s}" r="${.46*s}" fill="${c(['#E8A77C','#C98259','#F3C29B','#8E5A3C'][i%4])}"/><path d="M${-.48*s},${-1.7*s}a${.48*s},${.5*s} 0 0 1 ${.96*s},0q${-.48*s},${-.3*s} ${-.96*s},0Z" fill="${c(['#3B2230','#5B3A22','#1F1830','#A5622E','#2C1F57'][i%5])}"/></g></g>`};
  const lamp=(x,y,z,k=1)=>{const [a,b]=P(x,y,z),s=u/18.5*k;return `${lit?`<circle cx="${a}" cy="${b-24*s}" r="${74*s}" fill="url(#glow)"/>`:''}<path d="M${a},${b}v${-18*s}" stroke="${c('#ffffff')}" stroke-width="${4*s}"/><path d="M${a-15*s},${b-15*s}l${6*s},${-23*s}h${18*s}l${6*s},${23*s}q${-15*s},${7*s} ${-30*s},0z" fill="${c('#FFD27A')}"/>`};
  const wire=(p,q,n,sag,on=n)=>{const [x1,y1]=P(...p),[x2,y2]=P(...q),mx=(x1+x2)/2,my=(y1+y2)/2+sag*u;let g=`<path d="M${x1},${y1}Q${mx},${my} ${x2},${y2}" fill="none" stroke="${c('#FFE9C9')}" stroke-opacity=".6" stroke-width="${Math.max(.8,u*.05)}"/>`;for(let i=1;i<=n;i++){const t=i/(n+1),a=(1-t)**2*x1+2*t*(1-t)*mx+t*t*x2,b=(1-t)**2*y1+2*t*(1-t)*my+t*t*y2+u*.12;g+=(lit?`<circle cx="${a}" cy="${b}" r="${u*.42}" fill="#FFC36B" opacity=".25"/>`:'')+`<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${(u*.19).toFixed(1)}" fill="${lit&&i<=on?'#FFE7AE':unlit('#9A86D8')}"/>`}return g};
  const mus=(x,y,z,k,o={})=>{if(!lit)return '';const [a,b]=P(x,y,z),s=u/18.5*k;return `<g transform="translate(${a-103*s},${b-236*s}) scale(${s})">${player({pj:'#5C9DF0',pj2:'#437FD0',slip:'#FF6F7D',stool:'#6B3B78',g:{rose:'#5B4BD0'},...o})}</g>`};
  return {P,poly,box,right,left,flat,disc,cyl,floor,planks,walls,man,lamp,wire,mus,c,u,lit};
}
const DEFS='<defs><radialGradient id="glow"><stop stop-color="#FFE0A0" stop-opacity=".8"/><stop offset="1" stop-color="#FFE0A0" stop-opacity="0"/></radialGradient><linearGradient id="beam" x1="0" y1="1" x2="0" y2="0"><stop stop-color="#FFE9B8" stop-opacity=".75"/><stop offset="1" stop-color="#FFE9B8" stop-opacity=".05"/></linearGradient><linearGradient id="down" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#FFE9B8" stop-opacity=".8"/><stop offset="1" stop-color="#FFE9B8" stop-opacity=".12"/></linearGradient></defs>';
// Text painted on a wall: 'l' follows the left wall, 'r' the right one.
const onWall=(p,side,inner)=>`<g transform="matrix(.866,${side=='l'?-.5:.5},0,1,${p[0].toFixed(1)},${p[1].toFixed(1)})">${inner}</g>`;

const VENUES={
  cuarto(k,{review=['A','D'],fresh='E',who=1}={}){const {P,box,left,right,poly,flat,c,u}=k,s=u/18.5;let o=box(0,0,-1.1,10,10,1.1,'#D98B62')+k.planks('#E59B6E','#DE9166')+k.walls('#D9728C','#F59BA0');
    o+=left(5.7,2.9,2.7,2.9,'#FFE3D3')+left(5.95,3.15,2.2,2.4,'#2B2A78')+left(6.95,3.15,.22,2.4,'#FFE3D3');{const [a,b]=P(0,7.55,4.7);o+=`<circle cx="${a}" cy="${b}" r="${6*s}" fill="${c('#FFF0BF')}"/>`}
    o+=left(1.5,2.6,3.1,2.9,'#FFF3EA')+`<g data-o="review">${onWall(P(0,4.45,5.35),'l',`<g transform="scale(${s})">${review.map((n,i)=>`<rect x="${1+i*27}" y="4" width="24" height="42" rx="3" fill="${c(CHORD_COL[n]||'#ffffff')}"/><text x="${13+i*27}" y="31" text-anchor="middle" font-family="Any" font-weight="800" font-size="15" fill="#241646">${n}</text>`).join('')}</g>`)}</g>`;
    o+=`<g data-o="fresh">${right(5,2.5,2.9,3.4,CHORD_COL[fresh]||'#FFF3EA')}${onWall(P(5.35,0,5.5),'r',`<g transform="scale(${s*.66})">${miniChord(fresh,'#241646')}</g>`)}</g>`;
    o+=box(.3,5.2,0,4.4,4.5,.9,'#8A4A86')+box(.4,5.3,.9,4.2,4.3,.6,'#FFF3EA')+box(1.9,5.3,1.5,2.75,4.35,.22,'#46B5B0')+box(.6,5.7,1.5,1.1,3.3,.5,'#ffffff')+flat(1.9,6.3,2.75,.7,'#7BD3C6',1.73)+flat(1.9,8,2.75,.7,'#7BD3C6',1.73);
    o+=box(.4,.5,0,1.9,1.9,1.9,'#8A4A86')+k.lamp(1.3,1.4,1.9);
    o+=`<g data-o="song">${box(7.4,.5,0,2.3,3.2,1.7,'#5E3FA0')}${box(7.6,.8,1.7,1.9,2.5,.35,'#FFD27A')}${(()=>{const [a,b]=P(8.5,2,2.06);return `<g transform="translate(${a},${b}) scale(${s})"><ellipse rx="17" ry="9.8" fill="${c('#2C1F57')}"/><ellipse rx="6" ry="3.5" fill="${c('#FF7E79')}"/><path d="M20,-6l-10,8" stroke="${c('#ffffff')}" stroke-width="2.5"/></g>`})()}</g>`;
    o+=k.disc(6.3,6,0,3.6,'#FFD27A')+k.disc(6.3,6,0,2.9,'#FFB35C')+(who?k.mus(6.3,6.1,0,.6):'');return o},
  salon(k){const {box,left,right,P,c}=k;let o=box(0,0,-1.1,10,10,1.1,'#8D6BB8')+k.planks('#C9A27C','#BF9771')+k.walls('#3E8E8C','#58ABA4',6.5,'#CDEBE2');
    o+=right(3.4,2.8,3.6,2.8,'#FFE3D3')+right(3.65,3.05,3.1,2.3,'#F7B267')+left(5.4,2.7,2.6,3,'#FFE3D3')+left(5.65,2.95,2.1,2.5,'#2B2A78');
    o+=box(.5,3,0,2.2,5.6,1.2,'#E8596B')+box(.5,3,1.2,.8,5.6,1.5,'#F2707F')+box(.5,3,1.2,2.2,.7,.7,'#F2707F')+box(.5,7.9,1.2,2.2,.7,.7,'#F2707F');
    o+=k.man(1.9,4.6,1.2,1,1.15)+k.man(1.9,5.9,1.2,3,1.15)+k.man(1.9,7.1,1.2,2,.95);
    o+=k.cyl(1.1,1.2,0,.5,.3,'#5B4330')+k.lamp(1.1,1.2,.3,1.25);o+=k.disc(6.3,5.6,0,3,'#FFD9B0')+k.disc(6.3,5.6,0,2.4,'#F2A46F')+k.cyl(8.9,1.1,0,.55,1,'#F2F0E6')+[[-.3,2],[.25,2.5],[.1,1.7]].map(([d,h])=>k.cyl(8.9+d,1.1-d,1,.35,h*.5,'#4FB06D')).join('')+k.mus(6.4,5.8,0,.5);return o},
  azotea(k,{bulbs=99,crowd=1}={}){const {box,flat,P,c}=k;let o=box(0,0,-3.4,10,10,3.4,'#C96A5B');for(let i=0;i<4;i++)o+=k.poly([P(1+i*2.3,10,-2.6),P(2.2+i*2.3,10,-2.6),P(2.2+i*2.3,10,-1),P(1+i*2.3,10,-1)],c(i%2?'#FFD98A':'#5A3A78'))+k.poly([P(10,1+i*2.3,-2.6),P(10,2.2+i*2.3,-2.6),P(10,2.2+i*2.3,-1),P(10,1+i*2.3,-1)],c(i%2?'#4A2F68':'#F2B96B'));
    o+=flat(0,0,10,10,'#E7B79C')+flat(.5,.5,9,9,'#DDA98D')+box(0,0,0,10,.45,1,'#F1CDB6')+box(0,0,0,.45,10,1,'#F1CDB6');
    o+=box(.9,.9,0,2.6,2.4,3,'#F0E3DA')+k.poly([P(3.5,1.4,0),P(3.5,2.5,0),P(3.5,2.5,2.1),P(3.5,1.4,2.1)],c('#3E8E8C'))+k.cyl(7.9,1.6,0,.15,1.4,'#7D6AA8')+k.cyl(7.9,1.6,1.3,1.05,1.9,'#8FB9D9');
    o+=k.wire([1,8.7,3.9],[4.2,1.2,4.3],0,1.2);{for(const [t,i] of [[.25,0],[.5,1],[.75,3]]){const [a,b]=P(1+3.2*t,8.7-7.5*t,3.6-.95*(1-Math.abs(t-.5)*1.4));const s=k.u/18.5;o+=`<path transform="translate(${a},${b}) scale(${s})" d="M-10,0L-17,10L-11,14L-9,10V28H9V10L11,14L17,10L10,0Q0,6 -10,0Z" fill="${c(PJ[i])}"/>`}}
    o+=box(3.7,3.5,0,4.2,4.2,.55,'#8A5AA8')+k.flat(3.7,3.5,4.2,4.2,'#A06FC0',.55)+k.mus(5.9,5.7,.55,.56);
    if(crowd){const s=[[9,3.6],[9.1,5.1],[9,6.6],[8.9,8.2],[7.4,9],[5.9,9.1],[4.3,9],[2.8,9.1]];o+=s.map(([x,y],i)=>k.man(x,y,0,i,1.05)).join('')}
    o+=box(9.5,.1,0,.3,.3,5.2,'#6B4A9A')+box(.1,9.5,0,.3,.3,5.2,'#6B4A9A')+box(9.5,9.5,0,.3,.3,4.6,'#6B4A9A')+k.wire([9.6,.2,5.2],[.2,9.6,5.2],10,2.1,bulbs)+k.wire([9.6,.2,5.2],[9.6,9.6,4.6],10,1.5,bulbs-10)+k.wire([.2,9.6,5.2],[9.6,9.6,4.6],10,1.5,bulbs-20);return o},
  bar(k){const {box,left,right,P,c}=k;let o=box(0,0,-1.1,10,10,1.1,'#6A3E8E')+k.planks('#7B4A3C','#70422F')+k.walls('#46307C','#553A92',6.5,'#FF8A5C');
    o+=[2.6,4].map(z=>left(2,z,6,.25,'#D98B62')).join('')+Array.from({length:18},(_,i)=>left(2.2+(i%9)*.65,i<9?2.85:4.25,.32,.95,['#7BC97A','#FFC36B','#FF8FA3','#8FD3F0'][i%4])).join('');
    o+=box(1.4,1.4,0,1.5,6.8,2,'#D9663F')+box(1.2,1.2,2,1.9,7.2,.3,'#FFD0A0')+[2.4,4.4,6.4].map((y,i)=>k.cyl(3.9,y,0,.4,1.1,'#FFC36B')+k.man(3.9,y,1.1,i+1,1)).join('');
    o+=box(6.2,.4,0,3.4,3.2,.7,'#FF8A5C')+onWall(P(4.7,0,5),'r',`<text font-family="Any" font-weight="800" font-size="${k.u*1.25}" fill="${c('#FFE7AE')}">BAR</text>`)+k.mus(7.8,2.1,.7,.47)+[[6.4,6.4],[8.4,7.9]].map(([x,y],i)=>k.cyl(x,y,0,.15,1.4,'#D9C2F0')+k.disc(x,y,1.45,.85,'#F2E4FF')+k.man(x+1,y-.9,0,i+4)+k.man(x-.9,y+.9,0,i+2)).join('');return o},
  plaza(k){const {box,disc,cyl,P,c}=k;let o=k.floor('#D9C4E8','#8E78B8')+disc(5,5,0,4.6,'#CBB2DE')+disc(5,5,0,3.6,'#DCC9EA');const tree=(x,y)=>cyl(x,y,0,.18,1.4,'#7A5038')+cyl(x,y,1.3,1,1.2,'#3FA07A')+cyl(x,y,2.3,.7,1,'#57BC8E');
    o+=tree(1.3,1.3)+tree(8.7,1.2)+tree(1.2,8.7)+cyl(4.6,4.6,0,2.4,.8,'#FF9E7A')+[[3,3.4],[6.2,3]].map(([x,y])=>cyl(x,y,.8,.12,4.6,'#FFF3EA')).join('')+[[2.9,6.1],[6.2,6.1]].map(([x,y])=>cyl(x,y,.8,.12,4.6,'#FFF3EA')).join('')+k.mus(4.7,4.7,.8,.36);
    {const [a,b]=P(4.6,4.6,5.6),w=2.7*1.2247*k.u,h=2.7*.707*k.u;o+=disc(4.6,4.6,5.5,2.7,'#C2506A')+`<path d="M${a-w},${b+k.u*.1}Q${a-w*.3},${b-h*.9} ${a},${b-k.u*2.3}Q${a+w*.3},${b-h*.9} ${a+w},${b+k.u*.1}A${w},${h} 0 0 1 ${a-w},${b+k.u*.1}Z" fill="${c('#E8596B')}"/>`}
    o+=[[8.6,4],[9,5.6],[8.2,7],[7.1,8.3],[5.4,8.9],[3.6,8.8],[9.2,7.7],[8.3,9.1]].map(([x,y],i)=>k.man(x,y,0,i)).join('');return o},
  teatro(k){const {box,left,right,P,c}=k;let o=box(0,0,-1.1,10,10,1.1,'#7A2E4A')+k.planks('#A3455C','#983D54')+k.walls('#7A2E4A','#A33B52',7.5,'#FFC36B');
    o+=box(.2,.2,0,9.6,3.2,1.2,'#D9985F')+Array.from({length:12},(_,i)=>right(.3+i*.8,1.2,.8,6,i%2?'#E0594B':'#C8433A')).join('')+left(.2,1.2,3.1,6,'#B23A3A')+right(.3,6.3,9.6,1,'#FFC36B')+k.mus(4.9,2,1.2,.46);
    for(let r=0;r<4;r++){o+=Array.from({length:7},(_,i)=>k.man(1.1+i*1.3,4.9+r*1.4,.2,i+r*3,.95)).join('')+box(.4,5.1+r*1.4,0,9.2,.45,.95,'#E8596B')}return o},
  festival(k){const {box,P,c}=k;let o=k.floor('#5FAE86','#3C7D66')+[[1,8.6,'#FFC36B'],[2.6,9.1,'#FF8FA3']].map(([x,y,f])=>k.poly([P(x-.9,y+.5),P(x+.9,y+.5),P(x,y,1.7)],c(f))).join('');
    o+=box(.5,.5,0,8.6,3.2,1.1,'#5B4BD0')+box(.5,.5,1.1,.35,.35,6.6,'#D5CAF5')+box(8.7,.5,1.1,.35,.35,6.6,'#D5CAF5')+k.poly([P(.9,.6,1.1),P(8.7,.6,1.1),P(8.7,.6,7.6),P(.9,.6,7.6)],c('#33265F'))+Array.from({length:5},(_,i)=>k.poly([P(1.4+i*1.5,.6,5.2),P(2.3+i*1.5,.6,5.2),P(2.3+i*1.5,.6,2+(i%3)),P(1.4+i*1.5,.6,2+(i%3))],c(PJ[i]))).join('');
    o+=k.mus(5,2.3,1.1,.36)+box(.2,3.3,0,1.2,1,3,'#3A2A6E')+box(8.5,3.3,0,1.2,1,3,'#3A2A6E')+box(.3,.3,7.7,9.2,2.2,.45,'#8F7BE0');for(let i=0;i<30;i++)o+=k.man(1+(i%6)*1.55+(i%2)*.3,5+Math.floor(i/6)*1.02,0,i,.92);return o},
  estadio(k){const {disc,cyl,P,c,u}=k;let o=cyl(5,5,-1,6.6,2.6,'#6E55C8')+disc(5,5,1.6,6.6,'#8F7BE0');const ring=(r,z,n,off)=>{let g='';for(let i=0;i<n;i++){const t=i/n*6.283+off,[a,b]=P(5+Math.cos(t)*r,5+Math.sin(t)*r,z);g+=`<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${(u*.2).toFixed(1)}" fill="${c([...PJ,'#FFF3EA'][i%8])}"/>`}return g};
    o+=ring(6.2,1.7,60,0)+disc(5,5,1.1,5.8,'#7A64D6')+ring(5.45,1.15,54,.05)+disc(5,5,.6,5.05,'#6A54C4')+ring(4.75,.65,46,0)+disc(5,5,0,4.3,'#4FA97F')+disc(5,5,0,3.6,'#5FBF8F');
    o+=[[-1.2,5],[5,-1.2]].map(([x,y])=>{const [a,b]=P(x,y,1);return `<path d="M${a},${b}v${-u*5}" stroke="${c('#D5CAF5')}" stroke-width="${u*.25}"/><rect x="${a-u}" y="${b-u*6.1}" width="${u*2}" height="${u*1.2}" rx="${u*.2}" fill="${c('#FFF0BF')}"/>`}).join('');
    o+=cyl(4.6,4.6,0,1.7,.7,'#FF9E7A')+k.mus(4.6,4.7,.7,.4);for(let i=0;i<22;i++){const t=-.9+i*.17;o+=k.man(4.9+Math.cos(t)*(2.6+(i%2)*.8),4.9+Math.sin(t)*(2.6+(i%2)*.8),0,i,.7)}return o}
};
const TALL={azotea:5.4,teatro:7.6,festival:8.2,estadio:6.6,plaza:7.4};
const venueSvg=(id,{lit=true,opt={},cls='',extra='',u=18.5}={})=>{const top=(TALL[id]||6.9)*u+8,k=pen(u,175,top,lit),h=top+10*u+(id=='azotea'?3.6:1.3)*u+4;return `<svg class="${cls}" viewBox="0 0 350 ${h.toFixed(0)}" aria-hidden="true">${DEFS}${VENUES[id](k,opt)}${extra}</svg>`};

// Chords. dots: [string 6th..1st as 1..6, fret, finger]; mute: strings not played.
const CHORD_COL={Em:'#A99BFF',Am:'#6DB6FF',A:'#FF7F87',D:'#FF9F4A',E:'#3CCBB3',C:'#FFD24D',G:'#8BD468',Dm:'#D59BF2',F:'#F78BC4',Bm:'#A9B7D6'};
const SHAPES={E:[[4,1,1],[2,2,2],[3,2,3]],A:[[3,2,1],[4,2,2],[5,2,3]],D:[[4,2,1],[6,2,2],[5,3,3]],Em:[[2,2,2],[3,2,3]],Am:[[5,1,1],[3,2,2],[4,2,3]],C:[[5,1,1],[3,2,2],[2,3,3]],G:[[2,2,1],[1,3,2],[6,3,3]],Dm:[[6,1,1],[4,2,2],[5,3,3]],Fmaj7:[[5,1,1],[4,2,2],[3,3,3]],E7:[[4,1,1],[2,2,2]],A7:[[3,2,2],[5,2,3]],D7:[[5,1,1],[4,2,2],[6,2,3]],G7:[[6,1,1],[2,2,2],[1,3,3]],C7:[[5,1,1],[3,2,2],[2,3,3],[4,3,4]],B7:[[3,1,1],[2,2,2],[4,2,3],[6,2,4]],Cadd9:[[3,2,1],[2,3,2],[5,3,3],[6,3,4]],Asus2:[[3,2,1],[4,2,2]],Dsus4:[[4,2,1],[5,3,3],[6,3,4]],'G/B':[[2,2,1],[5,3,3],[6,3,4]],'D/F#':[[1,2,1],[4,2,2],[6,2,3],[5,3,4]],'C/E':[[5,1,1],[3,2,2],[2,3,3]],'Am/G':[[5,1,1],[3,2,2],[4,2,3],[1,3,4]]};
const MUTE={A:[1],Asus2:[1],A7:[1],Am:[1],D:[1,2],Dm:[1,2],D7:[1,2],Dsus4:[1,2],C:[1],C7:[1],Cadd9:[1],Fmaj7:[1,2],B7:[1],'G/B':[1]};
const OPEN=[40,45,50,55,59,64];
const ROOTS=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'],FLAT={Db:'C#',Eb:'D#',Gb:'F#',Ab:'G#',Bb:'A#'};
const splitChord=(n)=>{const m=/^([A-G][#b]?)([^/]*)(?:\/(.+))?$/.exec(n)||[];return {root:FLAT[m[1]]||m[1],q:m[2]||'',bass:m[3]}};
// A shape for any chord: the open one when there is one, else a barre moved up the neck.
function shape(n){const {root,q}=splitChord(n);if(SHAPES[n])return {dots:SHAPES[n],mute:MUTE[n]||[],base:1};if(SHAPES[root+q])return {dots:SHAPES[root+q],mute:MUTE[root+q]||[],base:1};
  const minor=/^m(?!aj)/.test(q),i=ROOTS.indexOf(root);if(i<0)return null;if(q&&!minor&&SHAPES[root])return {dots:SHAPES[root],mute:MUTE[root]||[],base:1};
  const e=(i-4+12)%12,a=(i-9+12)%12;const [f,s]=e&&(e<=a||!a)?[e,'E']:[a||12,'A'];
  return {bar:f,base:f,mute:s=='E'?[]:[1],dots:s=='E'?[[1,f,1],[2,f+2,3],[3,f+2,4],...(minor?[]:[[4,f+1,2]])]:minor?[[2,f,1],[3,f+2,3],[4,f+2,4],[5,f+1,2]]:[[2,f,1],[3,f+2,2],[4,f+2,3],[5,f+2,4]]}}
const notesOf=(n)=>{const s=shape(n);if(!s)return [];return OPEN.map((m,i)=>s.mute.includes(i+1)?null:m+Math.max(s.bar&&!(s.mute.includes(i+1))?s.bar:0,...s.dots.filter(d=>d[0]==i+1).map(d=>d[1]),0))};
const colOf=(n)=>{const {root,q}=splitChord(n);return CHORD_COL[root+(/^m(?!aj)/.test(q)?'m':'')]||'#D9CDF6'};
function miniChord(n,ink='#241646',w=60){const s=shape(n);if(!s)return '';const r=w/5,h=w*.3;return `${[1,2,3,4,5,6].map(i=>s.mute.includes(i)?`<path d="M${(i-1)*r-2.500},-10l5,5m0,-5l-5,5" stroke="${ink}" stroke-width="1.700"/>`:s.bar||s.dots.some(d=>d[0]==i)?"":`<circle cx="${(i-1)*r}" cy="-7.500" r="2.500" fill="none" stroke="${ink}" stroke-width="1.500"/>`).join("")}<path d="${[0,1,2,3,4,5].map(i=>`M${i*r},0V${h*3.4}`).join('')}${[1,2,3].map(i=>`M0,${i*h}H${w}`).join('')}" stroke="${ink}" stroke-width="1.8" opacity=".75"/><path d="M-1,0H${w+1}" stroke="${ink}" stroke-width="${s.base>1?1.8:5}"/>${s.bar?`<path d="M${(s.dots[0][0]-1)*r},${h*.5}H${w}" stroke="${ink}" stroke-width="${w*.17}" stroke-linecap="round"/>`:''}${s.dots.map(([a,f])=>`<circle cx="${(a-1)*r}" cy="${(f-s.base+.6)*h}" r="${w*.105}" fill="${ink}"/>`).join('')}`}

// The neck seen from the front, nut at the top. Finger dots are kept in the DOM so they can travel between chords.
const NK={x0:46,dx:29,y0:54,fh:62};
function neck(id,frets=4,mode=0){const {x0,dx,y0,fh}=NK,W=x0*2+dx*5,H=y0+fh*frets+18;return `<svg class="neck" id="${id}" viewBox="${mode==1?`8 12 ${W-16} ${H-14}`:`0 0 ${W} ${H}`}" preserveAspectRatio="xMidY${mode==1?'Min':'Mid'} meet" role="img"><path d="M${x0-19},${y0}h${dx*5+38}l5,${fh*frets+18}h${-(dx*5+48)}z" fill="#2A1A3E"/><path d="M${x0-17},${y0}h${dx*5+34}l4,${fh*frets+18}h${-(dx*5+42)}z" fill="#5B3550"/><g class="nut"><path d="M${x0-19},${y0-9}h${dx*5+38}v11h${-(dx*5+38)}z" fill="#FFF3E0"/></g>${Array.from({length:frets},(_,i)=>`<path d="M${x0-18},${y0+fh*(i+1)}h${dx*5+36}" stroke="#D9C2A8" stroke-width="3.5"/>`).join('')}<g class="capo"><rect x="${x0-25}" y="${y0-15}" width="${dx*5+50}" height="21" rx="9" fill="#FFC36B"/></g>${mode==2?`<text class="ed" x="${x0}" y="14" text-anchor="middle">6ª</text><text class="ed" x="${x0+dx*5}" y="14" text-anchor="middle">1ª</text>`:""}<text class="base" x="17" y="${y0+fh*.6}" text-anchor="middle"></text>${[3,2.7,2.4,2.5,2.1,1.8].map((w,i)=>`<g class="str" data-s="${i+1}"><path d="M${x0+i*dx},${y0-9}V${H}" stroke="${i<3?'#E9D7C3':'#FFFDF5'}" stroke-width="${w}"/><path class="hit" d="M${x0+i*dx},${y0-9}V${H}" stroke="transparent" stroke-width="27"/></g><g class="om" data-s="${i+1}"><circle class="o" cx="${x0+i*dx}" cy="${y0-25}" r="6.5"/><path class="x" d="M${x0+i*dx-5},${y0-30}l10,10m0,-10l-10,10"/></g>`).join('')}<rect class="bar" x="${x0-14}" y="${y0+fh*.64-14}" width="${dx*5+28}" height="28" rx="14"/>${[1,2,3,4].map(f=>`<g class="dot off" data-f="${f}"><circle r="15.5"/><text y="6.5" text-anchor="middle">${f}</text></g>`).join('')}</svg>`}
function setNeck(el,n,{only,capo=0}={}){const s=shape(n);if(!el||!s)return;const {x0,dx,y0,fh}=NK;el.style.setProperty('--c',colOf(n));el.setAttribute('aria-label','Acorde '+n);
  el.querySelectorAll('.dot').forEach(d=>{const p=s.dots.find(q=>q[2]==d.dataset.f);d.classList.toggle('off',!p||(!!only&&only!=p[2]));if(p)d.style.transform=`translate(${x0+(p[0]-1)*dx}px,${y0+(p[1]-s.base+.64)*fh}px)`});el.querySelector('.capo').style.opacity=capo?1:0;
  el.querySelector('.bar').classList.toggle('on',!!s.bar);el.querySelector('.nut').style.opacity=s.base>1?.15:1;el.querySelector('.base').textContent=s.base>1?s.base+'º':'';
  el.querySelectorAll('.om').forEach(m=>{const i=+m.dataset.s;m.dataset.k=s.mute.includes(i)?'x':s.bar||s.dots.some(d=>d[0]==i)?'':'o'})}

// Stage light, 24x26, lens up. lit is a class so it can change without redrawing.
const can=(x,y,rot=0,cls='')=>`<g class="can ${cls}" transform="translate(${x},${y}) rotate(${rot})"><path d="M-9,14V5M9,14V5M-11,15h22" stroke="#8D79CF" stroke-width="3" stroke-linecap="round"/><path d="M-8,-4L-6,10Q0,14 6,10L8,-4Z" class="shell"/><ellipse cy="-4" rx="8.5" ry="4" class="lens"/></g>`;

// Slotted headstock of a classical guitar with its six machines, for the tuner.
const PEGS=[{s:6,x:-1,y:232},{s:5,x:-1,y:166},{s:4,x:-1,y:100},{s:3,x:1,y:100},{s:2,x:1,y:166},{s:1,x:1,y:232}];
function headstock(){const nx=[-31,-19,-7,7,19,31];let o=`<path d="M-52,300L-72,60Q-70,38 -40,34Q0,14 40,34Q70,38 72,60L52,300Z" fill="#6E3A2A" transform="translate(7,6)"/><path d="M-52,300L-72,60Q-70,38 -40,34Q0,14 40,34Q70,38 72,60L52,300Z" fill="#B96F43"/><path d="M-26,40Q0,28 26,40" stroke="#D99762" stroke-width="5" fill="none" stroke-linecap="round"/>
<rect x="-50" y="68" width="32" height="196" rx="16" fill="#3A1D2C"/><rect x="18" y="68" width="32" height="196" rx="16" fill="#3A1D2C"/><path d="M-46,320h92v140h-92z" fill="#5B3550"/><path d="M-49,304h98v15h-98z" fill="#FFF3E0"/><path d="M-46,404h92" stroke="#D9C2A8" stroke-width="4"/>`;
  o+=PEGS.map(p=>`<g class="peg" data-s="${p.s}"><path d="M${p.x*18},${p.y}H${p.x*84}" stroke="#F0E2C8" stroke-width="13"/><path d="M${p.x*58},${p.y}H${p.x*92}" stroke="#D3B36C" stroke-width="7"/><circle cx="${p.x*74}" cy="${p.y}" r="9" fill="#D3B36C"/><path d="M${p.x*74-5},${p.y-5}l10,10m0,-10l-10,10" stroke="#8F6F35" stroke-width="2"/><g class="knob" style="transform-origin:${p.x*108}px ${p.y}px"><rect x="${p.x*108-18}" y="${p.y-19}" width="36" height="38" rx="15"/></g><text x="${p.x*108}" y="${p.y+6.5}" text-anchor="middle">${['','E','B','G','D','A','E'][p.s]}</text><text class="ord" x="${p.x*146}" y="${p.y+5}" text-anchor="middle">${p.s}ª</text><g class="turnh" transform="translate(${p.x*108},${p.y})"><path d="M-21,-25q21,-15 42,0M-21,25q21,15 42,0" fill="none" stroke="#FFE7AE" stroke-width="3.500" stroke-linecap="round"/><path d="M21,-25l-9,-1M21,-25l-2,-9M-21,25l9,1M-21,25l2,9" stroke="#FFE7AE" stroke-width="3.500" stroke-linecap="round"/></g><rect class="hit" x="${p.x<0?-134:20}" y="${p.y-32}" width="114" height="64" fill="transparent"/></g>`).join('');
  o+=PEGS.map(p=>{const i=6-p.s,x=nx[i],tx=p.x*(34+(p.y==232?-7:p.y==100?7:0));return `<path class="hs" data-s="${p.s}" d="M${x},460V310L${tx},${p.y}" stroke-width="${[0,1.8,2.1,2.5,2.5,2.9,3.4][p.s]}"/>`}).join('');return o}

const IC={
  hoy:'<g transform="rotate(42 12 12)"><path class="f" d="M12,22.5C7.500,22.500 5.800,20 6.200,17.200C6.500,15.200 8.200,15 8.200,13.600C8.200,12.600 7.300,12 7.700,10.700C8.200,9 10,8.600 12,8.600S15.800,9 16.300,10.700C16.700,12 15.800,12.600 15.800,13.600C15.800,15 17.500,15.200 17.800,17.200C18.200,20 16.500,22.500 12,22.500Z"/><path d="M12,8.600V1M10.300,1.200h3.400M10.200,19h3.600"/><circle cx="12" cy="14" r="1.500"/></g>',
  gira:'<path class="f" d="M9.500,2.500h5l.6,6c2.700,.7 3.200,2.700 2.300,4.500c2.600,1.500 2.400,8.500 -5.400,8.500s-8,-7 -5.400,-8.500c-.9,-1.800 -.4,-3.800 2.300,-4.500z"/><path d="M17.900,12.200h2.300v3.600h-1.400M12,13.700l.9,1.900 2,.2 -1.500,1.400 .4,2 -1.800,-1 -1.800,1 .4,-2 -1.500,-1.400 2,-.2z"/>',
  canciones:'<path class="f" d="M4.500,3h11l4,4v14h-15z"/><path d="M8,12h8M8,17h5"/><circle cx="9" cy="8.500" r="1.300" fill="currentColor"/><circle cx="14" cy="8.500" r="1.300" fill="currentColor"/>',
  afinador:'<path class="f" d="M8.500,22.500V18L7,4.500Q12,1.500 17,4.500L15.500,18V22.500"/><path d="M10.300,7v7M13.700,7v7M7.200,6.500H3.500M7.600,10.500H3.500M8,14.500H3.500M16.800,6.500h3.700M16.400,10.500h4.100M16,14.500h4.500M8.500,18h7"/>',
  play:'<path d="M8,4.500v15l11.500,-7.500z" fill="currentColor"/>',pause:'<path d="M8,5v14M16,5v14" stroke-width="4"/>',x:'<path d="M6,6l12,12M18,6L6,18"/>',back:'<path d="M15,5l-7,7 7,7"/>',plus:'<path d="M12,5v14M5,12h14"/>',minus:'<path d="M5,12h14"/>',check:'<path d="M5,12.500l4.500,4.500L19,7"/>',
  loop:'<path d="M5,10a7,6 0 0 1 12.500,-2.500M19,14a7,6 0 0 1 -12.500,2.500M18,3.500v4.500h-4.500M6,20.500v-4.500h4.500"/>',
  capo:'<path d="M7,2v20M11,2v20M15,2v20" opacity=".55" stroke-width="1.500"/><path d="M3.500,9.500h17v5h-17z" class="f"/><path d="M20.500,12h2"/>',
  metro:'<path class="f" d="M8.500,3h7l3.500,18h-14z"/><path d="M12,17L18,6M7,17h10"/>',ear:'<path d="M7,10a5.500,5.500 0 1 1 10,3c-1.500,2 -2.500,2.500 -2.500,4.500a3,3 0 0 1 -5.500,1.500M10,10a2.500,2.500 0 1 1 3.500,2.300"/>',
  finger:'<path class="f" d="M8,22V9a4,4 0 0 1 8,0V22"/><path d="M7,12l10,-3.500M7.500,16.500l9.500,-3.500" /><path d="M10.500,7.500q1.500,-1.200 3,0"/>',
  gear:'<circle class="f" cx="9.500" cy="12" r="5"/><circle cx="9.500" cy="12" r="1.300"/><path d="M9.500,4.500v2.500M9.500,17v2.500M2,12h2.500M4.200,6.700l1.800,1.800M4.200,17.300l1.800,-1.800M14.500,12h3"/><rect class="f" x="17.500" y="8" width="4" height="8" rx="2"/>',
  search:'<circle cx="10.500" cy="10.500" r="6"/><path d="M15,15l5.500,5.500"/>',mic:'<rect x="9" y="3" width="6" height="11" rx="3" class="f"/><path d="M5.500,11.500a6.500,6.500 0 0 0 13,0M12,18v3.500"/>',nomic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500,11.500a6.500,6.500 0 0 0 13,0M12,18v3.500M4,3l16,18"/>',sound:'<path class="f" d="M4,9.500h3.500L12,5.500v13l-4.500,-4H4z"/><path d="M15.500,9a4.500,4.500 0 0 1 0,6M18,6.500a8,8 0 0 1 0,11"/>',star:'<path d="M12,2.500l2.900,6.100 6.600,.9 -4.800,4.600 1.200,6.600L12,17.500l-5.900,3.200 1.200,-6.600L2.500,9.500l6.600,-.9z" fill="currentColor"/>',link:'<path d="M9,5H5v14h14v-4M13,4h7v7M20,4l-9,9"/>'};
const icon=(n,s=24)=>`<svg class="i" viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true">${IC[n]}</svg>`;

// A longer neck with the capo in its fret.
const neckCapo=(f)=>{const h=30,n=Math.max(5,f+1);return `<svg viewBox="0 0 200 ${n*h+24}" style="width:100%;height:100%"><path d="M40,10h120l5,${n*h+14}H35z" fill="#5B3550"/><path d="M38,6h124v9H38z" fill="#FFF3E0"/>${Array.from({length:n},(_,i)=>`<path d="M38,${15+(i+1)*h}h124" stroke="#D9C2A8" stroke-width="3"/><text x="24" y="${15+i*h+h*.66}" text-anchor="middle" font-family="Han" font-weight="700" font-size="13" fill="${i+1==f?'#FFC36B':'#B9A9EA'}">${i+1}</text>`).join('')}${[0,1,2,3,4,5].map(i=>`<path d="M${50+i*20},8V${n*h+24}" stroke="#FFF7E6" stroke-width="${2.600-i*.25}"/>`).join('')}<rect x="30" y="${15+f*h-19}" width="146" height="15" rx="7" fill="#FFC36B"/><path d="M172,${15+f*h-11}q18,2 14,20" stroke="#D3933C" stroke-width="7" fill="none" stroke-linecap="round"/></svg>`};
