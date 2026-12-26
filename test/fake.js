// Rede de mentira para testes: donos em memória, assinatura conferida de verdade.
import { verifyMessage } from 'viem';
export const fakeChain = own => ({ at: { fly: 1, grub: 1 }, ready: () => true, refresh: async () => { }, client: { verifyMessage }, owner: (k, i) => own[k][i], all: () => Object.entries(own.fly).map(([i, a]) => [+i, a]), held: a => ({ flies: Object.keys(own.fly).filter(i => own.fly[i] === a).map(Number), grubz: Object.keys(own.grub).filter(i => own.grub[i] === a).map(Number) }), meta: async () => null });
