# BlowFly City

Jogo 3D em three.js para a coleção BlowFly: cada NFT manda na própria ilha tóxica, com cidade, campanha, pesca, subsolo e a Toca dos Grubz.

A página publicada roda no modo demonstração, com o progresso salvo no navegador. O modo com carteira precisa do servidor deste repositório (veja `HOSPEDAGEM.md`).

Rode `npm install` e `npm run build`, depois abra `dist/index.html` no Chrome ou Edge. É um arquivo só e funciona sem internet, no modo demonstração.

**Com carteira:** rode `npm start` e abra http://localhost:8190. Precisa do Node 22.13 ou mais novo e de uma extensão de carteira. O login é uma assinatura gratuita. O jogo nunca pede transação nem aprovação.

**Três começos na demonstração:** dono de BlowFly (cidade nova, com tutorial), dono de Grub (Toca, com tutorial) e cidade pronta. Cada um tem a própria gravação. Para rever um tutorial, use Recomeçar do zero: no BlowFly, toque no retrato do Chefão; no Grub, abra Cuidar da Toca.

**Controles na cidade:** arraste move, roda dá zoom, botão direito gira (ou Q e E), W A S D anda. No celular, dois dedos movem, dão zoom e giram.
**Controles no voo:** W A S D voa, Espaço sobe, C desce, F ou clique cospe gosma.

**Para apresentar:** o botão de claquete abre o Painel do diretor, com nível da cidade de 1 a 10, hora do dia, recursos cheios, passeio de câmera e botões que chamam a maré tóxica e mudam o clima na hora.

**Desempenho:** em notebook com duas placas, abra Configurações do Windows > Tela > Elementos gráficos e marque o navegador como "Alto desempenho".

**Relevo:** em Urbanismo, abra Relevo e arraste para subir ou descer o terreno. Rua vira ladeira e córrego vira cascata.

**O que experimentar primeiro:** com recursos cheios no Painel do diretor, abra Ilha e erga um terreno do mar. Depois troque a cor do mar, abra um córrego roxo em Urbanismo e fabrique um Kraken na Oficina.

## Desenvolver

    npm install
    npm run build
    npm test
    npm start        # http://localhost:8190
    npm run dev      # porta 8191, donos de mentira e carteiras descartáveis (RITMO=final muda os tempos)
    npm run grubz    # tabela de raridade da coleção Grubz; com -- metadados, grava os 3.333 arquivos

Variáveis do servidor: `PORT`, `HOST`, `ORIGINS`, `RPC_URL`, `DATA_DIR`, `DB_FILE`, `GRUBZ_CONTRACT`, `RITMO` (demo ou final), `VALORES` (tabela de ajustes, padrão `data/valores.json`), `PROXIES`, `WC_PROJECT_ID`. Para publicar, siga `HOSPEDAGEM.md`. O banco fica em `data/jogo.db`.

| Arquivo | Papel |
|---|---|
| `lang/`, `src/lang.js`, `tools/i18n.mjs` | Traduções em inglês e espanhol, escolha do idioma e troca na montagem |
| `src/season.js`, `src/market.js`, `src/ui9.js` | Temporada mensal gratuita, Mercado em $GRUBZ e as duas telas |
| `src/conto.js`, `src/ui10.js` | História da Toca e a tela dos episódios |
| `src/ajuste.js`, `server/valores.js`, `valores.exemplo.json` | Preços e tempos ajustáveis sem publicar versão |
| `src/data.js` | Preços, tempos, produção, missões |
| `src/grid.js` | Regras de encaixe, vazão e bônus |
| `src/city.js` | Toda ação da cidade. Roda igual no navegador e no servidor |
| `src/pace.js` | Tempos: ritmo demo e ritmo final |
| `src/campaign.js`, `src/camp2.js` | 120 missões, desafios, Pesadelo e contratos do dia. A parte 2 fica em `camp2.js` |
| `src/guide.js`, `src/ui4.js` | Tutorial das duas trilhas, Toca e Como jogar (regras e telas) |
| `src/passeio.js` | Passeio guiado do tutorial: roteiro, recorte da tela e trava dos toques |
| `src/tela.js`, `src/web/` | Celular: tela deitada, tela cheia, aviso de virar, instalação, ícones e abertura sem internet |
| `src/relatar.js`, `src/relato.js`, `api/relato.js` | Bugs e sugestões: janela, formato e função do site. No servidor próprio ficam no SQLite (`npm run relatos` mostra); no site, em um Postgres gratuito (Neon) ligado ao projeto na Vercel, na tabela `relato` |
| `src/farto.js` | Recursos sem limite na demonstração (temporário). `FARTO = false` desliga e devolve o saldo antigo |
| `src/lar.js` | Gastos da Toca: enfeites, festa e monumento |
| `src/extra.js`, `src/ui5.js` | Misturas, conjuntos, fachadas, bichos, clima e pesca (regras e telas) |
| `src/deco2.js`, `src/weather.js` | Modelos da segunda leva e clima na tela |
| `src/story.js`, `src/ui6.js` | Falas da campanha e cenas |
| `src/cave.js`, `src/cave3d.js`, `src/ui7.js` | Subsolo (regras, cena 3D e telas) |
| `src/war.js`, `src/ui8.js` | Guerra Geral (regras e tela) |
| `src/ui3.js` | Telas de voo, arquipélago e visita |
| `src/realm.js`, `src/roles.js` | Contas, Grubz, enxames, Cerco e Baú (servidor e demonstração) |
| `src/collections.js` | Contratos das coleções |
| `src/net.js`, `src/ui2.js` | Carteira, conexão e telas do Reino |
| `server/` | Login, leitura da rede, banco e API |
| `src/tide.js`, `src/beast.js` | Regras da maré e as quatro criaturas |
| `src/buildings.js` | Os 10 prédios em 10 níveis |
| `src/deco.js`, `src/props.js` | Cosméticos |
| `src/mosca.js`, `src/moscas.js` | Cabeça de cada BlowFly, mutação por nível e a tabela de traços dos 510 |
| `src/cast.js`, `src/cast2.js`, `src/cast3.js` | Grubz, mosca, prêmios da parte 2 e chefes (`cast3`: 1 a 6; `cast2`: 7 a 12) |
| `src/peixes.js` | Os 13 peixes |
| `src/sinais.js` | Detalhes próprios de cada prédio nos níveis 7 a 10 |
| `src/ralo.js`, `src/ralo3d.js`, `src/ui11.js` | O Ralo: regras, cenário e tela |
| `test/piloto.js` | Piloto automático para medir os voos no navegador |
| `test/caos.test.js` | Milhares de ações ao acaso na cidade e no servidor |
| `test/carga.test.js` | 60 carteiras descartáveis jogando ao mesmo tempo |
| `src/fly2.js` | Fases e golpes de chefe da parte 2 |
| `src/ground.js`, `src/sea.js` | Terreno, solos, córregos e o que vive no mar |
| `src/engine.js` | Material, luz e acabamento de imagem |
| `src/world.js`, `src/fly.js`, `src/main.js`, `src/ui.js` | Mundo, voo, controles, interface |

## Licença

Todos os direitos reservados. O código está visível para consulta e não tem licença de uso. As fontes em `assets/` e o `tools/vendor/acorn.mjs` seguem as próprias licenças, incluídas ao lado. Os sons de `assets/musica/` vêm da [Versilian Community Sample Library](https://github.com/sgossner/VCSL) (CC0) e a música usa o Tone.js (MIT).
