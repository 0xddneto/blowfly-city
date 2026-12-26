// WalletConnect: liga a carteira do celular por QR code. O jogo usa só a assinatura de texto para entrar.
import { EthereumProvider } from '@walletconnect/ethereum-provider';
import QR from 'qrcode';
globalThis.BFWC = {
  async connect(projectId, show) {
    const p = await EthereumProvider.init({ projectId, showQrModal: false, optionalChains: [1], optionalMethods: ['personal_sign', 'eth_requestAccounts', 'eth_accounts'], metadata: { name: 'BlowFly City', description: 'Entrar na cidade do seu BlowFly', url: location.origin, icons: [] } });
    p.on('display_uri', async uri => show(uri, await QR.toString(uri, { type: 'svg', margin: 0 }))); if (!p.session) await p.connect(); return p;
  },
};
