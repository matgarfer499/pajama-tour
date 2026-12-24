// Song logic of the prototype: paste parser, transposition, capo and the three versions. Every song here is invented.
const LATIN={DO:'C',RE:'D',MI:'E',FA:'F',SOL:'G',LA:'A',SI:'B'},SPANISH={C:'Do',D:'Re',E:'Mi',F:'Fa',G:'Sol',A:'La',B:'Si'};
const QUAL='(?:maj7|maj9|maj|min|mM7|m7b5|m7|m9|m6|m|dim7?|aug|\\+|sus[24]?|add9|7sus4|13|11|9|7|6|5)?(?:\\((?:9|b5|#5)\\))?';
const TOKEN=new RegExp(`^(DO|RE|MI|FA|SOL|LA|SI|Do|Re|Mi|Fa|Sol|La|Si|[A-G])([#b]?)(${QUAL})(?:/(DO|RE|MI|FA|SOL|LA|SI|Do|Re|Mi|Fa|Sol|La|Si|[A-G])([#b]?))?$`);
function readChord(t){const m=TOKEN.exec(t);if(!m)return null;const n=(r)=>LATIN[r.toUpperCase()]||r;return n(m[1])+m[2]+m[3].replace(/^min/,'m')+(m[4]?'/'+n(m[4])+m[5]:'')}
const spanish=(c)=>c.replace(/^[A-G]/,r=>SPANISH[r]).replace(/\/([A-G])/,(_,r)=>'/'+SPANISH[r]);
const isWord=(t)=>/^(La|Si|Mi|Sol|Do|Re|Fa|A|E)$/.test(t);
// A line is chords or lyrics as a whole: "La", "Si" and "A" are words too. 'doubt' marks a line the owner should check.
function lineKind(line,next){const t=line.trim().split(/\s+/).filter(x=>!/^[|.\-x\d]+$/.test(x)||/^\d+$/.test(x));if(!line.trim())return {k:'blank'};
  if(/^\s*[\[(]?(intro|estrofa|estribillo|puente|solo|final|coro|verso)\b[^\]\n]{0,12}[\])]?:?\s*$/i.test(line))return {k:'section'};
  const hits=t.filter(readChord).length;if(!t.length||hits/t.length<.6)return {k:'lyric'};
  const words=t.every(isWord)||t.every(x=>isWord(x[0]+x.slice(1).toLowerCase())&&x!=x.toUpperCase());
  return {k:'chords',doubt:hits<t.length||(words&&t.length>1&&new Set(t).size==1)}}
const PRO=/\[([^\]]+)\]/g;
function parseSong(text){const src=text.replace(/\t/g,'    ').replace(/\r/g,'').split('\n'),out=[],bad=[];let sec={name:'Canción',lines:[]};out.push(sec);
  const pushLyric=(segs,x={})=>sec.lines.push({segs,...x});
  for(let i=0;i<src.length;i++){const line=src[i];const inl=[...line.matchAll(PRO)].filter(m=>readChord(m[1]));
    if(inl.length){const segs=[];const head=line.slice(0,inl[0].index);if(head.trim())segs.push({c:null,t:head});inl.forEach((m,j)=>segs.push({c:readChord(m[1]),t:line.slice(m.index+m[0].length,inl[j+1]?.index)}));pushLyric(segs);continue}
    const kind=lineKind(line);if(kind.k=='blank')continue;
    if(kind.k=='section'){sec={name:line.replace(/[\[\]():]/g,'').trim().replace(/^./,c=>c.toUpperCase()).replace(/(.)(.*)/,(_,a,b)=>a+b.toLowerCase()),lines:[]};out.push(sec);continue}
    if(kind.k=='lyric'){pushLyric([{c:null,t:line.trim()}]);continue}
    const toks=[...line.matchAll(/\S+/g)].map(m=>({at:m.index,raw:m[0],c:readChord(m[0])})).filter(t=>!/^[|\-.]+$/.test(t.raw));toks.filter(t=>!t.c).forEach(t=>bad.push(t.raw));
    const nx=src[i+1]??'';const pair=nx.trim()&&lineKind(nx).k=='lyric'&&!PRO.test(nx);PRO.lastIndex=0;
    if(!pair){pushLyric(toks.map(t=>({c:t.c||'?',raw:t.raw,t:''})),{doubt:kind.doubt,raw:line});continue}
    const segs=[];if(toks[0].at>0&&nx.slice(0,toks[0].at).trim())segs.push({c:null,t:nx.slice(0,toks[0].at)});
    toks.forEach((t,j)=>segs.push({c:t.c||'?',raw:t.raw,t:nx.slice(t.at,toks[j+1]?.at)}));pushLyric(segs,{doubt:kind.doubt,raw:line});i++}
  const sections=out.filter(s=>s.lines.length);return {sections,bad,chords:chordsOf({sections})}}
