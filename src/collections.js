// Coleções lidas da carteira. O jogo nunca pede transação: só leitura e assinatura de login.
export const CHAIN = { id: 1, name: 'Ethereum' };
export const BLOWFLY = { address: '0xe9695db6358a25d94fe3d931efbedc96383392f3', first: 1, last: 666, supply: 510 }; // conferido na rede em 24/12/2026: 510 peças, com números salteados até 666
// Grubz: preencher no lançamento (ou usar GRUBZ_CONTRACT no servidor). jobTrait é o nome do trait de ofício nos metadados.
export const GRUBZ = { address: null, first: 1, last: 3000, supply: 3000, jobTrait: 'Ofício',
  // Como cada categoria da arte final vira peça 3D. À esquerda, a peça do jogo (traits.js). À direita, os nomes que o trait pode ter nos metadados.
  // Se a arte usar outros valores, traduza em `valores`: { pele: { 'Pele de sapo': 'Menta' } }.
  traitMap: { nomes: { pele: ['Pele', 'Skin', 'Body'], padrao: ['Padrão', 'Pattern'], chapeu: ['Cabeça', 'Chapéu', 'Hat', 'Headwear'], olhos: ['Olhos', 'Eyes'], boca: ['Boca', 'Mouth'], acessorio: ['Acessório', 'Accessory'] }, valores: {} },
};
