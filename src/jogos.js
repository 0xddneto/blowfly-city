// Jogos rápidos da ilha: quem joga, o que cada um pede e quanto paga. A cena em 3D está em arcade.js.
// q: 'grub' (só o verme), 'blow' (só o Chefão) ou 'junto' (precisa de mais gente). papel: quem pode entrar. min: Grubz necessários.
export const NIVEIS = 10, JFOL = 5;
export const JOGOS = {
  corrida: { q: 'grub', papel: ['grub'], n: 'Escorregador do Esgoto', d: 'Desça o cano, pule barreiras e pegue moedas.', ic: 'raio' },
  sumo: { q: 'grub', papel: ['grub'], n: 'Sumô de Vermes', d: 'Dê bundada nos rivais até eles caírem na gosma.', ic: 'espada' },
  sabao: { q: 'grub', papel: ['grub'], n: 'Fuga do Sabão', d: 'Desvie das bolhas de sabão e junte cogumelos.', ic: 'gota' },
  trem: { q: 'grub', papel: ['grub'], n: 'Trem de Larvas', d: 'Junte larvas em fila e leve todas para o ninho.', ic: 'worm' },
  argolas: { q: 'blow', papel: ['blow'], n: 'Argolas no Cano', d: 'Voe por dentro do cano e atravesse as argolas.', ic: 'mosca' },
  bomba: { q: 'blow', papel: ['blow'], n: 'Bombardeio de Gosma', d: 'Solte gosma nos caminhões de sabão. Poupe os Grubz.', ic: 'gosma' },
  enxota: { q: 'blow', papel: ['blow'], n: 'Enxota-Drones', d: 'Proteja o ovo dourado das ondas de drones.', ic: 'espada' },
  chuva: { q: 'blow', papel: ['blow'], n: 'Chuva de Larvas', d: 'Apanhe as larvas que caem de paraquedas. Fuja do sabão.', ic: 'worm' },
  roca: { q: 'junto', papel: ['grub'], min: 2, n: 'Mutirão da Roça', d: 'Plante, regue e colha com os outros Grubz da ilha.', ic: 'rango' },
  vaz: { q: 'junto', papel: ['grub'], min: 3, n: 'Vazamento Gigante', d: 'Tape os furos com o corpo antes que a ilha encha.', ic: 'gosma' },
  carreto: { q: 'junto', papel: ['grub', 'blow'], min: 2, n: 'Carreto do Barril', d: 'Os Grubz empurram o barril. O Chefão protege do alto.', ic: 'bolsa' },
  praga: { q: 'junto', papel: ['grub', 'blow'], min: 2, n: 'Rainha do Sabão', d: 'Os Grubz abrem as válvulas e o Chefão ataca.', ic: 'espada' },
};
export const jogoPay = (n, st, junto) => Math.round((4 + n) * st / 3 * (junto ? 1.3 : 1)), novoPay = (n, mais) => mais * (3 + n), seloPay = n => n === NIVEIS ? 3 : n === 5 ? 1 : 0;
export const aberto = (l = []) => Math.min(NIVEIS, l.filter(s => s > 0).length + 1);
