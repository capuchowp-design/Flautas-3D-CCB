/* Flautas 3D CCB — regras musicais puras (sem DOM): transposição/oitava
   confortável para iniciante e digitação (barroca na doce, Boehm na
   transversal). Compartilhado entre aplicativo, PDF e tools/auditoria.mjs.
   Instrumentos, alturas e tabelas exatamente como no esboço HTML de W:
   - Doce soprano (em Dó): soa uma oitava ACIMA do escrito
     (escrito = soando - 12); nota mais grave soando Dó5 (72).
   - Doce contralto (em Fá): escrita na altura do som; grave Fá4 (65).
   - Doce tenor (em Dó): escrita na altura do som; grave Dó4 (60).
   - Transversal (em Dó, pé de Dó): escrita na altura do som; grave
     Dó4 (60); opção dela de tocar uma oitava acima (8va) quando couber.
   Nenhuma nota é cortada/clampada (o esboço clampava em low..low+26):
   a oitava de execução é escolhida por hino/voz/instrumento para a nota
   SOANDO caber na faixa confortável do esboço (low..low+26: duas
   oitavas e um tom, sem superagudo); nota extrema que não couber em
   oitava nenhuma dobra de oitava, com registro no status — nunca muda
   de altura em silêncio nem é clampada. */
