# Flautas 3D CCB

Aplicativo de estudo e gravação de hinos para a **família das flautas**:
flauta doce soprano, contralto e tenor e flauta transversal (em Dó), em
3D, com a digitação nos furos/chaves, a partitura e a letra.

Feito a partir do esboço HTML de W, mantendo exatamente o visual dela, e
completado com a mesma base da linha 3D (Sax, Cordas, Clarinetes, Metais,
Teclas e Soprano e Acordes).

## O que tem

- **480 hinos** com busca por número, título ou autor (abre no Hino 001);
  também abre MXL/MusicXML seu.
- **4 flautas** (seletor, igual às outras famílias) e **4 vozes**
  (soprano, contralto, tenor e baixo — o esboço tinha 3 vozes; o baixo
  entrou como nos outros aplicativos da linha). Alturas como no esboço:
  doce soprano soa uma oitava acima do escrito (grave soando Dó5), doce
  contralto em Fá escrita na altura do som (grave Fá4), doce tenor e
  transversal em Dó na altura do som (grave Dó4, pé de Dó). A transversal
  mantém a opção dela de tocar uma oitava acima (8va) quando couber.
- **Um verso só com coro** como padrão ou hino inteiro, com casas/finais
  sem pular nota e letra completa. O acompanhamento suave só começa
  junto com a primeira nota da voz solo, nunca antes.
- **Som real de flauta transversal** (ver `CREDITS.md`), com botão para
  baixar e usar offline. A **flauta doce usa o sintetizador do esboço**
  (não há gravação livre de flauta doce na mesma fonte — limite honesto).
  Sem os sons baixados, a transversal também usa o sintetizador.
- **Regra de iniciante**: a oitava é escolhida para a nota soando caber
  na faixa confortável do esboço (da grave até grave+26 semitons, sem
  superagudo); quando ajusta, o aplicativo avisa, e nota extrema que não
  couber dobra de oitava em vez de ser cortada. Se a mesma digitação
  repete, o brilho apaga e reacende a cada toque.
- **Enquadramento** perto nos dedos ou instrumento inteiro, como no
  esboço.
- **Gravação de vídeo vertical** automática do início, salvar/compartilhar,
  com a duração real corrigida nos metadados.
- **PDF da partitura** A4 com o diagrama de digitação em preto e branco
  grande sob cada nota (polegar, furos 1–7 com duplos na doce; chaves e
  mindinhos na transversal), nome da nota e letra, com legenda na
  primeira página. Sem trava por enquanto (Pro/preço a decidir).
- **PWA/offline**, modo leve para celular fraco, cor de destaque, capa
  com seu @, transpor tom, andamento, acompanhamento suave e áudio
  próprio opcional.

## Como rodar

Sirva a pasta com qualquer servidor estático, por exemplo:

```sh
python3 -m http.server 8000
```

e abra `http://localhost:8000/`.

## Auditoria musical

```sh
node tools/auditoria.mjs
```

Confere os 480 hinos × 4 vozes × 4 flautas: toda nota com digitação
definida, dentro da faixa confortável, sem nota cortada.

## Licenças dos sons

Ver `CREDITS.md` e `samples/flauta/LICENCA.txt`.
