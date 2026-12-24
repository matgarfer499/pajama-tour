// node design/songs.test.cjs
const a=require('node:assert/strict'),s=require('./songs.js');
a.equal(s.readChord('SOL7'),'G7');a.equal(s.readChord('RE/FA#'),'D/F#');a.equal(s.readChord('SIb'),'Bb');a.equal(s.readChord('Bm7'),'Bm7');a.equal(s.readChord('casa'),null);
a.equal(s.lineKind('La casa de mi vecino').k,'lyric');a.equal(s.lineKind('Si no vienes').k,'lyric');a.equal(s.lineKind('LAm    FA').k,'chords');a.ok(s.lineKind('La la la la').k=='lyric'||s.lineKind('La la la la').doubt);
a.equal(s.transpose('D/F#',-2),'C/E');a.equal(s.bestCapo(['B','E','F#'],['A','D','E']),2);
const p=s.parseSong(s.SAMPLE);a.equal(p.sections.length,2);a.deepEqual(p.sections[0].lines[0].segs.map(x=>x.c),['Cadd9','G']);a.equal(p.sections[0].lines[0].segs.map(x=>x.t).join(''),'Paraguas abierto en agosto');
a.deepEqual(s.missing(s.SONGS[0],['A','D']),['E']);
a.equal(s.parseSong('[C]Hola [G]tú').chords.join(),'C,G');a.equal(s.parseSong('solo letra\nsin acordes').chords.length,0);
console.log('songs ok',p.chords,p.bad);
