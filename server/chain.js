// Quem é dono de quê, direto do contrato. O contrato não lista peças por dono, então montamos o índice com Multicall.
import { createPublicClient, http, fallback, parseAbi } from 'viem';
import { mainnet } from 'viem/chains';
const ABI = parseAbi(['function ownerOf(uint256) view returns (address)', 'function tokenURI(uint256) view returns (string)', 'function totalSupply() view returns (uint256)']);
const GATE = ['https://gateway.pinata.cloud/ipfs/', 'https://4everland.io/ipfs/', 'https://nftstorage.link/ipfs/'];
export const RPC = (process.env.RPC_URL || 'https://ethereum-rpc.publicnode.com,https://eth.drpc.org').split(',');
// Validade da leitura, em segundos (POSSE_VALIDADE, mínimo 2 min). O servidor relê a rede a cada minuto. Se a rede cair e a última leitura boa
// passar deste prazo, a posse deixa de valer e ninguém joga até a rede voltar: é melhor parar do que deixar jogar quem já vendeu a NFT.
export const VALIDADE = Math.max(120, +(process.env.POSSE_VALIDADE || 600) || 600) * 1000;
export function createChain(cols, client = createPublicClient({ chain: mainnet, transport: fallback(RPC.map(u => http(u, { timeout: 20000 }))) }), vale = VALIDADE) {
  const own = { fly: new Map(), grub: new Map() }, at = { fly: 0, grub: 0 }, meta = new Map(); let run = null;
  async function scan(k) {
    const c = cols[k]; if (!c.address) return; const ids = Array.from({ length: c.last - c.first + 1 }, (_, i) => c.first + i), read = l => client.multicall({ allowFailure: true, batchSize: 16384, contracts: l.map(i => ({ address: c.address, abi: ABI, functionName: 'ownerOf', args: [BigInt(i)] })) });
    const [r, total] = await Promise.all([read(ids), client.readContract({ address: c.address, abi: ABI, functionName: 'totalSupply' }).catch(() => null)]); const m = new Map(); r.forEach((x, i) => { if (x.status === 'success') m.set(ids[i], x.result.toLowerCase()); });
    // Leitura parcial é perigosa: tiraria a cidade de um dono de verdade. Nesse caso fica valendo a anterior.
    if (total !== null ? m.size !== Number(total) : m.size < own[k].size) throw new Error(`leitura incompleta de ${k}: ${m.size} de ${total ?? own[k].size}`);
    own[k] = m; at[k] = Date.now();
  }
  const emDia = (k, now) => !cols[k]?.address || at[k] > 0 && now - at[k] <= vale; // coleção sem contrato (Grubz antes do lançamento) não tem o que vencer
  return {
    client, at, vale, refresh: () => run ||= Promise.all([scan('fly'), scan('grub')]).finally(() => run = null), owner: (k, i) => own[k].get(i), ready: () => at.fly > 0,
    valid: (now = Date.now()) => emDia('fly', now) && emDia('grub', now),
    // Pergunta ao contrato, na hora, quem é o dono de uma peça. É usada quando a cidade vai trocar de mãos: aí não basta o índice de até um minuto atrás.
    async confirma(k, i, a) { const o = (await client.readContract({ address: cols[k].address, abi: ABI, functionName: 'ownerOf', args: [BigInt(i)] })).toLowerCase(); own[k].set(i, o); return o === a; },
    all: () => [...own.fly].sort((x, y) => x[0] - y[0]),
    held: a => ({ flies: [...own.fly].filter(e => e[1] === a).map(e => e[0]).sort((x, y) => x - y), grubz: [...own.grub].filter(e => e[1] === a).map(e => e[0]).sort((x, y) => x - y) }),
    // Metadados: arte e traits. Falha aqui não impede de jogar.
    async meta(k, i) {
      const key = k + i; if (meta.has(key)) return meta.get(key); const p = (async () => { const u = await client.readContract({ address: cols[k].address, abi: ABI, functionName: 'tokenURI', args: [BigInt(i)] }); if (!u.startsWith('ipfs://')) return null;
        for (const g of GATE) try { const r = await fetch(g + u.slice(7), { signal: AbortSignal.timeout(8000) }); if (!r.ok) continue; const j = await r.json(), at = (Array.isArray(j.attributes) ? j.attributes : []).slice(0, 20).map(x => [String(x.trait_type).slice(0, 30), String(x.value).slice(0, 40)]); return { image: String(j.image || '').startsWith('ipfs://') && /^[\w./-]+$/.test(j.image.slice(7)) ? GATE[0] + j.image.slice(7) : null, attrs: at }; } catch { } return null; })().catch(() => null);
      meta.set(key, p); const v = await p; if (!v) setTimeout(() => meta.delete(key), 60000).unref(); return v;
    },
  };
}