const chordsOf=(s)=>[...new Set(s.sections.flatMap(x=>x.lines.flatMap(l=>l.segs.map(g=>g.c))).filter(c=>c&&c!='?'))];
const NOTE=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'],FL={Db:'C#',Eb:'D#',Gb:'F#',Ab:'G#',Bb:'A#',Cb:'B',Fb:'E','E#':'F','B#':'C'};
const shiftNote=(r,n)=>NOTE[(NOTE.indexOf(FL[r]||r)+n+120)%12];
const transpose=(c,n)=>!n||!c||c=='?'?c:c.replace(/^([A-G][#b]?)/,(_,r)=>shiftNote(r,n)).replace(/\/([A-G][#b]?)$/,(_,r)=>'/'+shiftNote(r,n));
const plain=(c)=>{const m=/^([A-G][#b]?)(m(?!aj))?/.exec(c);return m?m[1]+(m[2]||''):c};
const OPENS=['E','A','D','Em','Am','C','G','Dm'];
// Frets 0-7: the one with most open chords already learned wins, then fewest barres; on a tie, the lowest fret.
function bestCapo(chords,known){const cs=[...new Set(chords.map(plain))];let best={fret:0,score:-1};for(let f=0;f<8;f++){const s=cs.map(c=>transpose(c,-f)),score=s.filter(c=>known.includes(c)&&OPENS.includes(c)).length*100+s.filter(c=>OPENS.includes(c)).length;if(score>best.score)best={fret:f,score}}return best.fret}
function version(song,level,known){const all=chordsOf(song);if(level==3)return {capo:song.capo||0,map:(c)=>c,tempo:1,strum:'Patrón completo, con bajos'};
  if(level==2)return {capo:song.capo||0,map:(c)=>c=='F'?'Fmaj7':c.replace(/\/.+$/,''),tempo:.85,strum:'Abajo, abajo-arriba'};
  const capo=song.capo||bestCapo(all,known);return {capo,map:(c)=>{const p=transpose(plain(c),song.capo?0:-capo);return p=='F'?'Fmaj7':p},tempo:.65,strum:'Un rasgueo por compás'}}
const versionChords=(song,v)=>[...new Set(chordsOf(song).map(v.map))];
const missing=(song,known)=>{const v=version(song,1,known);return versionChords(song,v).filter(c=>!known.includes(c))};

const pro=(t)=>parseSong(t).sections;
const SONGS=[
 {id:'vals',title:'Vals del ascensor',artist:'Los del Quinto',bpm:96,beats:3,art:'lift',stars:1,sections:pro(`Estrofa
[A]Subo al quinto en [D]zapatillas
[A]con la guitarra a la [E]espalda
[A]el vecino lleva [D]flores
[E]y el ascensor no a[A]rranca
Estribillo
[D]Baila, baila, [A]cable y polea
[E]que esta noche no hay es[A]calera
[D]baila, baila, [A]piso por piso
[E]hasta el sol de la azo[A]tea
Estrofa 2
[A]En el tercero hay un [D]perro
[A]que aúlla cuando de[E]safino
[A]en el cuarto apagan [D]luces
[E]y en el quinto pongo [A]vino`)},
 {id:'nevera',title:'La nevera canta bajito',artist:'Hielo Seco',bpm:80,beats:4,art:'fridge',stars:2,sections:pro(`Estrofa
[Em]La nevera canta ba[Am]jito
[Em]una nota que no sé [Am]cuál
Estribillo
[Am]Mmm, dice, y yo le con[Em]testo
[Am]mmm, y dormimos i[Em]gual`)},
 {id:'calcetines',title:'Calcetines de domingo',artist:'Marta y los Dispares',bpm:88,beats:4,art:'sock',stars:0,sections:pro(`Estrofa
[A]Uno a rayas y otro [D]verde
[A]así salgo yo a de[D]sayunar
Estribillo
[D]Domingo sin pare[A]ja
[D]nadie los va a ca[A]sar`)}];
const WISHES=[{id:'luna',title:'Luna de microondas',artist:'Tres Minutos',art:'moon',need:['G','D','Em']},{id:'gato',title:'El gato del tercero',artist:'Portal B',art:'cat',need:['G','D','C']},{id:'carta',title:'Carta a mi despertador',artist:'Cinco Más',art:'clock',need:['Am','G','E']},{id:'lluvia',title:'Tendedero con lluvia',artist:'',art:'rain',need:null}];
const SAMPLE=`[Estrofa]
DOadd9       SOL
Paraguas abierto en agosto
LAm               FA
la gente me mira al pasar
DO           SOL/SI
yo espero una nube pequeña
LAm           FA
que venga conmigo a bailar

[Estribillo]
FA          DO
Llueve, que llueva por dentro
SOL         LAm
que afuera ya sobra calor
La La La La
FA          DO
abro el paraguas y canto
SOL              DO
goteras en clave de sol`;
if(typeof module!='undefined')module.exports={readChord,parseSong,transpose,bestCapo,version,versionChords,missing,plain,spanish,SONGS,SAMPLE,chordsOf,lineKind};
