import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { DatabaseSync } from 'node:sqlite';

// Executa o Worker com SQLite em memória e substitui só a infraestrutura Cloudflare.
registerHooks({
  resolve(id, ctx, next) {
    if (id !== 'cloudflare:workers') return next(id, ctx);
    return { shortCircuit: true, url: 'data:text/javascript,export class DurableObject { constructor(ctx, env) { Object.assign(this, {ctx, env}) } }' };
  }
});
globalThis.WebSocketRequestResponsePair = class {};
const { Sala, default: worker } = await import('../site/servidor.js');
const dono = 'somente-no-teste', j = 'a'.repeat(24);
function ambiente(t) {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  const sql = { exec(q, ...args) {
    const rows = db.prepare(q).all(...args);
    return { toArray: () => rows, one: () => rows[0] };
  }};
  const env = { SENHA: 'teste-local', DONO: dono, ASSETS: { fetch: () => new Response('') } };
  const sala = new Sala({ storage: { sql }, getWebSockets: () => [], setWebSocketAutoResponse() {} }, env);
  env.SALA = { idFromName: x => x, get: () => sala };
  const rota = (p, body) => worker.fetch(new Request('https://teste.invalid/ao-vivo/' + p,
    body && { method: 'POST', body: JSON.stringify(body) }), env);
  return { sql, rota, sala };
}

test('o cache administrativo nunca expõe nomes, tempo individual ou imagens no resumo público', async t => {
  const { sql, rota } = ambiente(t);
  sql.exec('INSERT INTO contas (u,nome,dados,criada) VALUES (?,?,?,?)', 'teste', 'Teste',
    JSON.stringify({ eu: JSON.stringify({ name: 'Personagem' }) }), Date.now());
  sql.exec('INSERT INTO rostos (u,id,png) VALUES (?,?,?)', 'teste', j, new Uint8Array([1,2]));
  const privado = await rota('dono', { fazer: 'resumo', dono });
  assert.equal(privado.headers.get('cache-control'), 'no-store');
  const [p] = (await privado.json()).jogadores;
  assert.equal(p.personagem, 'Personagem');
  assert.equal(p.rosto, j);
  const publico = await (await rota('resumo')).json();
  assert.equal(publico.contas, 1);
  assert.equal(publico.online, 0);
  assert.deepEqual(publico.jogadores, []);
  assert.doesNotMatch(JSON.stringify(publico), /Teste|Personagem|aaaaaaaaaaaaaaaaaaaaaaaa/);
  assert.equal((await rota('rosto.png?j=' + j)).status, 404);
  const png = await rota('dono', { fazer: 'rosto', dono, j });
  assert.equal(png.headers.get('cache-control'), 'private, no-store');
  assert.deepEqual([...await png.bytes()], [1,2]);
});

test('consulta individual e PNG exigem segredo do dono', async t => {
  const { rota } = ambiente(t);
  for (const fazer of ['resumo','rosto']) {
    for (const segredo of [undefined, 'teste-local']) {
      assert.equal((await rota('dono', { fazer, dono: segredo, j })).status, 403);
    }
  }
});

test('carteira respeita o intervalo do jogo na criação e gravação', async t => {
  const { sala } = ambiente(t);
  const conta = { u: 'Teste', pin: '845201' };
  for (const moedas of ['-1','1.5','100000','1e4','NaN','',123]) {
    const dados = { moedas };
    assert.equal((await sala.conta_criar({ ...conta, dados }, 'local')).erro, 'dados');
    assert.equal((await sala.conta_salvar({ dados })).erro, 'dados');
  }
  const { s } = await sala.conta_criar({ ...conta, dados: {} }, 'local');
  assert.ok(s);
  assert.deepEqual(await sala.conta_salvar({ s, dados: { moedas: '0' }, base: 1 }), { versao: 2 });
  assert.deepEqual(await sala.conta_salvar({ s, dados: { moedas: '99999' }, base: 2 }), { versao: 3 });
});
