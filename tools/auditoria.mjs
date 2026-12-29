/* Auditoria musical do Flautas 3D CCB: 480 hinos × 4 vozes ×
   4 flautas. Confere, para cada combinação, a oitava escolhida
   (regra de iniciante: nota soando dentro de faixa confortável do esboço (grave+26) a partir da grave de cada flauta, sem superagudo),
   a digitação de cada nota, nenhuma nota cortada/clampada e o
   esticamento das gravações reais da transversal.
   Uso: node tools/auditoria.mjs */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
globalThis.window = globalThis;
for (const f of ['js/xml.js', 'js/mxl.js', 'js/music.js'])
  eval(fs.readFileSync(path.join(root, f), 'utf8'));

const { INS, VOICES, RANGE, chooseOctave, foldSounding, fingering } =
  globalThis.FlautasMusic;
const catalog = JSON.parse(fs.readFileSync(path.join(root, 'hinos/index.json'), 'utf8'));
const SAMPLES = JSON.parse(fs.readFileSync(
  path.join(root, 'samples/flauta/index.json'), 'utf8')).notas.map(n => n.midi);
const stretch = m => Math.min(...SAMPLES.map(x => Math.abs(m - x)));

const stats = {};
let combos = 0, notas = 0, fora = 0, semDigitacao = 0, dobradas = 0,
    combosDobradas = 0, ajustadas = 0;
const especiais = [];

for (const h of catalog) {
  const buf = fs.readFileSync(path.join(root, 'hinos', h.file));
  const sc = DH.mxl.parseScore(DH.xml.loadMusicXML(
    buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength)));
  const lines = DH.mxl.extractVoices(sc);
  for (const [voice, key] of Object.entries(VOICES)) {
    const ps = lines[key].map(n => n.p);
    if (!ps.length) { especiais.push(`hino ${h.n}: voz ${voice} vazia`); continue; }
    for (const ins of Object.keys(INS)) {
      combos++;
      const I = INS[ins];
      const sel = chooseOctave(ps, ins, 0, voice, false);
      const k = ins + '|' + voice;
      const st = stats[k] = stats[k] || { combos: 0, oct: {}, lo: 999, hi: 0,
        wLo: 999, wHi: 0, dobradas: 0, stretchMax: 0 };
      st.combos++;
      st.oct[sel.shift] = (st.oct[sel.shift] || 0) + 1;
      if (sel.shift !== 0) ajustadas++;
      let dobrou = 0;
      for (const p of ps) {
        notas++;
        const mRaw = p + sel.shift;
        const m = foldSounding(ins, mRaw, false);
        if (m !== mRaw) { dobradas++; dobrou++; st.dobradas++; }
        if (m < I.low || m > I.low + RANGE) {
          fora++;
          if (especiais.length < 20) especiais.push(`hino ${h.n} ${ins}/${voice}: nota soando ${m} fora da faixa`);
        }
        if (!fingering(ins, m).length) {
          semDigitacao++;
          if (especiais.length < 20) especiais.push(`hino ${h.n} ${ins}/${voice}: nota soando ${m} sem digitação`);
        }
        st.lo = Math.min(st.lo, m); st.hi = Math.max(st.hi, m);
        st.wLo = Math.min(st.wLo, m + I.read); st.wHi = Math.max(st.wHi, m + I.read);
        if (ins === 'flute') st.stretchMax = Math.max(st.stretchMax, stretch(m));
      }
      if (dobrou) {
        combosDobradas++;
        if (especiais.length < 20)
          especiais.push(`hino ${h.n} ${ins}/${voice}: ${dobrou} nota(s) extrema(s) dobrada(s) de oitava`);
      }
    }
  }
}

console.log(`Combinações: ${combos} (480 hinos × 4 vozes × 4 flautas)`);
console.log(`Notas conferidas: ${notas}`);
console.log(`Fora da faixa confortável (grave..grave+${RANGE} soando): ${fora} · sem digitação: ${semDigitacao}`);
console.log(`Oitava ajustada (deslocamento ≠ 0): ${ajustadas} combinações`);
console.log(`Notas extremas dobradas de oitava: ${dobradas} em ${combosDobradas} combinações`);
for (const [k, st] of Object.entries(stats))
  console.log(`${k.padEnd(18)} soando ${st.lo}–${st.hi} · escrito ${st.wLo}–${st.wHi} · oitavas ${JSON.stringify(st.oct)} · dobradas ${st.dobradas}` +
    (k.startsWith('flute') ? ` · esticamento máx. da gravação ${st.stretchMax} semitom(ns)` : ''));
if (especiais.length) { console.log('Casos especiais:'); for (const e of especiais) console.log(' -', e); }
process.exit(fora || semDigitacao ? 1 : 0);