(function (G) {
  'use strict';
  const INS = {
    rsop:  { n: 'DOCE SOPRANO',   name: 'Flauta doce soprano',   label: 'Doce soprano',   low: 72, read: -12, rec: 1 },
    ralt:  { n: 'DOCE CONTRALTO', name: 'Flauta doce contralto', label: 'Doce contralto', low: 65, read: 0,   rec: 1 },
    rten:  { n: 'DOCE TENOR',     name: 'Flauta doce tenor',     label: 'Doce tenor',     low: 60, read: 0,   rec: 1 },
    flute: { n: 'TRANSVERSAL',    name: 'Flauta transversal',    label: 'Transversal (em Dó)', low: 60, read: 0, rec: 0 }
  };
  const VOICES = { soprano: 'S', contralto: 'A', tenor: 'T', baixo: 'B' };
  const RANGE = 26;          // teto confortável do esboço: grave + 26 semitons
  const OTTAVA_MAX = 93;     // Lá6: teto da opção "oitava acima" do esboço

  /* Oitava de execução: entre os deslocamentos de 12 em 12, o que deixa
     menos notas fora de [low, low+26] (soando, já com o transpor do tom);
     empate -> o registro mais grave (mais confortável p/ iniciante),
     como no esboço, que subia só até caber. Transversal com a opção de
     oitava acima: sobe mais 12 se a linha inteira ficar até Lá6. */
  function chooseOctave(pitches, ins, transpose, voice, wantOctave) {
    const I = INS[ins], tr = transpose || 0;
    let best = null;
    for (let s = -48; s <= 48; s += 12) {
      const out = pitches.filter(p => p + tr + s < I.low || p + tr + s > I.low + RANGE).length;
      if (!best || out < best.out || (out === best.out && s < best.shift))
        best = { shift: s, out };
    }
    let ottava = false, noOttava = false;
    if (wantOctave && ins === 'flute') {
      const hi = Math.max(...pitches) + tr + best.shift;
      if (hi + 12 <= OTTAVA_MAX) { best.shift += 12; ottava = true; }
      else noOttava = true;
    }
    return { shift: best.shift, out: best.out, ottava, noOttava };
  }
  function foldSounding(ins, m, ottava) {
    const I = INS[ins], hi = I.low + (ottava ? OTTAVA_MAX - I.low : RANGE);
    let f = m;
    while (f < I.low) f += 12;
    while (f > hi) f -= 12;
    return f;
  }

  /* Armadura da parte escrita: as quatro flautas leem na altura do som
     em classe de altura (a soprano só muda de oitava), então só o
     transpor do tom soma quintas; normaliza para -6..6. */
  const FIFTHS_BY_SEMITONE = [0, -5, 2, -3, 4, -1, 6, 1, -4, 3, -2, 5];
  function writtenFifths(concertFifths, transpose) {
    let f = concertFifths + FIFTHS_BY_SEMITONE[((transpose || 0) % 12 + 12) % 12];
    while (f > 6) f -= 12;
    while (f < -6) f += 12;
    return f;
  }

  /* Digitação da flauta doce (barroca), tabela do esboço: semitons acima
     da nota grave -> furos. T = polegar fechado, t = polegar meio
     aberto (segunda/terceira oitava), h/H = meio furo 7/6 (só o furo
     duplo de cima), 6 e 7 fecham os dois furos duplos. */
  const RECF = ['T1234567','T123456h','T123456','T12345H','T12345','T123467','T12356','T123','T1245H','T12','T134','T1','T2','12','2','23456','t12345','t12346','t1235','t123','t124','t12','t12456','t1245','t145','t13467','t13467'];
  function recFingering(d) {
    const s = RECF[Math.max(0, Math.min(RECF.length - 1, d))], out = [];
    for (const c of s) {
      if (c === 'T' || c === 't') out.push('T');
      else if (c === '6') out.push('6a', '6b');
      else if (c === '7') out.push('7a', '7b');
      else if (c === 'h') out.push('7a');
      else if (c === 'H') out.push('6a');
      else out.push(c);
    }
    return out;
  }
  /* Digitação Boehm da transversal, tabela do esboço (nota soando =
     escrita): registro grave 60-75, segunda oitava igual à primeira
     (76-85) e terceira até Lá6 (86-93, só na opção oitava acima). */
  function fluteFingering(w) {
    const L = ['Th','L1','L2','L3'], R = ['R1','R2','R3'];
    const low = { 60:[...L,...R,'C'], 61:[...L,...R,'Cs'], 62:[...L,...R],
      63:[...L,...R,'Eb'], 64:[...L,'R1','R2','Eb'], 65:[...L,'R1','Eb'],
      66:[...L,'R3','Eb'], 67:[...L,'Eb'], 68:[...L,'Gs','Eb'],
      69:['Th','L1','L2','Eb'], 70:['Th','L1','R1','Eb'], 71:['Th','L1','Eb'],
      72:['L1','Eb'], 73:['Eb'], 74:['Th','L2','L3',...R],
      75:['Th','L2','L3',...R,'Eb'] };
    if (w <= 75) return low[w] || [];
    if (w <= 85) return low[w - 12] || [];
    return { 86:['Th','L2','L3','Eb'], 87:[...L,'Gs',...R,'Eb'],
      88:['Th','L1','L2','R1','R2','Eb'], 89:['Th','L1','L3','R1','Eb'],
      90:['Th','L1','L3','R3','Eb'], 91:[...L,'Eb'],
      92:['L2','L3','Gs','Eb'], 93:['Th','L2','R1','Eb'] }[w] || [];
  }
  /* Nota soando (MIDI) -> furos/chaves apertados. Os ids são os do
     modelo 3D do esboço. */
  function fingering(ins, m) {
    const I = INS[ins];
    return I.rec ? recFingering(m - I.low) : fluteFingering(m);
  }
  function thumbHalf(ins, m) {
    const I = INS[ins];
    return !!I.rec && (RECF[m - I.low] || '')[0] === 't';
  }
  const KEY_LABEL = {
    T: 'Pol', Th: 'Pol', '1': '1', '2': '2', '3': '3', '4': '4', '5': '5',
    '6a': '6', '6b': '6', '7a': '7', '7b': '7',
    L1: '1', L2: '2', L3: '3', R1: '1', R2: '2', R3: '3',
    Gs: 'Sol#', Eb: 'Mib', Cs: 'Dó#', C: 'Dó'
  };
  const PT = ['Dó', 'Dó♯', 'Ré', 'Mi♭', 'Mi', 'Fá', 'Fá♯', 'Sol', 'Sol♯', 'Lá', 'Si♭', 'Si'];
  function noteName(w, flat) {
    const n = PT[((w % 12) + 12) % 12];
    return flat ? ({ 'Dó♯': 'Ré♭', 'Fá♯': 'Sol♭', 'Sol♯': 'Lá♭' })[n] || n : n;
  }

  G.FlautasMusic = { INS, VOICES, RANGE, OTTAVA_MAX, RECF,
    chooseOctave, foldSounding, writtenFifths, fingering, thumbHalf,
    KEY_LABEL, noteName };
})(typeof window !== 'undefined' ? window : globalThis);
