// Validação executada antes de cada deploy. Se falhar, o site NÃO é publicado.
// Uso local: node scripts/validar.mjs
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';

const erros = [];
const SITE = 'site';

// 1) O arquivo de dados precisa executar e definir window.GLOSSARIO_DADOS.
const ctx = { window: {} };
try {
  vm.runInNewContext(readFileSync(join(SITE, 'dados/glossario-dados.js'), 'utf8'), ctx);
} catch (e) {
  console.error('❌ glossario-dados.js tem erro de sintaxe:', e.message);
  process.exit(1);
}
const d = ctx.window.GLOSSARIO_DADOS;
if (!d || !Array.isArray(d.termos) || !Array.isArray(d.categorias)) {
  console.error('❌ window.GLOSSARIO_DADOS ausente ou sem "termos"/"categorias".');
  process.exit(1);
}

// 2) Regras do esquema (ver LEIAME.md).
const cats = new Set(d.categorias.map(c => c.id));
const ids = new Set();
const porCategoria = new Set();
const OBRIG = ['id', 'hanzi', 'pinyin', 'portugues', 'ingles', 'registro', 'registroTexto', 'categoria'];
for (const t of d.termos) {
  const ref = t.id || t.hanzi || JSON.stringify(t).slice(0, 40);
  for (const f of OBRIG) if (!t[f] || !String(t[f]).trim()) erros.push(`${ref}: campo obrigatório "${f}" vazio`);
  if (ids.has(t.id)) erros.push(`${ref}: id repetido`);
  ids.add(t.id);
  if (!cats.has(t.categoria)) erros.push(`${ref}: categoria inexistente "${t.categoria}"`);
  if (!['falado', 'coloquial', 'formal'].includes(t.registro)) erros.push(`${ref}: registro inválido "${t.registro}"`);
  const k = t.categoria + '|' + t.hanzi + '|' + t.portugues;  // mesmo hanzi pode repetir com outro sentido
  if (porCategoria.has(k)) erros.push(`${ref}: termo "${t.hanzi}" repetido na mesma categoria com o mesmo sentido`);
  porCategoria.add(k);
}
for (const c of d.comparacoes || []) {
  if (ids.has(c.id)) erros.push(`${c.id}: id de comparação repete id de termo`);
  ids.add(c.id);
}

// 3) Modo aplicativo (PWA): manifest válido e ícones presentes.
try {
  const m = JSON.parse(readFileSync(join(SITE, 'manifest.webmanifest'), 'utf8'));
  for (const i of m.icons || []) {
    try { statSync(join(SITE, i.src)); } catch { erros.push(`manifest: ícone ausente ${i.src}`); }
  }
} catch (e) { erros.push('manifest.webmanifest inválido: ' + e.message); }
try { statSync(join(SITE, 'sw.js')); } catch { erros.push('sw.js ausente'); }

// 4) Nenhuma chave de API (32 caracteres hexadecimais) pode ir para o site público.
function arquivos(dir) {
  return readdirSync(dir).flatMap(n => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? arquivos(p) : [p];
  });
}
for (const f of arquivos(SITE)) {
  if (!/\.(html|js|css|json)$/.test(f)) continue;
  if (/['"][0-9a-f]{32}['"]/i.test(readFileSync(f, 'utf8'))) erros.push(`${f}: parece conter uma chave de API fixa`);
}

if (erros.length) {
  console.error(`❌ ${erros.length} problema(s):\n- ` + erros.join('\n- '));
  process.exit(1);
}
console.log(`✅ OK: ${d.termos.length} termos, ${(d.comparacoes || []).length} comparações, ${d.categorias.length} categorias.`);
