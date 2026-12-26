/* Carreira: profissões, escadinha de cargos, salários, faculdade e o turno de trabalho.
     Um turno dura TURNO segundos e paga o salário do cargo. Pela tecla T a pessoa trabalha sozinha; pelo minigame (lugares/turnos.js) o salário
     é o mesmo e a experiência é o triplo. Cada missão feita vale EXP.missao na profissão atual; sem emprego, espera o primeiro.
     Cada pessoa tem um emprego por vez e só trabalha onde contratam essa profissão. Em outro lugar, o jogo pergunta se ela quer trocar (contrato).
     Fica em lugar.carreira, no navegador ou na conta do site:
       { p: profissão atual, x: { profissão: experiência }, f: { curso: semestres feitos }, g: { curso: semestre já pago }, b: { curso: 1 com meia bolsa }, t: turnos, r: { profissão: 1 na trilha técnica }, d: 1 se já recebeu a carreira da casa, m: { marco: 1 já pago }, k: missões que já viraram experiência }
     Para mudar os números: PROFS (salário de JR), ESCADA (multiplicador e experiência de cada cargo), CURSOS (preço do semestre), POSTOS (quem contrata em cada ilha).
     Os salários imitam um milésimo do salário anual americano, em valores aproximados. */
const Carreira = (() => {
  const TURNO = 45, EXP = { sozinho: 10, jogo: 30, missao: 30 }, SEMESTRES = 8;
  const ESCADA = [['JR', 'JR', 1, 0], ['pleno', 'plena', 1.75, 150], ['sênior', 'sênior', 2.5, 450], ['gerente', 'gerente', 3.25, 1000], ['coordenador', 'coordenadora', 4, 1800], ['diretor', 'diretora', 5.6, 3000], ['CEO', 'CEO', 8.75, 5000]];
  // after senior, the jobs with tec choose between management and this: same experience, same pay
  const TECNICA = { 3: ['especialista técnico', 'especialista técnica'], 4: ['tech lead', 'tech lead'], 5: ['principal', 'principal'], 6: ['CTO', 'CTO'] };
  const CURSOS = {
    medicina: ['Medicina', 150], administracao: ['Administração', 50], direito: ['Direito', 60], engenharia: ['Engenharia', 70], arquitetura: ['Arquitetura', 60], computacao: ['Ciência da Computação', 60]
  };
  // the name of the minigame of each step, from JR up; tecs: from specialist up on the technical path. The games are in lugares/turnos.js (JR) and lugares/fases.js (the others)
  const FASES = {
    atendente: ['Pedido completo', 'Troco certo', 'Fila impaciente'],
    vendedor: ['Ache o produto', 'Cliente e produto', 'Preço que vende'],
    gerente: ['Setores cheios', 'Escala da semana', 'Estoque exato', 'Crise no balcão', 'Rede no verde', 'A próxima loja', 'Conta da rede inteira'],
    cozinheiro: ['Panelas no ponto', 'Receita na ordem', 'Comandas de cabeça'],
    cuidador: ['Hora do banho', 'Quem come o quê', 'Ronda dos bichos'],
    dj: ['Notas no tempo', 'Repita a batida', 'Mesa de som'],
    salvavidas: ['Boia ao mar', 'Bandeira certa', 'Salvamento'],
    assistente: ['E-mail ou golpe', 'Horários e prazos', 'Só o urgente'],
    dados: ['Leia o gráfico', 'Número estranho', 'Qual gráfico usar', 'Pedidos do time', 'Área no verde', 'Verba de dados', 'Aposta do ano'],
    software: ['Programe o robô', 'Caça ao bug', 'Do código ao ar', 'Time do projeto', 'Prioridade do sprint', 'Verba da tecnologia', 'Produto que vai longe'],
    engenheiro: ['Vão da ponte', 'Medidas da obra', 'Tubulação', 'Equipe da obra', 'Cronograma', 'Compra de materiais', 'A grande obra'],
    arquiteto: ['Fachada simétrica', 'Planta no lugar', 'Escala do desenho', 'Cliente indeciso', 'Etapas do projeto', 'Verba da reforma', 'Concurso internacional'],
    advogado: ['Prova que desmente', 'Palavras do processo', 'Ordem do caso', 'Equipe do caso', 'Cláusula trocada', 'O acordo', 'Escritório no verde'],
    professor: ['Certo ou errado', 'Notas da turma', 'Aula de memória', 'Grade de aulas', 'Conselho de classe', 'Verba da escola', 'Rede de ensino no verde'],
    medico: ['Diagnóstico', 'Triagem', 'Ajuste fino', 'Plantão', 'Protocolo', 'Hospital no verde', 'Pesquisa médica'],
    idiomas: ['Traduza a palavra', 'Monte a frase', 'Palavra e tradução', 'Quem ensina quem', 'Que idioma é esse?', 'Verba do intercâmbio', 'Escolas pelo mundo'],
    confeiteiro: ['Bolo de memória', 'Receita dobrada', 'Ponto certo'],
    artesao: ['Colar em sequência', 'Peça com defeito', 'Kit da feira'],
    astronauta: ['Pouso na Lua', 'Painel da nave', 'Amostras da Lua', 'Tripulação', 'Sequência da missão', 'Acoplamento', 'Estação no verde'],
    mecanico: ['Engrenagens', 'Ferramenta certa', 'Mangueiras do motor'],
    fotografo: ['Clique na hora', 'Foco no ponto', 'Pares do álbum'],
    jardineiro: ['Arranque o mato', 'Sol ou sombra', 'Irrigação'],
    motorista: ['Passageiros e cones', 'Pontos do bairro', 'Placas de trânsito'],
    designer: ['A melhor tela', 'Ícone fora do lugar', 'Componente certo', 'Retorno do cliente', 'Da ideia à tela', 'Verba do design', 'Projeto do estúdio']
  }, TECS = { dados: ['SQL na ordem', 'Revisão de consulta', 'Da fonte ao painel', 'Bronze, prata e ouro'], software: ['O custo do código', 'Revisão de código', 'Rede de servidores', 'Sistema no ar'], engenheiro: ['Medida segura', 'Inspeção', 'Teste de carga', 'Usina no verde'] };
  // nome: [ele, ela, neutro]; area: for the titles from manager up; casa: what the CEO runs; topo: pay at the very last step, when it is not base x 8.75; teto: last step, for the jobs that end at senior (from there the way up is another job); curso: any one of these; remoto: also at home
  const PROFS = {
    atendente: { nome: ['Atendente'], teto: 2, base: 28, faz: 'Monte o pedido de cada cliente.' },
    vendedor: { nome: ['Vendedor', 'Vendedora', 'Vendedor(a)'], teto: 2, base: 32, faz: 'Ache o produto que o cliente quer.' },
    gerente: { nome: ['Gerente de loja'], area: 'lojas', casa: 'da rede de lojas', base: 70, curso: ['administracao'], ou: ['atendente', 'vendedor', 'cozinheiro', 'confeiteiro'], faz: 'Não deixe nenhum setor transbordar.' },
    cozinheiro: { nome: ['Cozinheiro', 'Cozinheira', 'Cozinheiro(a)'], teto: 2, base: 32, faz: 'Tire cada panela no ponto.' },
    cuidador: { nome: ['Cuidador de animais', 'Cuidadora de animais', 'Cuidador(a) de animais'], teto: 2, base: 30, faz: 'Esfregue a sujeira dos bichos.' },
    dj: { nome: ['DJ'], teto: 2, base: 36, faz: 'Toque as notas na hora certa.' },
    salvavidas: { nome: ['Salva-vidas'], teto: 2, base: 34, faz: 'Jogue a boia para quem levantar o braço.' },
    assistente: { nome: ['Assistente virtual'], teto: 2, base: 35, remoto: 1, faz: 'Separe o e-mail importante do golpe.' },
    dados: { tec: 1, nome: ['Analista de dados'], area: 'dados', casa: 'da empresa de dados', base: 65, topo: 625, remoto: 1, curso: ['computacao', 'engenharia', 'administracao'], faz: 'Responda olhando o gráfico.' },
    software: { tec: 1, nome: ['Engenheiro de software', 'Engenheira de software', 'Engenheiro(a) de software'], area: 'tecnologia', casa: 'da empresa de software', base: 80, remoto: 1, curso: ['computacao'], faz: 'Programe o robô até a bandeira.' },
    engenheiro: { tec: 1, nome: ['Engenheiro', 'Engenheira', 'Engenheiro(a)'], area: 'engenharia', casa: 'da construtora', base: 70, curso: ['engenharia'], faz: 'Feche o vão da ponte com as vigas certas.' },
    arquiteto: { nome: ['Arquiteto', 'Arquiteta', 'Arquiteto(a)'], area: 'arquitetura', casa: 'do escritório de arquitetura', base: 60, remoto: 1, curso: ['arquitetura'], faz: 'Complete a fachada simétrica.' },
    advogado: { nome: ['Advogado', 'Advogada', 'Advogado(a)'], area: 'assuntos jurídicos', casa: 'do escritório de advocacia', base: 75, remoto: 1, curso: ['direito'], faz: 'Ache a prova que desmente a história.' },
    professor: { nome: ['Professor', 'Professora', 'Professor(a)'], area: 'ensino', casa: 'da rede de ensino', base: 45, curso: Object.keys(CURSOS), faz: 'Corrija a lição da turma.' },
    medico: { nome: ['Médico', 'Médica', 'Médico(a)'], area: 'saúde', casa: 'do hospital', base: 100, curso: ['medicina'], faz: 'Descubra o que o paciente tem.' },
    // the presence sends the position in this list: new jobs go at the end
    idiomas: { nome: ['Professor de língua estrangeira', 'Professora de língua estrangeira', 'Professor(a) de língua estrangeira'], area: 'idiomas', casa: 'da escola de idiomas', base: 48, remoto: 1, curso: Object.keys(CURSOS), faz: 'Traduza a palavra para o aluno.' },
    confeiteiro: { nome: ['Confeiteiro', 'Confeiteira', 'Confeiteiro(a)'], teto: 2, base: 36, faz: 'Monte o bolo igual ao pedido.' },
    artesao: { nome: ['Artesão', 'Artesã', 'Artesão(ã)'], teto: 2, base: 34, faz: 'Complete o desenho do colar.' },
    astronauta: { nome: ['Astronauta'], area: 'missões espaciais', casa: 'da agência espacial', base: 120, curso: ['engenharia', 'medicina', 'computacao'], faz: 'Pouse o módulo na Lua.' },
    mecanico: { nome: ['Mecânico', 'Mecânica', 'Mecânico(a)'], teto: 2, base: 42, faz: 'Descubra para que lado a engrenagem gira.' },
    fotografo: { nome: ['Fotógrafo', 'Fotógrafa', 'Fotógrafo(a)'], teto: 2, base: 36, faz: 'Fotografe o bicho na hora certa.' },
    jardineiro: { nome: ['Jardineiro', 'Jardineira', 'Jardineiro(a)'], teto: 2, base: 32, faz: 'Arranque o mato e poupe as flores.' },
    motorista: { nome: ['Motorista de ônibus'], teto: 2, base: 38, faz: 'Pegue os passageiros e desvie dos cones.' },
    designer: { nome: ['Product designer'], area: 'design', casa: 'do estúdio de design', base: 70, remoto: 1, curso: ['computacao', 'arquitetura'], faz: 'Escolha a tela sem problema de design.' }
  };
  const REMOTO = Object.keys(PROFS).filter(k => PROFS[k].remoto), COZINHA = ['atendente', 'cozinheiro', 'gerente'], LOJA = ['vendedor', 'atendente', 'gerente'];
  const POSTOS = { 3: ['atendente'], 4: ['atendente'], 5: COZINHA, 11: ['salvavidas', 'vendedor'], 12: ['atendente'], 13: ['atendente'], 14: ['cuidador', 'atendente'], 15: [...LOJA, 'arquiteto'], 16: ['atendente'], 17: [...LOJA, 'engenheiro', 'arquiteto'], 19: LOJA, 20: COZINHA, 21: ['atendente', 'vendedor', 'gerente'], 22: COZINHA, 23: COZINHA, 24: LOJA, 25: ['dj', 'atendente'], 26: ['dj', 'atendente'], 27: ['atendente'], 28: ['atendente', 'engenheiro'], 29: ['atendente', 'medico'], 30: ['salvavidas'], 33: ['cuidador', 'vendedor', 'gerente'], 34: LOJA, 35: ['professor', 'medico', 'atendente'], 36: [...REMOTO, 'engenheiro'], 37: ['professor'], 39: ['salvavidas', 'atendente'] };
  Object.entries({ 2: ['motorista'], 11: ['fotografo'], 13: ['fotografo', 'mecanico'], 14: ['fotografo', 'jardineiro', 'motorista'], 16: ['artesao', 'astronauta', 'fotografo'], 17: ['jardineiro', 'artesao'], 19: ['mecanico'], 20: ['confeiteiro'], 21: ['confeiteiro'], 28: ['mecanico'], 31: ['astronauta', 'fotografo', 'jardineiro'], 35: ['idiomas', 'astronauta'], 37: ['idiomas'], 39: ['artesao', 'confeiteiro'] }).forEach(([n, l]) => { POSTOS[n] = [...new Set([...(POSTOS[n] || []), ...l])]; });
  // whoever has the diploma pays less in the shops of the trade: shop -> courses
  const DESCONTO = .15, LOJAS = { mel: ['arquitetura', 'engenharia'], tok: ['arquitetura'], carros: ['engenharia'] };
  /* milestones, paid once: [id, name, what to do, goal, how much is done (s = career, h = house), prize] */
  const h = () => A.casaDe() || {}, melhor = o => Math.max(0, ...Object.keys(o.x).map(p => nivel(p, o))), diplomas = o => Object.values(o.f).filter(v => v === SEMESTRES).length;
  const MARCOS = {
    trabalho: [['t1', 'Primeiro dia', 'Faça um turno', 1, o => o.t, 20], ['t10', 'Pegando o jeito', 'Faça 10 turnos', 10, o => o.t, 60], ['t50', 'Funcionário do mês', 'Faça 50 turnos', 50, o => o.t, 200], ['t200', 'Vestiu a camisa', 'Faça 200 turnos', 200, o => o.t, 600],
      ['n1', 'Primeira promoção', 'Chegue a pleno trabalhando', 1, melhor, 50], ['n2', 'Sênior', 'Chegue a sênior trabalhando', 2, melhor, 150], ['n4', 'Referência na área', 'Chegue a coordenação ou tech lead', 4, melhor, 500], ['n6', 'No topo', 'Chegue a CEO ou CTO', 6, melhor, 1500],
      ['p3', 'Faz de tudo', 'Trabalhe em 3 profissões', 3, o => Object.keys(o.x).length, 60], ['p10', 'Currículo recheado', 'Trabalhe em 10 profissões', 10, o => Object.keys(o.x).length, 300], ['f1', 'Diploma na parede', 'Forme-se em um curso', 1, diplomas, 200], ['f3', 'Doutor em tudo', 'Forme-se em 3 cursos', 3, diplomas, 600]],
    casa: [['m1', 'A primeira peça', 'Coloque um móvel em casa', 1, () => A.conta('moveis'), 20], ['m10', 'Com cara de lar', 'Coloque 10 móveis', 10, () => A.conta('moveis'), 60], ['m30', 'Revista de decoração', 'Coloque 30 móveis', 30, () => A.conta('moveis'), 150], ['m75', 'Casa de novela', 'Coloque 75 móveis', 75, () => A.conta('moveis'), 400],
      ['v15', 'Nada repetido', 'Tenha 15 peças diferentes na casa do seu terreno', 15, () => new Set([...(h().m || []), ...(h().j || [])].map(q => q[0])).size, 120], ['j8', 'Jardim caprichado', 'Coloque 8 coisas no jardim do seu terreno', 8, () => h().j?.length || 0, 80], ['c7', 'Casa pronta', 'Termine o térreo da sua casa', 7, () => h().c || 0, 300], ['fa', 'Do meu jeito', 'Mude a fachada da sua casa', 1, () => +!!h().f, 100], ['pi', 'Todo mundo na água', 'Termine a piscina', 2, () => h().p || 0, 300]]
  };
  // who hires in each place: talking to them opens the jobs
  const CHEFES = new Set(['jgNanda', 'rosa', 'prJu', 'prKauan', 'pqCora', 'zooMarina', 'zooJurema', 'tksLia', 'musNonato', 'mlrTiao', 'crrDuda', 'pdZulmira', 'soMel', 'jpYumi', 'pzNonna', 'mdNina', 'bolCida', 'nina', 'tuca', 'djfita', 'krtRosa', 'estOsmar', 'lagTiao', 'petBia', 'rouRaul', 'escNina', 'naOdete', 'facAurora', 'cwLeo']);
  const CRIANCA = new Set(['bebe', 'pequena', 'crianca']), br = n => String(n).replace(/\B(?=(\d{3})+$)/g, '.'), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; if (t === 'button') e.type = 'button'; return e; };
  let A = null, J = null, turno = null, avisou = new Set();

  /* ---------- what is saved, checked field by field ---------- */
  const int = (v, m) => Number.isFinite(v) && v > 0 ? Math.min(m, Math.floor(v)) : 0;
  function le() { const q = J.lembra('carreira', null) || {}, o = { p: Object.hasOwn(PROFS, q.p) ? q.p : '', x: {}, r: {}, f: {}, g: {}, b: {}, m: {}, t: int(q.t, 1e7), d: q.d ? 1 : 0 }; Object.keys(PROFS).forEach(k => { const v = int(q.x?.[k], 1e6); if (v) o.x[k] = v; if (PROFS[k].tec && q.r?.[k]) o.r[k] = 1; }); Object.keys(CURSOS).forEach(k => { const v = int(q.f?.[k], SEMESTRES); if (v) o.f[k] = v; if (int(q.g?.[k], SEMESTRES) > v) o.g[k] = v + 1; if (q.b?.[k]) o.b[k] = 1; }); Object.values(MARCOS).flat().forEach(([k]) => { if (q.m?.[k]) o.m[k] = 1; });
    // missions pay experience to the job of the moment. Saves from before 3.2.7 have no k: there the missions counted for every job, so the jobs already worked keep them
    const feitas = A.missoes(), velho = !Number.isFinite(q.k) && (o.p || Object.keys(o.x).length); o.k = Math.min(feitas, int(q.k, 1e4));
    if (velho && feitas) { new Set([...Object.keys(o.x), ...(o.p ? [o.p] : [])]).forEach(p => { o.x[p] = (o.x[p] || 0) + feitas * EXP.missao; }); o.k = feitas; } else if (o.p && feitas > o.k) { o.x[o.p] = (o.x[o.p] || 0) + (feitas - o.k) * EXP.missao; o.k = feitas; }
    return o; }
  const grava = o => J.guarda('carreira', o);
  const xp = (p, o = le()) => o.x[p] || 0, teto = p => PROFS[p].teto ?? ESCADA.length - 1, nivel = (p, o) => { const v = xp(p, o); return Math.min(teto(p), ESCADA.reduce((a, e, i) => v >= e[3] ? i : a, 0)); }, proximo = (p, n) => n < teto(p) ? ESCADA[n + 1] : null, salario = (p, n = nivel(p)) => n === ESCADA.length - 1 && PROFS[p].topo || Math.round(PROFS[p].base * ESCADA[n][2]);
  const fase = (p, n, tec) => tec && n > 2 && TECS[p]?.[n - 3] || FASES[p][n];
  // what to say at the last step of a job
  const fimDe = p => PROFS.gerente.ou.includes(p) ? 'Topo desta profissão. O próximo passo é ser gerente de loja!' : PROFS[p].teto ? 'Topo desta profissão. Para ir além, uma faculdade abre carreiras que chegam a CEO.' : 'Você chegou ao topo!';
  const formado = (c, o = le()) => o.f[c] === SEMESTRES, menor = () => CRIANCA.has(A.eu.look.age);
  const genero = l => l?.genero === 'ela' ? 1 : l?.genero === 'ele' ? 0 : 2, nome = (p, l = A.eu.look) => { const q = PROFS[p].nome; return q[genero(l)] || q[0]; }, tecnica = (p, o = le()) => !!o.r[p], cargo = (n, l = A.eu.look, tec = false) => (tec && TECNICA[n] || ESCADA[n])[genero(l) === 1 ? 1 : 0];
  // "Analista de dados sênior", and from manager up "Diretora de dados"
  const titulo = (p, n = nivel(p), l = A.eu.look, tec = tecnica(p)) => n < 3 || tec && n === 5 ? nome(p, l) + ' ' + cargo(n, l, tec) : (c => c[0].toUpperCase() + c.slice(1))(cargo(n, l, tec)) + ' ' + (tec && n === 3 ? 'em ' + PROFS[p].area : n === 6 ? PROFS[p].casa : (p === 'gerente' && n === 3 ? 'regional de ' : 'de ') + PROFS[p].area);
  // '' when the person may take the job, or what is missing
  function falta(p, o = le()) { const q = PROFS[p]; if (!q.curso || q.curso.some(c => formado(c, o)) || q.ou?.some(k => nivel(k, o) > 1 && o.x[k])) return ''; const l = q.curso.length === Object.keys(CURSOS).length ? 'qualquer curso da faculdade' : q.curso.map(c => CURSOS[c][0]).join(' ou '); return 'Pede ' + l + (q.ou ? ', ou chegar a sênior como atendente, vendedor, cozinheiro ou confeiteiro' : '') + '.'; }

  /* ---------- where I am: which jobs there are here ---------- */
  function aqui() { const n = A.ilha(); if (A.mesa()) return { nome: 'Home office', l: REMOTO, n: -1 }; return POSTOS[n] ? { nome: A.lugar(), l: POSTOS[n], n } : null; }
  const daqui = (o = le()) => !!o.p && !!aqui()?.l.includes(o.p), lista = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l.at(-1), minusc = t => /^[A-Z]{2}/.test(t) ? t : t[0].toLowerCase() + t.slice(1);
  // the places that hire for a job, already loaded; the desk at home comes with the remote ones
  const lugaresDe = p => Object.keys(POSTOS).filter(k => POSTOS[k].includes(p) && A.existe(+k)).map(Number);

  /* ---------- one shift ---------- */
  function paga(p, exp) {
    const o = le(), antes = nivel(p, o), v = salario(p, antes); o.x[p] = (o.x[p] || 0) + exp; o.p ||= p; o.t++; grava(o); J.conta('turnos'); J.ganha(v); const agora = nivel(p, o); A.mudou();
    if (agora > antes) { J.anuncia('Promoção! Agora sou ' + titulo(p, agora) + '!'); [523, 659, 784, 1047].forEach((f, i) => J.bip(f, .16, 'square', .05, i * .11)); } else J.bip(880, .12, 'triangle', .06);
    return { v, exp, subiu: agora > antes, nivel: agora };
  }
  const barra = () => document.getElementById('turno'), onde = () => [Math.round(A.eu.x), Math.round(A.eu.y)].join();
  function para(motivo) { if (!turno) return; clearInterval(turno.t); turno = null; barra().hidden = true; if (motivo) J.diz(motivo); A.mudou(); }
  // nobody works out of the job: this holds for every way in
  const fora = p => { const o = le(); if (o.p === p && daqui(o)) return false; contrato(p); return true; };
  function sozinho(p) {
    if (turno || fora(p)) return; const b = barra(), i = el('i'), s = el('span'), x = el('button', '', 'Parar'), f = performance.now() + TURNO * 1000; b.replaceChildren(el('b', '', titulo(p)), s, el('div', 'trilho'), x); b.children[2].append(i); b.hidden = false; x.onclick = () => para('Turno interrompido. Sem salário desta vez.'); s.setAttribute('aria-hidden', 'true');
    turno = { p, de: onde(), t: setInterval(() => { const r = f - performance.now(); if (onde() !== turno.de) return para('Você saiu do posto: o turno parou.'); s.textContent = 'faltam ' + Math.max(0, Math.ceil(r / 1000)) + ' s'; i.style.width = Math.min(100, 100 - r / TURNO / 10) + '%'; if (r > 0) return; para(); const q = paga(p, EXP.sozinho); if (!q.subiu) J.diz(`Turno feito: ${q.v} moedas e ${q.exp} de experiência. T para mais um!`, 5000); }, 200) };
    J.diz(J.sorteia(['Mãos à obra!', 'Bora trabalhar!', 'Mais um turno!']), 2500); A.mudou();
  }
  const crianca = () => J.diz('Criança não trabalha: estuda e brinca! As missões e os jogos também dão moedas.', 6000);
  // T, or the button on the screen
  function aperta() {
    if (turno) return J.diz('Você já está trabalhando. Fique no posto até o fim!'); const a = aqui(); if (!a) return painel(); if (menor()) return crianca(); const o = le(); if (daqui(o)) return sozinho(o.p); ofertas(a);
  }
  const novo = (t, f, c = '') => { const b = el('button', c, t); b.onclick = f; return b; };
  // the bag in a place where the person does not work: which jobs there are here, and does one want to change?
  const volta = (p, o) => o.x[p] ? `Você volta de onde parou, com ${br(o.x[p])} de experiência.` : o.p ? 'Profissão nova: você começa do zero.' : '';
  function ofertas(a = aqui()) {
    const o = le(), pode = a.l.filter(p => !falta(p, o)).sort((x, y) => salario(y) - salario(x)); if (!pode.length) return painel();
    const box = el('div', 'carreira'), u = el('ul'); let fecha = () => {};
    box.append(el('p', '', o.p ? `Seu emprego é de ${minusc(titulo(o.p))}, e aqui não há vaga para isso. Quer trocar de emprego?` : 'Você ainda não tem emprego. Escolha um para começar: depois, você só trabalha onde contratam a sua profissão, e pode trocar quando quiser.'));
    u.append(...pode.map(p => { const c = el('li'), q = el('div', 'linha'); c.append(el('b', '', titulo(p)), el('small', '', `${salario(p)} moedas por turno. ${volta(p, o)}`)); q.append(novo(o.p ? 'Trocar para este' : 'Quero este emprego', () => { fecha(); assina(p); }, 'vai')); c.append(q); return c; })); box.append(u);
    if (o.p) { const q = el('div', 'linha'); q.append(novo('Ficar no meu emprego', () => fecha()), ...lugaresDe(o.p).slice(0, 2).map(k => novo('Ir: ' + A.nomeDe(k), () => { fecha(); J.viaja(k); }))); box.append(el('p', '', 'Cada profissão tem a sua experiência. A de agora fica guardada: se um dia voltar, continua do mesmo cargo.'), q); }
    fecha = J.painel(o.p ? 'Trocar de emprego?' : 'Seu primeiro emprego', box);
  }
  // the same question for one job only
  function contrato(p) {
    const a = aqui(), o = le(); if (menor()) return crianca(); if (!a?.l.includes(p) || falta(p, o)) return painel(); if (o.p === p) return;
    const box = el('div', 'carreira'), q = el('div', 'linha'); let fecha = () => {};
    box.append(el('p', '', o.p ? `Hoje você trabalha como ${minusc(titulo(o.p))} e ganha ${salario(o.p)} moedas por turno. O emprego novo é de ${minusc(titulo(p))}, por ${salario(p)} moedas. ${volta(p, o)}` : `O emprego é de ${minusc(titulo(p))}, por ${salario(p)} moedas o turno.`), el('p', '', o.p ? 'A sua experiência de agora fica guardada: se um dia voltar, continua do mesmo cargo.' : 'Você só trabalha onde contratam a sua profissão, e pode trocar quando quiser.'));
    q.append(novo(o.p ? 'Trocar de emprego' : 'Quero este emprego', () => { fecha(); assina(p); }, 'vai'), novo(o.p ? 'Ficar no meu emprego' : 'Agora não', () => fecha())); box.append(q); fecha = J.painel(o.p ? 'Trocar de emprego?' : 'Seu primeiro emprego', box);
  }
  // signed: the new job, and how to start the first shift
  function assina(p) {
    para(); const o = le(); o.p = p; grava(o); A.mudou(); J.bip(660, .1, 'triangle', .06); J.bip(880, .14, 'triangle', .06, .1);
    const box = el('div', 'carreira'), q = el('div', 'linha'); let fecha = () => {}; box.append(el('p', '', `Agora você trabalha como ${minusc(titulo(p))}. O minigame paga o mesmo que o turno sozinho e dá o triplo de experiência.`)); q.append(novo('Minigame, 3x experiência', () => { fecha(); minigame(p); }, 'vai'), novo('Trabalhar (T)', () => { fecha(); sozinho(p); }), novo('Depois', () => fecha())); box.append(q); fecha = J.painel('Emprego novo!', box);
  }
  async function minigame(p) {
    if (menor()) return crianca(); if (fora(p)) return; if (turno) para(); const n0 = nivel(p); if (!(await Promise.all(['turnos', ...(n0 ? ['fases'] : [])].map(Lugares.junto))).every(Boolean)) return J.diz('O trabalho não abriu. Tente de novo daqui a pouco.'); const raiz = el('div', 'turno-jogo'); let jogo = null, acabou = false;
    const fecha = J.quadro(titulo(p), raiz, { aoFechar: () => { jogo?.fecha(); if (!acabou) J.diz('Turno interrompido. Sem salário desta vez.'); }, aoTeclar: (e, desceu) => desceu ? jogo?.tecla(e) : false });
    const n = nivel(p), f = n ? Fases.de(p, n, tecnica(p)) : null; jogo = Turnos.abre({ id: p, nivel: n, fase: f, ilha: A.ilha(), segundos: TURNO, nome: fase(p, n, tecnica(p)), instrucao: f ? f[0] : PROFS[p].faz, raiz, J, fim: certos => {
      acabou = true; const q = paga(p, certos > 0 ? EXP.jogo : EXP.sozinho), v = xp(p), prox = proximo(p, q.nivel), box = el('div', 'fim'); box.append(el('h3', '', q.subiu ? 'Promoção: ' + titulo(p, q.nivel) + '!' : 'Turno feito!'), ...(q.subiu ? [el('p', '', 'Minigame novo: ' + fase(p, q.nivel, tecnica(p)) + '.')] : []), el('p', '', certos === 1 ? '1 acerto.' : certos + ' acertos.'), el('p', 'ganho', `+${q.v} moedas, +${q.exp} de experiência`), el('p', '', certos > 0 ? 'O triplo de experiência, por jogar o turno.' : 'Sem nenhum acerto, a experiência é a mesma da tecla T.'), el('p', '', prox ? `Faltam ${br(prox[3] - v)} de experiência para ${cargo(q.nivel + 1, A.eu.look, tecnica(p))}.` : fimDe(p)));
      if (q.subiu && q.nivel === 2 && PROFS[p].tec) box.append(el('p', '', 'Agora escolha o caminho em Carreira: gestão ou trilha técnica.'));
      const l = el('div', 'linha'), a = el('button', 'vai', 'Mais um turno'), c = el('button', '', 'Terminar'); a.onclick = () => { fecha(); minigame(p); }; c.onclick = () => fecha(); l.append(a, c); box.append(l); raiz.replaceChildren(box); a.focus({ preventScroll: true });
    } });
  }

  /* ---------- the school ---------- */
  function estuda(c) {
    const o = le(), f = o.f[c] || 0, [n, cheio] = CURSOS[c], preco = Math.round(cheio * (o.b[c] ? .5 : 1)), pago = o.g[c] > f; if (f === SEMESTRES) return J.diz('Você já se formou em ' + n + '. Parabéns de novo!');
    if (typeof Provas === 'undefined') return J.viaja(35); const box = el('div', 'carreira'); box.append(el('p', '', `${f + 1}º semestre de ${SEMESTRES}. A prova tem 5 perguntas, e 3 certas passam.`), el('p', '', pago ? 'Este semestre já está pago: é só refazer a prova.' : `O semestre custa ${preco} moedas${o.b[c] ? ', já com a meia bolsa' : ''}. Se não passar, dá para refazer sem pagar de novo.`)); const b = el('button', 'vai', pago ? 'Fazer a prova' : 'Pagar e fazer a prova'); box.append(b);
    const fecha = J.painel(n, box); b.onclick = () => {
      const q = le(); if (!(q.g[c] > (q.f[c] || 0))) { if (!J.paga(preco)) return fecha(); q.g[c] = (q.f[c] || 0) + 1; delete q.b[c]; grava(q); } fecha();
      Provas.abre(c, f + 1, J, certas => {
        const z = le(); if ((z.f[c] || 0) !== f) return ''; if (certas < 3) return 'Faltou pouco! O semestre continua pago: estude e tente de novo.'; z.f[c] = f + 1; delete z.g[c]; if (certas === 5 && f + 1 < SEMESTRES) z.b[c] = 1; grava(z); J.conta('semestres'); A.mudou();
        if (f + 1 === SEMESTRES) { J.anuncia('Me formei em ' + n + '!'); [523, 659, 784, 1047, 1319].forEach((h, i) => J.bip(h, .18, 'square', .05, i * .12)); return `Diploma na mão: você se formou em ${n}! Profissões novas: ${Object.keys(PROFS).filter(p => PROFS[p].curso?.includes(c)).map(p => nome(p)).join(', ')}.`; }
        return certas === 5 ? 'Nota máxima! O próximo semestre sai pela metade do preço.' : 'Passou! Mais um semestre vencido.';
      }, () => estuda(c));
    };
  }

  /* ---------- the panel ---------- */
  const CSS = `.carreira{display:grid;gap:14px}.carreira p{margin:0}.carreira .abas{display:flex}.carreira .abas button{flex:1}.carreira .abas button+button{border-left:0}.carreira .abas [aria-pressed=true]{background:var(--ink);color:var(--stone);font-weight:700}
.carreira .atual{background:var(--ink);color:var(--stone);padding:12px 14px;display:grid;gap:6px}.carreira .atual b{font:600 24px/1.1 "Pixelify Sans","Courier New",monospace;color:#fff1c4}.trilho{height:12px;border:2px solid var(--ink);background:#e4d8c2}.atual .trilho{border-color:var(--stone);background:#3a4058}.trilho i{display:block;height:100%;width:0;background:#5fae4a}
.carreira ul{list-style:none;margin:0;padding:0;display:grid;gap:8px}.carreira li{background:#fffaf0;border:2px solid var(--ink);padding:10px 12px;display:grid;gap:4px}.carreira li.fora{background:none;border-color:#1d213066}.carreira li>b{font-size:18px}.carreira li small{font-size:14.5px;line-height:1.35}.carreira .linha,.turno-jogo .linha{display:flex;flex-wrap:wrap;gap:8px;margin-top:4px}.carreira h3{margin:4px 0 0;font:600 20px/1.1 "Pixelify Sans","Courier New",monospace}
.carreira table{border-collapse:collapse;width:100%}.carreira th,.carreira td{text-align:left;padding:5px 8px 5px 0;border-bottom:2px solid #1d213026}.carreira td:not(:first-child),.carreira th:not(:first-child){text-align:right;font-variant-numeric:tabular-nums}.carreira td small{display:block;font-weight:400;font-size:14px}.carreira tr.eu td{font-weight:700;background:#fff1c4}
#turno{position:fixed;left:50%;top:84px;transform:translateX(-50%);z-index:3;display:grid;grid-template-columns:1fr auto;gap:4px 12px;align-items:center;width:min(340px,calc(100% - 24px));background:var(--stone);border:2px solid var(--ink);padding:8px 12px}#turno[hidden]{display:none}#turno .trilho{grid-column:1}#turno button{grid-column:2;grid-row:1/4;min-height:40px}#turno span{font-size:14px;font-variant-numeric:tabular-nums}
@media(max-width:620px){#turno{top:232px}}#gestos #gtrab[hidden]{display:none}`;
  function painel(aba = 'trabalho') {
    const raiz = el('div', 'carreira'), abas = el('div', 'abas'), corpo = el('div', 'carreira'), pinta = k => { aba = k; [...abas.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); corpo.replaceChildren(...(k === 'trabalho' ? trabalho() : k === 'marcos' ? conquistas() : estudos())); }; let fecha = () => {};
    [['trabalho', 'Trabalho'], ['estudos', 'Faculdade'], ['marcos', 'Marcos']].forEach(([k, t]) => { const b = el('button', '', t); b.dataset.k = k; b.onclick = () => pinta(k); abas.append(b); });
    const bt = (t, f, c = '') => { const b = el('button', c, t); b.onclick = () => { fecha(); f(); }; return b; };
    function resumo(p, o) { const v = xp(p, o), n = nivel(p, o), prox = proximo(p, n), c = el('div', 'atual'), t = el('div', 'trilho'), i = el('i'); i.style.width = (prox ? (v - ESCADA[n][3]) / (prox[3] - ESCADA[n][3]) * 100 : 100) + '%'; t.append(i); c.append(el('b', '', titulo(p, n)), el('span', '', `${salario(p, n)} moedas por turno. Minigame: ${fase(p, n, tecnica(p, o))}`), t, el('span', '', prox ? `${br(v)} de ${br(prox[3])} de experiência para ${cargo(n + 1, A.eu.look, tecnica(p, o))}` : fimDe(p))); return c; }
    // management or technical: may change at any time, nothing is lost
    function trilhas(p, o) {
      const g = el('div', 'abas'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', 'Trilha depois de sênior'); ['Gestão', 'Técnica'].forEach((x, i) => { const b = el('button', '', x); b.setAttribute('aria-pressed', i === +tecnica(p, o)); b.onclick = () => { const z = le(); if (i) z.r[p] = 1; else delete z.r[p]; grava(z); A.mudou(); pinta('trabalho'); }; g.append(b); });
      return [el('h3', '', 'Trilha depois de sênior'), g, el('p', '', (tecnica(p, o) ? 'Especialista, tech lead, principal e CTO.' : 'Gerente, coordenador, diretor e CEO.') + ' As duas pagam igual, e dá para trocar quando quiser.')];
    }
    function trabalho() {
      const o = le(), a = aqui(), l = []; if (o.p) { l.push(resumo(o.p, o)); if (!menor()) { const q = el('div', 'linha'); if (daqui(o)) q.append(bt('Minigame, 3x experiência', () => minigame(o.p), 'vai'), bt('Trabalhar (T)', () => sozinho(o.p))); else q.append(...lugaresDe(o.p).map(k => bt('Ir: ' + A.nomeDe(k), () => J.viaja(k)))); l.push(el('p', '', daqui(o) ? 'Você trabalha aqui.' : 'Este é o seu emprego. Você só trabalha onde contratam a sua profissão' + (PROFS[o.p].remoto ? ', ou no notebook de casa:' : ':')), q); }
        if (PROFS[o.p].tec) l.push(...trilhas(o.p, o)); } else l.push(el('p', '', 'Você ainda não tem emprego. Comece como atendente em quase qualquer loja, ou como assistente virtual, de casa.'));
      if (A.casa()) { const c = el('li'), u = el('ul'), b = el('button', 'vai', 'Assumir esta carreira'); c.append(el('b', '', 'Carreira da casa'), el('small', '', 'Você é dono da casa original do Hanami: pode começar como analista de dados sênior, com formação em engenharia.'), b); b.onclick = () => { assume(); pinta('trabalho'); }; u.append(c); l.push(u); }
      if (menor()) l.push(el('p', '', 'Criança não trabalha: estuda e brinca! Mude a idade do personagem quando quiser trabalhar.'));
      const cartao = p => { const n = nivel(p, o), f = falta(p, o), c = el('li', f ? 'fora' : ''), perto = a?.l.includes(p); c.append(el('b', '', f ? nome(p) : titulo(p, n)), el('small', '', `Minigame: ${fase(p, f ? 0 : n, tecnica(p, o))}. ${salario(p, f ? 0 : n)} moedas por turno.`)); if (f) c.append(el('small', '', f)); else if (!menor()) { const q = el('div', 'linha'); if (perto) q.append(bt(o.p ? 'Trocar para este emprego' : 'Quero este emprego', () => contrato(p), 'vai')); else q.append(...lugaresDe(p).slice(0, 3).map(k => bt('Ir: ' + A.nomeDe(k), () => J.viaja(k)))); c.append(q); } return c; };
      const vagas = a?.l.filter(p => p !== o.p) || []; if (vagas.length) { const u = el('ul'); u.append(...vagas.map(cartao)); l.push(el('h3', '', (o.p ? 'Outras vagas aqui: ' : 'Vagas aqui: ') + a.nome), u); } const outras = Object.keys(PROFS).filter(p => p !== o.p && !a?.l.includes(p)).sort((x, y) => !!falta(x, o) - !!falta(y, o)), u = el('ul'); u.append(...outras.map(cartao)); l.push(el('h3', '', a ? 'Em outros lugares' : o.p ? 'Outras profissões' : 'Profissões'), u);
      l.push(el('p', '', 'Para trocar de emprego, vá a um lugar que contrata a profissão que você quer e abra a maleta lá. A experiência da antiga fica guardada.'));
      l.push(el('p', '', `Um turno dura ${TURNO} segundos. Com T você trabalha sozinho e ganha ${EXP.sozinho} de experiência. Com o minigame, o salário é o mesmo e a experiência é ${EXP.jogo}. Cada missão feita vale ${EXP.missao} na profissão em que você está; você já fez ${A.missoes()}.`));
      const p = o.p || 'atendente', t = el('table'), tr = (q, c, tag = 'td') => { const r = el('tr', c); q.forEach(x => r.append(el(tag, '', x))); return r; }; t.append(tr(['Cargo e minigame', 'Experiência', 'Salário'], '', 'th'), ...ESCADA.slice(0, teto(p) + 1).map((e, i) => { const r = tr([titulo(p, i), br(e[3]), br(salario(p, i))], o.p && i === nivel(p, o) ? 'eu' : ''); r.firstChild.append(el('small', '', fase(p, i, tecnica(p, o)))); return r; })); l.push(el('h3', '', 'A escadinha'), t); if (PROFS[p].teto) l.push(el('p', '', PROFS.gerente.ou.includes(p) ? 'Daqui se sobe para gerente de loja, que chega a CEO da rede.' : 'As profissões com faculdade chegam a CEO.')); return l;
    }
    function conquistas() {
      const o = le(); return [el('p', '', 'Cada marco paga uma vez só, na hora em que você chega lá.'), ...[['trabalho', 'No trabalho'], ['casa', 'Enfeitando a casa']].flatMap(([g, t]) => { const l = MARCOS[g], u = el('ul'); u.append(...[...l].sort((a, b) => !!o.m[a[0]] - !!o.m[b[0]]).map(([id, n, oque, meta, f, v]) => { const li = el('li', o.m[id] ? 'fora' : ''), q = Math.min(meta, f(o)); li.append(el('b', '', (o.m[id] ? '✓ ' : '') + n), el('small', '', oque + (o.m[id] ? '. Feito!' : `. Vale ${br(v)} moedas.`))); if (!o.m[id]) { const tr = el('div', 'trilho'), i = el('i'); i.style.width = q / meta * 100 + '%'; tr.append(i); li.append(tr, el('small', '', `${q} de ${meta}`)); } return li; })); return [el('h3', '', `${t}: ${l.filter(q => o.m[q[0]]).length} de ${l.length}`), u]; })];
    }
    function estudos() {
      const o = le(), u = el('ul'); u.append(...Object.entries(CURSOS).map(([c, [n, preco]]) => { const f = o.f[c] || 0, li = el('li'), t = el('div', 'trilho'), i = el('i'); i.style.width = f / SEMESTRES * 100 + '%'; t.append(i); li.append(el('b', '', n), el('small', '', f === SEMESTRES ? 'Formação completa. Diploma na parede!' : `${f} de ${SEMESTRES} semestres. ${o.g[c] ? 'Semestre atual já pago.' : (o.b[c] ? Math.round(preco / 2) + ' moedas o próximo, com meia bolsa.' : preco + ' moedas por semestre.')}`), t, el('small', '', 'Abre: ' + Object.keys(PROFS).filter(p => PROFS[p].curso?.includes(c)).map(p => nome(p)).join(', ') + '.')); if (f < SEMESTRES) { const q = el('div', 'linha'); q.append(A.ilha() === 35 ? bt('Fazer a prova', () => estuda(c), 'vai') : bt('Ir para a faculdade', () => J.viaja(35))); li.append(q); } return li; }));
      return [el('p', '', 'Cada semestre é uma prova curta, com perguntas de verdade sobre o curso. Nota máxima dá meia bolsa no semestre seguinte. Com diploma de Arquitetura, você paga 15% menos na MeloyRerlin e na Topstop; com o de Engenharia, na MeloyRerlin e na Geep.'), u];
    }
    raiz.append(abas, corpo); pinta(aba); fecha = J.painel('Carreira', raiz);
  }
  function assume() { const o = le(); o.x.dados = Math.max(o.x.dados || 0, ESCADA[2][3]); o.f.engenharia = SEMESTRES; delete o.g.engenharia; delete o.b.engenharia; o.p = 'dados'; o.d = 1; grava(o); A.mudou(); }

  // one milestone at a time. What came ready with the career of the house counts as done, without the prize
  const PRONTOS = new Set(['n1', 'n2', 'f1']);
  function marcos() {
    if (!A.eu.name) return; const o = le(), m = Object.values(MARCOS).flat().find(q => !o.m[q[0]] && q[4](o) >= q[3]); if (!m) return; o.m[m[0]] = 1; grava(o); if (o.d && PRONTOS.has(m[0])) return;
    J.ganha(m[5]); J.anuncia(`Marco: ${m[1]}! Ganhei ${m[5]} moedas.`); [659, 784, 988].forEach((f, i) => J.bip(f, .14, 'triangle', .06, i * .1));
  }
  const desconto = loja => { const o = le(); return LOJAS[loja]?.some(c => formado(c, o)) ? DESCONTO : 0; }, preco = (v, loja) => Math.round(v * (1 - desconto(loja)));

  // once per visit: how to work here
  function chegou() { const a = aqui(); if (!a || turno || menor() || avisou.has(a.n) || !A.eu.name) return; const o = le(), pode = a.l.filter(p => !falta(p, o)); if (!pode.length) return; avisou.add(a.n); const como = J.toque ? 'toque na maleta' : 'aperte T'; J.diz(daqui(o) ? `Você trabalha aqui: ${como} para fazer um turno, ou abra Carreira para jogar o minigame.` : `Aqui contratam ${lista(pode.slice(0, 3).map(p => minusc(nome(p))))}. ${o.p ? `Para trocar de emprego, ${como}` : `Quer o emprego? ${como[0].toUpperCase() + como.slice(1)}`}.`, 6000); }
  function liga(j, a) { J = j; A = a; const s = el('style', '', CSS), b = el('div'); b.id = 'turno'; b.hidden = true; b.setAttribute('role', 'status'); document.head.append(s); document.body.append(b); }
  // for the guide of the square (guia.js): every job, what it pays, what it asks for and where it hires; and the job of who plays
  const vagas = () => { const o = le(); return Object.keys(PROFS).map(p => ({ p, nomes: PROFS[p].nome.slice(0, 2), nome: nome(p), base: PROFS[p].base, curso: PROFS[p].curso?.length === Object.keys(CURSOS).length ? ['qualquer curso'] : PROFS[p].curso?.map(c => CURSOS[c][0]), falta: falta(p, o), remoto: !!PROFS[p].remoto, topo: PROFS[p].teto ? 'sênior' : 'CEO', lugares: lugaresDe(p).map(k => A.nomeDe(k)) })); };
  const emprego = () => { const o = le(); return o.p ? { p: o.p, titulo: titulo(o.p), salario: salario(o.p), aqui: daqui(o) } : null; };
  return { vagas, emprego, marcos, desconto, preco, MARCOS, liga, aperta, painel, estuda, minigame, assume, chegou, aqui, le, titulo, nivel, formado, ehChefe: id => CHEFES.has(id), get trabalhando() { return !!turno; }, get mostra() { return !turno && !!A.eu.name && !menor() && !!aqui(); },
    // what travels in the presence: [profession, step, 1 on the technical path]; and how the others read it
    get cracha() { const o = le(); return o.p && !menor() ? [Object.keys(PROFS).indexOf(o.p), nivel(o.p, o), o.r[o.p] || 0] : undefined; }, fase, deQuem(c, look) { const p = Array.isArray(c) && Object.keys(PROFS)[c[0]]; return p && Number.isInteger(c[1]) && c[1] >= 0 && c[1] <= teto(p) && !CRIANCA.has(look?.age) ? titulo(p, c[1], look, c[2] === 1 && !!PROFS[p].tec) : ''; }, PROFS, ESCADA, CURSOS, POSTOS, _: { paga, falta, salario } };
})();
