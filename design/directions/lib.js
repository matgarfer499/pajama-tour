// Shared drawings for the three direction mocks: a classical guitar and the player.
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
// Chord box. dots: [string 6..1 -> 1..6 from left, fret]
function chord(name,c,o={}){const {fg='#fff',line=fg,w=60}=o,D={D:[[4,2],[5,3],[6,2]],Em:[[2,2],[3,2]],Am:[[3,2],[4,2],[5,1]],A:[[3,2],[4,2],[5,2]]}[name];
return `<g stroke="${line}" stroke-width="1.4" fill="none">${[0,1,2,3,4,5].map(i=>`<path d="M${i*w/5},0V${w*.96}"/>`).join('')}${[0,1,2,3].map(i=>`<path d="M0,${i*w*.32}H${w}" stroke-width="${i?1.4:4}"/>`).join('')}</g>${D.map(([s,f])=>`<circle cx="${(s-1)*w/5}" cy="${(f-.5)*w*.32}" r="${w*.1}" fill="${c}"/>`).join('')}`}
const ICON={peg:'<path d="M7,2v7a5,5 0 0 0 10,0V2M12,14v8"/>',map:'<path d="M3,19C9,19 5,11 12,11S15,4 21,4"/><circle cx="3.500" cy="19" r="1.800"/><circle cx="20.500" cy="4" r="1.800"/>',song:'<path d="M8,18V5l11,-2v13"/><circle cx="5.500" cy="18" r="2.500"/><circle cx="16.500" cy="16" r="2.500"/>',home:'<path d="M4,20C2,14 4,9 9,9C11,9 11,12 14,13C19,14 21,16 21,20Z"/><path d="M4,16h16"/>'};
const icon=(n,s=26)=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>`;
const nav=()=>`<nav>${[['home','Hoy'],['map','Gira'],['song','Canciones'],['peg','Afinador']].map(([i,t],k)=>`<a class="${k?'':'on'}">${icon(i)}<span>${t}</span></a>`).join('')}</nav>`;
