# Rouba-Monte

Jogo de Rouba-Monte para navegador: uma pessoa contra o computador, com níveis fácil, médio e difícil e três baralhos educativos.

## Temas

- **Ás a Rei:** 104 cartas de dois baralhos tradicionais.
- **Letras do Hangul:** as 40 letras modernas (19 consoantes e 21 vogais), com quatro cópias de cada. Letras iguais combinam.
- **Sílabas coreanas:** 140 combinações simples de 14 consoantes e 10 vogais. Duas sílabas combinam quando têm a mesma consoante inicial ou a mesma vogal.

Ao tocar numa carta aberta, o navegador pronuncia seu valor, o nome coreano oficial da letra ou a leitura da sílaba usando a voz `ko-KR` disponível no aparelho.

## Regras desta versão

- 6 cartas abertas na mesa
- 4 cartas por jogador a cada rodada
- carta compatível captura uma carta da mesa
- carta compatível com o topo adversário rouba o monte inteiro
- sem correspondência, a carta é deixada aberta na mesa
- vence quem terminar com mais cartas no monte

No tema clássico, os naipes não interferem nas capturas. Quando as duas mãos acabam, são distribuídas mais quatro cartas por jogador até o baralho terminar.

## Desenvolvimento

```bash
npm install
npm run dev
```

## Verificação

```bash
npm test
npm run build
```
