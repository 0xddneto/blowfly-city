// Idioma da tela. As traduções moram em lang/*.json e entram na montagem (tools/i18n.mjs). Fora do navegador, tudo fica em português.
// Este arquivo é o único que a montagem não traduz: os nomes abaixo são comparados em português.
export const LANGS = { pt: 'Português', en: 'English', es: 'Español' };
export const lang = globalThis.$LANG ?? 'pt';
export const NUM = { pt: [',', ' mi', ' mil', 'pt-BR'], en: ['.', 'M', 'k', 'en-US'], es: [',', ' M', ' mil', 'es-419'] }[lang];
// Mensagem que veio pronta do servidor, em português.
export const tr = s => globalThis.$TR ? globalThis.$TR(s) : s;
// Nome inventado pelo jogo e guardado no save, que pode estar em outro idioma. Nome escrito por jogador passa sem mudar.
const NOMES = ['Tia Varejeira', 'Doutor Chorume', 'Sindicato dos Vermes', 'Zé Bueiro', 'Madame Larva', 'Bar do Escorpião', 'Capitão Pus', 'Creche Ninhada', 'Você', 'Enxame de Teste', 'Simulação', 'Morador', 'Aliado A', 'Aliado B', 'Aliado C', 'Aliado D', 'Mofo Unido', 'Bando da Larva', 'Chorume FC'];
export const nome = s => globalThis.$NOME ? globalThis.$NOME(s, NOMES) : s;
export function setLang(k) { try { localStorage.setItem('blowfly-idioma', k); } catch { } location.reload(); }
export const langBar = () => `<div class="lg" role="group" aria-label="${tr('Idioma')}">${Object.entries(LANGS).map(([k, n]) => `<button class="tab ${k === lang ? 'on' : ''}" lang="${k}" data-a="lang:${k}" aria-pressed="${k === lang}">${n}</button>`).join('')}</div>`;
