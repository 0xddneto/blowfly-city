# Como colocar o BlowFly City no ar

Você precisa de um servidor Linux com Docker (1 vCPU e 1 GB de memória bastam para começar) e de um domínio apontado para ele.

1. Copie esta pasta para o servidor.
2. Copie `.env.exemplo` para `.env` e preencha `DOMINIO`.
3. Rode `docker compose up -d --build`. O certificado HTTPS sai sozinho.
4. Abra `https://SEU-DOMINIO/api/health`. A resposta certa traz `"ok":true`. No primeiro minuto pode vir `false`, enquanto o servidor lê os donos na Ethereum.

## Cópias de segurança

O servidor copia o banco ao ligar e a cada 12 horas para `/dados/copias`, e guarda as últimas 14. Elas ficam no mesmo disco, então leve uma para fora com frequência:

`docker compose cp jogo:/dados/copias ./copias`

Para voltar a uma cópia (troque NOME pelo arquivo):

1. `docker compose stop jogo`
2. `docker compose run --rm --no-deps jogo sh -c "rm -f /dados/jogo.db-wal /dados/jogo.db-shm && cp /dados/copias/NOME /dados/jogo.db"`
3. `docker compose start jogo`

## Quando a coleção Grubz sair

Preencha `GRUBZ_CONTRACT` e rode `docker compose up -d`. Se os nomes dos traits forem diferentes, ajuste `traitMap` em `src/collections.js` e reconstrua.

## WalletConnect

Crie um projeto gratuito em dashboard.reown.com, libere o seu domínio e copie o Project ID para `WC_PROJECT_ID`. Sem ele, extensões de navegador e o navegador interno das carteiras continuam funcionando.

## Dono do NFT

O servidor relê os donos na Ethereum a cada minuto. Se a rede falhar, a última leitura boa vale por `POSSE_VALIDADE` segundos (600 por padrão, mínimo 120).

## Limites conhecidos

- É um processo só, com SQLite. Não rode duas cópias do servidor com o mesmo banco.
- O histórico de ações fica 30 dias na tabela `log`, para investigar abuso.
- Os combates acontecem no navegador. O servidor limita tempo mínimo, prêmio e fôlego, mas não prova que a luta foi jogada.
