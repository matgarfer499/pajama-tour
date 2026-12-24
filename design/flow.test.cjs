// Walks the prototype by clicking: session, song, concert. node design/flow.test.cjs (WebKit from WEBKIT_PATH, else Chromium)
const path=require('path'),assert=require('assert/strict'),pw=require('@playwright/test');
(async()=>{const wk=process.env.WEBKIT_PATH,b=await pw[wk?'webkit':'chromium'].launch(wk?{executablePath:wk}:{});
const p=await b.newPage({viewport:{width:393,height:852},hasTouch:true});p.setDefaultTimeout(7000);const errs=[];p.on('pageerror',e=>e.message.includes('audio device')||errs.push(e.message));
await p.goto('file://'+path.join(__dirname,'index.html'));const h=()=>p.evaluate(()=>location.hash);const go=async(x)=>{await p.waitForFunction(x=>location.hash==x,x);await p.waitForTimeout(550)};
// tuner: turn a peg with the finger, then finish by ear
await p.click('#start');await go('#afinador');const peg=await p.locator('.peg[data-s="6"] .knob').boundingBox();await p.mouse.move(peg.x+10,peg.y+20);await p.mouse.down();await p.mouse.move(peg.x+10,peg.y-65,{steps:12});await p.mouse.up();
assert.ok(await p.evaluate(()=>S.cents[6]>-36),'the peg did not move the string');
await p.click('[data-m=oido]');for(let i=0;i<7&&await p.evaluate(()=>S.tuned.length<6);i++){await p.click('#snd');await p.waitForTimeout(950)}await p.click('#snd');
// changes: the count is the learner's
await go('#reto');await p.click('#s');await p.waitForSelector('#ff');await p.click('#ff');await p.waitForSelector('.num',{timeout:15000});const n=+await p.textContent('.num b');await p.click('[aria-label="Uno más"]');assert.equal(+await p.textContent('.num b'),n+1);await p.click('#s');await p.click('#nx');
await go('#acorde/E');for(let i=0;i<9;i++)await p.click('#s');await p.click('#s');await go('#tocar/vals');await p.click('#pp');await p.waitForTimeout(8000);assert.ok(await p.evaluate(()=>document.querySelector('.beats .can.on')!=null),'no beat');await p.click('#pp');await p.click('#ok');await go('#fin');
await p.click('[data-go=gira]');await go('#gira');await p.click('[data-go=concierto]');await go('#concierto');await p.click('#s');await p.click('#ff',{timeout:12000});await p.waitForFunction(()=>document.body.textContent.includes('Última nota'),null,{timeout:9000});await p.click('#s');await p.waitForSelector('.con.fin');await p.click('#s');await go('#gira');assert.equal(await p.evaluate(()=>S.level),3);
// a song, from the wish list to the shelf
await p.click('#nav a[href="#canciones"]');await go('#canciones');await p.click('#nw');await go('#nueva');await p.fill('#t','Prueba inventada');await p.click('#s');await go('#nueva/pegar');await p.click('#s');await p.waitForSelector('.err');await p.click('#ej');await p.click('#s');await go('#nueva/revisar');await p.click('[data-y=t]');await p.click('#s');await go('#nueva/niveles');await p.click('[data-l="2"]');await p.click('#s');await go('#canciones');assert.ok((await p.textContent('.shelf')).includes('Prueba inventada'));
// what a beginner must never meet: a song with an unknown chord, or barres from the voice control
for(const t of [5,15,30]){const bad=await p.evaluate(t=>{S.level=2;S.known=['Em','Am','A','D'];S.time=t;S.sore=false;S.days=12;const st=sessionSteps(),k=[...S.known],r=[];for(const s of st){const [n,a,m]=s.split('/');if(n=='acorde')k.push(a);if(n=='tocar'&&!m&&missing(S.songs.find(x=>x.id==a),k).length)r.push(s)}return r},t);assert.deepEqual(bad,[],`session of ${t} min`)}
assert.equal(await p.evaluate(()=>{S.rec['A–D']=31;return concertReady()}),false);
assert.deepEqual(await p.evaluate(()=>{const s=SONGS.find(x=>x.id=='vals'),V=version(s,1,S.known),r=[];for(let k=-6;k<7;k++){const snd=versionChords(s,V).map(c=>transpose(c,V.capo+k)),f=bestCapo(snd,S.known);r.push(...snd.map(c=>transpose(c,-f)).filter(c=>shape(c)?.bar))}return r}),[]);
assert.deepEqual(errs,[]);await b.close();console.log('flow ok')})().catch(e=>{console.error(e.message);process.exit(1)});
