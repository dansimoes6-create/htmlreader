'use strict';
// ===== Expansões: finanças, senhorio, corrida, seita, zoológico, mercado negro, lutador 2.0, ao ar livre =====

// ---------- Investimentos, empréstimo e previdência ----------
const STOCKS = ['Aurora Tech', 'Banco Meridiano', 'Petrolífera Atlas', 'Varejo Lumen', 'Farma Vida', 'Energia Solaris', 'Mineradora Granito', 'Aérea Céu Azul', 'Games Pixel', 'Alimentos Safra'];
const INV_TYPES = [
  { k: 'titulo', n: 'Títulos públicos', ic: '🏛️', d: 'Rende pouco, quase sem risco', mu: 6, sd: 2 },
  { k: 'fundo', n: 'Fundo de índice', ic: '📊', d: 'Acompanha o mercado', mu: 7, sd: 14 },
  { k: 'fii', n: 'Fundo imobiliário', ic: '🏢', d: 'Paga dividendos anuais', mu: 5, sd: 10 },
  { k: 'acao', n: 'Ações de uma empresa', ic: '📈', d: 'Pode multiplicar... ou falir', mu: 9, sd: 32 },
  { k: 'cripto', n: 'Criptomoeda', ic: '🪙', d: 'Montanha-russa total', mu: 15, sd: 75 }
];
const Finance = {
  invMenu() {
    const p = P(); p.inv = p.inv || [];
    const items = [{ ic: '➕', t: 'Fazer um investimento', sub: `Saldo disponível ${fmt(p.money)}`, fn: () => this.buy() }];
    if (p.inv.length) {
      items.push({ sep: 'Carteira' });
      p.inv.forEach(i => { const r = i.cost ? Math.round((i.amt / i.cost - 1) * 100) : 0; items.push({ ic: INV_TYPES.find(t => t.k === i.k)?.ic || '💼', t: i.n, sub: `${fmt(i.amt)} • ${r >= 0 ? '+' : ''}${r}% desde a compra`, fn: () => this.sell(i) }); });
    }
    return { title: 'Investimentos', head: `<p class="muted">Investido: ${fmt(p.inv.reduce((a, i) => a + i.amt, 0))}. Os rendimentos são calculados a cada ano.</p>`, items };
  },
  async buy() {
    const p = P(); p.inv = p.inv || []; if (p.age < 18) return UI.alert('Investimentos', 'Você precisa ter 18 anos.');
    const t = await UI.choose('Investir em quê?', 'Escolha o tipo:', INV_TYPES.map(x => ({ t: `${x.ic} ${x.n}`, sub: x.d, v: x }))); if (!t) return;
    let name = t.n; if (t.k === 'acao') { const s = await UI.choose('Ações', 'Qual empresa?', R.sample(STOCKS, 5).map(x => ({ t: x, v: x }))); if (!s) return; name = `Ações ${s}`; }
    if (t.k === 'cripto') name = R.pick(['BitMoeda', 'Etérea', 'DogeReal', 'LunaCoin', 'SolarToken']);
    const v = await UI.prompt('Valor', [{ k: 'amt', label: `Quanto investir? (${C().cur})`, type: 'number', value: Math.round(Math.min(p.money, M(1000)) * C().rate) }]);
    if (!v) return; const amt = Math.round(Number(v.amt) / C().rate); if (!(amt > 0)) return;
    if (!(await pay(amt))) return;
    const ex = p.inv.find(i => i.n === name); if (ex) { ex.amt += amt; ex.cost += amt; } else p.inv.push({ id: uid(), k: t.k, n: name, amt, cost: amt });
    log(`Investi ${fmt(amt)} em ${name}. 📈`); cnt('investimentos');
  },
  async sell(i) {
    const p = P();
    const r = await UI.choose(i.n, `Valor atual: ${fmt(i.amt)}`, [{ t: 'Vender tudo', v: 1 }, { t: 'Vender metade', v: .5 }]); if (!r) return;
    const v = Math.round(i.amt * r); const gain = v - Math.round(i.cost * r); const tax = gain > 0 ? Math.round(gain * .15) : 0;
    cash(v - tax); i.amt -= v; i.cost -= Math.round(i.cost * r); if (i.amt <= 1) p.inv = p.inv.filter(x => x !== i);
    log(`Vendi ${i.n}: ${fmt(v - tax)}${tax ? ` (imposto ${fmt(tax)})` : ''}.`);
  },
  async loan() {
    const p = P();
    if (p.bankLoan?.bal > 0) {
      const r = await UI.choose('Empréstimo bancário', `Você deve ${fmt(p.bankLoan.bal)} (parcela ${fmt(p.bankLoan.pmt)}/ano, juros ${Math.round(p.bankLoan.rate * 100)}%).`, [{ t: 'Quitar agora', v: 1 }]);
      if (r && (await pay(p.bankLoan.bal))) { log('Quitei meu empréstimo bancário. 🏦', 'good'); p.bankLoan = null; } return;
    }
    if (p.age < 18) return UI.alert('Banco', 'Menores de idade não podem pegar empréstimos.');
    const income = (p.job?.sal || 0) + (p.pension || 0) + (p.pt?.sal || 0);
    const credit = clamp(50 + (income > 0 ? 20 : -20) - (p.record.length * 15) - (p.money < 0 ? 25 : 0) + (netWorth() > M(100000) ? 15 : 0));
    const max = Math.max(M(1000), Math.round(income * 2 + Math.max(0, netWorth()) * .3));
    const v = await UI.choose('Empréstimo bancário', `Score de crédito: ${credit}/100. Limite pré-aprovado: ${fmt(max)}.`, [.25, .5, 1].map(f => ({ t: fmt(Math.round(max * f)), v: Math.round(max * f) })));
    if (!v) return;
    if (!R.ch(credit / 100)) return UI.alert('Negado', 'O banco recusou seu pedido de empréstimo.', '🏦');
    const rate = (40 - credit / 4) / 100, n = 5;
    p.bankLoan = { bal: v, rate, pmt: Math.round(v * rate / (1 - Math.pow(1 + rate, -n))) };
    cash(v); log(`Peguei ${fmt(v)} emprestado no banco a ${Math.round(rate * 100)}% ao ano. 🏦`);
    return UI.alert('Aprovado', `${fmt(v)} na conta. Parcela anual: ${fmt(p.bankLoan.pmt)} por 5 anos.`, '🏦');
  },
  async prevMenu() {
    const p = P(); p.prev = p.prev || 0;
    const r = await UI.choose('Previdência privada', `Saldo: ${fmt(p.prev)}. Contribuição atual: ${p.prevPct || 0}% do salário. Rende ~6% ao ano. Saque sem multa a partir dos 60 anos.`,
      [{ t: 'Contribuir 0%', v: 'p0' }, { t: 'Contribuir 5%', v: 'p5' }, { t: 'Contribuir 10%', v: 'p10' }, { t: 'Contribuir 15%', v: 'p15' }, { t: 'Sacar tudo', sub: p.age < 60 ? 'Multa de 20%' : 'Sem multa', v: 'sac' }]);
    if (!r) return;
    if (r === 'sac') { if (!p.prev) return; const v = Math.round(p.prev * (p.age < 60 ? .8 : 1)); cash(v); p.prev = 0; log(`Saquei ${fmt(v)} da previdência privada.`); return; }
    p.prevPct = Number(r.slice(1)); log(`Defini minha contribuição para a previdência em ${p.prevPct}%.`);
  },
  tick() {
    const p = P();
    for (const i of (p.inv || []).slice()) {
      const t = INV_TYPES.find(x => x.k === i.k);
      let g = clamp(R.norm(t.mu, t.sd), -90, 400) / 100;
      if (i.k === 'acao' && R.ch(.015)) { g = -1; log(`A empresa das minhas ${i.n.toLowerCase()} faliu! 📉`, 'bad'); }
      if (i.k === 'cripto' && R.ch(.02)) { g = R.int(5, 15); log(`${i.n} explodiu de valor! 🚀`, 'good'); }
      i.amt = Math.max(0, Math.round(i.amt * (1 + g)));
      if (i.k === 'fii') cash(Math.round(i.amt * .05));
      if (i.amt <= 0) p.inv = p.inv.filter(x => x !== i);
    }
    if (p.bankLoan?.bal > 0) {
      const l = p.bankLoan; const interest = Math.round(l.bal * l.rate); const pmt = Math.min(l.pmt, l.bal + interest);
      cash(-pmt); l.bal = Math.max(0, l.bal + interest - pmt);
      if (!l.bal) { log('Paguei a última parcela do empréstimo bancário! 🎉', 'good'); p.bankLoan = null; }
      else if (p.money < -M(10000) && R.ch(.3)) { log('Meu nome foi para a lista de inadimplentes. 😰', 'bad'); ch('hap', -8); }
    }
    if (p.prev > 0) p.prev = Math.round(p.prev * (1 + R.int(3, 9) / 100));
    if (p.prevPct && p.job) { const c = Math.round(p.job.sal * p.prevPct / 100); cash(-c); p.prev = (p.prev || 0) + c; }
  }
};

// ---------- Senhorio ----------
const TENANT_TYPES = [
  { d: 'Pagador(a) pontual', risk: .03, mess: .02 }, { d: 'Estudante festeiro(a)', risk: .15, mess: .25 }, { d: 'Família com 3 filhos', risk: .08, mess: .15 },
  { d: 'Músico(a) que ensaia em casa', risk: .12, mess: .1 }, { d: 'Aposentado(a) tranquilo(a)', risk: .04, mess: .03 }, { d: 'Dono(a) de 4 gatos', risk: .06, mess: .2 },
  { d: 'Executivo(a) que viaja muito', risk: .05, mess: .02 }, { d: 'Influenciador(a) de festas', risk: .18, mess: .3 }, { d: 'Casal recém-casado', risk: .06, mess: .05 }
];
const Landlord = {
  async rent(a) {
    const p = P();
    if (a.rented) {
      const t = a.tenant || {};
      const r = await UI.choose(`Inquilino: ${t.name || '—'}`, `${t.d || ''}\nAluguel: ${fmt(a.rent)}/ano • satisfação ${t.sat ?? 50}%${t.late ? `\nAtrasado: ${fmt(t.late)}` : ''}`, [
        { t: 'Cobrar aluguel atrasado', v: 'cobrar' }, { t: 'Reajustar aluguel (+10%)', v: 'reaj' }, { t: 'Fazer reparos', sub: fmt(Math.round(a.val * .02)), v: 'rep' },
        { t: 'Conversar com o inquilino', v: 'conv' }, { t: 'Despejar', sub: 'Custa honorários e karma', v: 'desp' }]);
      if (!r) return;
      if (r === 'cobrar') { if (!t.late) return UI.alert('Aluguel', 'Está tudo em dia.'); if (R.ch(.6)) { cash(t.late); t.late = 0; t.sat -= 5; return UI.alert('Aluguel', 'O inquilino pagou o atraso.', '💵'); } t.sat -= 10; return UI.alert('Aluguel', `${t.name} disse que vai pagar "semana que vem".`, '🙄'); }
      if (r === 'reaj') { a.rent = Math.round(a.rent * 1.1); t.sat -= 15; if (t.sat < 20 && R.ch(.5)) { this.vacate(a, `${t.name} não aceitou o reajuste e se mudou.`); } return; }
      if (r === 'rep') { const c = Math.round(a.val * .02); if (!(await pay(c))) return; a.cond = clamp(a.cond + 15); t.sat = clamp((t.sat || 50) + 20); return UI.alert('Reparos', 'O imóvel ficou bem melhor e o inquilino agradeceu.', '🔧'); }
      if (r === 'conv') { t.sat = clamp((t.sat || 50) + R.int(-3, 8)); return UI.alert(t.name, R.pick(['Reclamou da torneira pingando.', 'Elogiou o bairro.', 'Perguntou se pode ter um cachorro.', 'Disse que a vizinha é barulhenta.', 'Pediu desconto no aluguel.']), '🗣️'); }
      if (r === 'desp') { if (!(await pay(M(3000), 'o advogado'))) return; karma(-5); this.vacate(a, `Despejei ${t.name} do meu imóvel.`); return; }
      return;
    }
    const cands = R.sample(TENANT_TYPES, 3).map(tt => ({ ...tt, name: `${randFirst(C().lang, R.pick(['M', 'F']))} ${randLast(C().lang)}`, offer: Math.round(a.val * R.int(40, 70) / 1000 * (a.cond / 100 + .5)) }));
    const c = await UI.choose('Escolher inquilino', `Candidatos para ${a.t.toLowerCase()}:`, cands.map(x => ({ t: `${x.name} — ${fmt(x.offer)}/ano`, sub: x.d, v: x })));
    if (!c) return;
    a.rented = true; a.rent = c.offer; a.home = false; a.tenant = { name: c.name, d: c.d, risk: c.risk, mess: c.mess, sat: 60, late: 0, yrs: 0 };
    log(`Aluguei minha ${a.t.toLowerCase()} para ${c.name} por ${fmt(c.offer)}/ano. 🔑`); cnt('inquilinos');
  },
  vacate(a, msg) { a.rented = false; a.tenant = null; a.rent = 0; log(msg); },
  tickHouse(a) {
    const t = a.tenant || (a.tenant = { name: 'Inquilino', d: '', risk: .08, mess: .08, sat: 50, late: 0, yrs: 0 });
    t.yrs++;
    if (R.ch(t.risk)) { t.late += a.rent; log(`${t.name} não pagou o aluguel da ${a.t.toLowerCase()} este ano.`, 'bad'); }
    else cash(Math.round(a.rent * (1 - C().tax)));
    if (R.ch(t.mess)) { a.cond = clamp(a.cond - R.int(8, 20)); log(`${t.name} ${R.pick(['deu uma festa que quebrou metade da casa', 'deixou o banheiro alagar', 'pintou a sala de roxo sem avisar', 'arrancou o carpete'])}.`, 'bad'); }
    t.sat = clamp(t.sat + (a.cond > 60 ? 3 : -8) + R.int(-5, 5));
    if (a.cond < 40 && R.ch(.4)) Events.queue(() => ask(`${t.name} pede reparos urgentes na ${a.t.toLowerCase()}: ${R.pick(['vazamento no teto', 'chuveiro queimado', 'portão quebrado', 'infiltração', 'cupins'])}.`, [
      ['Consertar', () => { const c = Math.round(a.val * .02); cash(-c); a.cond = clamp(a.cond + 20); t.sat = clamp(t.sat + 15); return `Consertei por ${fmt(c)}.`; }],
      ['Enrolar', () => { t.sat -= 20; return `${t.name} ficou furioso(a).`; }]], 'Senhorio', '🔧'));
    if (t.sat < 15 && R.ch(.5)) this.vacate(a, `${t.name} se mudou da minha ${a.t.toLowerCase()} insatisfeito(a).`);
    if (t.late > a.rent * 2 && R.ch(.3)) { log(`${t.name} sumiu devendo ${fmt(t.late)}.`, 'bad'); this.vacate(a, 'O imóvel ficou vazio.'); }
  }
};

// ---------- Corrida ----------
const RACE_SERIES = [
  { n: 'Kart', prize: 2000, cost: 8000 }, { n: 'Fórmula Regional', prize: 40000, cost: 120000 }, { n: 'Turismo', prize: 150000, cost: 400000 },
  { n: 'Endurance', prize: 400000, cost: 900000 }, { n: 'Fórmula Elite', prize: 2500000, cost: 5000000 }
];
const RACE_TRACKS = ['Circuito da Serra', 'Autódromo do Litoral', 'Pista das Dunas', 'Anel Metropolitano', 'Curva do Diabo GP', 'Circuito Noturno da Baía', 'Rally do Vale'];
const Racing = {
  menu() {
    const p = P(), r = p.sp.race;
    if (!r) return { title: 'Automobilismo', items: [{ ic: '🏎️', t: 'Começar no kart', sub: `A partir de 8 anos • ${fmt(M(5000))}`, fn: async () => {
      if (p.age < 8) return UI.alert('Kart', 'Muito novo(a).');
      if (!(await pay(M(5000), 'o kart'))) return;
      const v = await UI.prompt('Sua equipe', [{ k: 'n', label: 'Nome da equipe', type: 'text', value: `${p.last} Racing` }]); if (!v) return;
      p.sp.race = { series: 0, skill: R.int(10, 30) + (p.talent === 'esporte' ? 10 : 0), team: { n: v.n, crew: 1, car: 1, sponsor: 0 }, pts: 0, races: 0, wins: 0, pods: 0, titles: 0 };
      log(`Comecei a correr de kart pela equipe ${v.n}. 🏎️`, 'good');
    } }] };
    const s = RACE_SERIES[r.series];
    return { title: `${s.n} — ${r.team.n}`, head: `<div class="npchead"><div class="muted">${r.races} corridas • ${r.wins} vitórias • ${r.pods} pódios • ${r.titles} títulos • ${r.pts} pts nesta temporada</div>
      <div class="mini"><span>Pilotagem</span><div class="mbar"><i style="width:${r.skill}%"></i></div></div><div class="mini"><span>Carro (nível ${r.team.car})</span><div class="mbar"><i style="width:${r.team.car * 10}%"></i></div></div><div class="mini"><span>Mecânicos (nível ${r.team.crew})</span><div class="mbar"><i style="width:${r.team.crew * 10}%"></i></div></div>
      <div class="muted">Patrocínio: ${r.team.sponsor ? fmt(r.team.sponsor) + '/ano' : 'nenhum'}</div></div>`, items: [
      { ic: '🏁', t: 'Correr a próxima etapa', sub: `${used('corrida')}/5 etapas este ano`, fn: () => this.race() },
      { ic: '🎮', t: 'Treinar no simulador', fn: async () => { if (!lim('simulador', 3)) return UI.alert('Simulador', 'Já treinou bastante.'); r.skill = clamp(r.skill + R.int(1, 4)); return UI.alert('Simulador', 'Você decorou cada curva.', '🎮'); } },
      { ic: '🔧', t: 'Contratar mecânicos melhores', sub: fmt(M(s.cost * .15 * r.team.crew)), fn: async () => { if (r.team.crew >= 10) return UI.alert('Equipe', 'Sua equipe já é a melhor do grid.'); if (!(await pay(M(s.cost * .15 * r.team.crew)))) return; r.team.crew++; return UI.alert('Equipe', `Pit stops mais rápidos! Mecânicos nível ${r.team.crew}.`, '🔧'); } },
      { ic: '⚙️', t: 'Melhorar o carro', sub: fmt(M(s.cost * .25 * r.team.car)), fn: async () => { if (r.team.car >= 10) return UI.alert('Carro', 'O carro já está no limite do regulamento.'); if (!(await pay(M(s.cost * .25 * r.team.car)))) return; r.team.car++; return UI.alert('Carro', `Motor e aerodinâmica melhorados! Carro nível ${r.team.car}.`, '⚙️'); } },
      { ic: '🤝', t: 'Buscar patrocinador', fn: async () => { if (!lim('patrocinio')) return UI.alert('Patrocínio', 'As marcas só renovam no ano que vem.'); if (R.ch(.25 + r.wins * .03 + p.fame / 200)) { r.team.sponsor = M(Math.round(s.cost * R.int(20, 60) / 100)); const b = R.pick(['Refri Turbo', 'Pneus Garra', 'Banco Meridiano', 'Energético Raio', 'Óleo Nobre']); log(`Fechei patrocínio com a ${b}: ${fmt(r.team.sponsor)}/ano.`, 'good'); return UI.alert('Patrocínio!', `${b} vai patrocinar sua equipe.`, '🤝'); } return UI.alert('Patrocínio', 'Nenhuma marca se interessou ainda.'); } },
      ...(r.series < 4 ? [{ ic: '⬆️', t: `Subir para ${RACE_SERIES[r.series + 1].n}`, sub: `Orçamento ${fmt(M(RACE_SERIES[r.series + 1].cost))}`, fn: async () => { if (r.titles < r.series + 1 && r.skill < 40 + r.series * 12) return UI.alert('Categoria', 'Você precisa de mais títulos ou mais habilidade.'); if (!(await pay(M(RACE_SERIES[r.series + 1].cost), 'o orçamento da nova categoria'))) return; r.series++; r.pts = 0; r.team.car = Math.max(1, r.team.car - 3); log(`Subi para a ${RACE_SERIES[r.series].n}! 🏎️`, 'good'); fame(5); } }] : []),
      { ic: '🚪', t: 'Pendurar o capacete', cls: 'danger', fn: async () => { if (!(await UI.confirm('Aposentar', 'Encerrar a carreira de piloto?'))) return; log(`Me aposentei das pistas com ${r.wins} vitórias e ${r.titles} títulos.`); p.sp.race = null; UI.back(); } }
    ] };
  },
  async race() {
    const p = P(), r = p.sp.race, s = RACE_SERIES[r.series];
    if (used('corrida') >= 5) return UI.alert('Calendário', 'A temporada deste ano acabou.');
    const track = R.pick(RACE_TRACKS);
    const tire = await UI.choose(track, 'Qual pneu na largada?', [{ t: 'Macios', sub: 'Rápidos, gastam logo', v: { b: 6, risk: .03 } }, { t: 'Médios', sub: 'Equilibrados', v: { b: 3, risk: 0 } }, { t: 'Duros', sub: 'Lentos, duram muito', v: { b: 0, risk: -.02 } }, { t: 'De chuva', sub: R.ch(.3) ? 'O céu está fechado...' : 'Previsão de sol', v: { b: R.ch(.3) ? 10 : -8, risk: 0 } }]);
    if (!tire) return;
    const style = await UI.choose(track, 'Estratégia de corrida:', [{ t: 'Agressiva', sub: 'Ultrapassar a qualquer custo', v: { b: 8, risk: .08 } }, { t: 'Equilibrada', v: { b: 3, risk: .03 } }, { t: 'Conservadora', sub: 'Terminar a prova', v: { b: -3, risk: 0 } }]);
    if (!style) return;
    const pit = await UI.choose(track, 'Quantas paradas nos boxes?', [{ t: 'Uma parada', v: r.team.crew >= 5 ? 4 : 1 }, { t: 'Duas paradas', v: r.team.crew >= 7 ? 6 : 0 }, { t: 'Nenhuma (arriscado)', v: R.int(-8, 8) }]);
    if (pit === null) return;
    lim('corrida', 5); r.races++; cnt('corridas');
    const crash = clamp(.04 + tire.risk + style.risk - r.skill / 1000, .01, .3);
    if (R.ch(crash)) {
      const d = R.int(5, 40); ch('hea', -d); const fix = M(s.cost * .1); cash(-fix);
      log(`Bati forte no ${track}! (-${d} saúde, conserto ${fmt(fix)})`, 'bad');
      if (R.ch(.02 + r.series * .005)) { die(`um acidente no ${track}`); return; }
      return UI.alert('Batida!', `Você perdeu o controle e bateu. Abandono. Conserto: ${fmt(fix)}.`, '💥');
    }
    const score = r.skill * .55 + r.team.car * 5 + r.team.crew * 3 + tire.b + style.b + pit + R.int(0, 30) - r.series * 6;
    const pos = clamp(Math.round(21 - score / 4.5 + R.int(-2, 2)), 1, 20);
    const pts = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1][pos - 1] || 0; r.pts += pts;
    const prize = M(Math.round(s.prize * (pos <= 3 ? [1, .6, .4][pos - 1] : pos <= 10 ? .1 : 0))); cash(prize);
    if (pos === 1) { r.wins++; fame(2 + r.series); } if (pos <= 3) r.pods++;
    r.skill = clamp(r.skill + 1);
    const txt = pos === 1 ? R.pick(['Vitória de ponta a ponta!', 'Ultrapassagem na última volta! VITÓRIA!', 'Venci com o pneu em frangalhos!']) : pos <= 3 ? 'Pódio! 🍾' : pos <= 10 ? 'Terminei na zona de pontos.' : 'Corrida difícil, fora dos pontos.';
    log(`${s.n} — ${track}: ${pos}º lugar. ${txt}`, pos <= 3 ? 'good' : '');
    return UI.alert(`${pos}º lugar`, `${txt}\n+${pts} pontos (total ${r.pts})${prize ? `\nPrêmio: ${fmt(prize)}` : ''}`, pos === 1 ? '🏆' : '🏁');
  },
  tick() {
    const p = P(), r = p.sp.race; if (!r) return;
    const s = RACE_SERIES[r.series];
    cash(-M(Math.round(s.cost * .2)) + r.team.sponsor);
    if (r.pts >= 70) { r.titles++; cnt('titulos'); Meta.ach('campeao'); fame(5 + r.series * 3); log(`Fui CAMPEÃO da ${s.n} com ${r.pts} pontos! 🏆`, 'good'); }
    else if (r.pts > 0) log(`Terminei a temporada da ${s.n} com ${r.pts} pontos.`);
    r.pts = 0;
    if (p.age > 42) r.skill = clamp(r.skill - R.int(1, 3));
    if (r.team.sponsor && R.ch(.25)) { r.team.sponsor = 0; log('Meu patrocinador não renovou o contrato.', 'bad'); }
  }
};

// ---------- Líder de seita ----------
const DOCTRINES = ['Adoradores do Cometa', 'Filhos da Luz Interior', 'Ordem do Cristal Sagrado', 'Igreja da Prosperidade Infinita', 'Irmandade do Sétimo Portal', 'Seguidores da Lua Azul'];
const Cult = {
  menu() {
    const p = P(), c = p.sp.cult;
    if (!c) return { title: 'Seita', items: [{ ic: '🕯️', t: 'Fundar uma seita', sub: 'A partir de 21 anos', fn: async () => {
      if (p.age < 21) return UI.alert('Seita', 'Ninguém segue um líder tão jovem.');
      const d = await UI.choose('Doutrina', 'No que seus seguidores vão acreditar?', DOCTRINES.map(t => ({ t, v: t }))); if (!d) return;
      p.sp.cult = { name: d, fol: R.int(3, 12), loy: 60, temple: 0, heat: 0 }; karma(-5); log(`Fundei a seita "${d}". 🕯️`);
    } }] };
    const act = (ic, t, sub, f) => ({ ic, t, sub, fn: async () => { if (!lim('seita_' + t, 2)) return UI.alert(t, 'Os seguidores precisam de descanso.'); return f(); } });
    return { title: c.name, head: `<div class="npchead"><div class="muted">${c.fol.toLocaleString('pt-BR')} seguidores • ${c.temple ? `templo nível ${c.temple}` : 'sem templo'}</div><div class="mini"><span>Lealdade</span><div class="mbar"><i style="width:${c.loy}%"></i></div></div><div class="mini"><span>Atenção da polícia</span><div class="mbar"><i style="width:${c.heat}%;background:var(--bad)"></i></div></div></div>`, items: [
      act('📣', 'Recrutar seguidores', '', () => { const n = Math.round(R.int(2, 25) * (1 + p.fame / 40) * (p.talent === 'carisma' ? 1.6 : 1) * (1 + c.temple * .5)); c.fol += n; c.heat = clamp(c.heat + 2); return UI.alert('Recrutamento', `${n} novas almas se juntaram a você.`, '📣'); }),
      act('🙌', 'Fazer um sermão', '', () => { const d = R.int(-3, 12); c.loy = clamp(c.loy + d); return UI.alert('Sermão', d > 0 ? R.pick(['Choro coletivo na plateia.', 'Os seguidores gritaram seu nome.', 'Alguém desmaiou de emoção.']) : 'Metade da plateia dormiu.', '🙌'); }),
      act('💰', 'Pedir doações', '', () => { const v = M(Math.round(c.fol * c.loy * R.int(1, 4) / 10)); cash(v); c.loy = clamp(c.loy - 5); c.heat = clamp(c.heat + 6); karma(-2); return UI.alert('Dízimo', `Os seguidores doaram ${fmt(v)}.`, '💰'); }),
      act('🌕', 'Ritual na lua cheia', '', () => { c.loy = clamp(c.loy + 10); ch('craz', 5); c.heat = clamp(c.heat + 4); return UI.alert('Ritual', R.pick(['Todos dançaram em volta da fogueira de túnica branca.', 'Vocês cantaram para o céu até o amanhecer.', 'Um seguidor jurou ter visto um disco voador.']), '🌕'); }),
      act('🏯', 'Construir templo', fmt(M(200000 * (c.temple + 1))), async () => { if (!(await pay(M(200000 * (c.temple + 1))))) return; c.temple++; c.loy = clamp(c.loy + 10); log(`Construí um templo nível ${c.temple} para a seita.`); }),
      act('🚪', 'Expulsar dissidentes', '', () => { const n = Math.round(c.fol * .1); c.fol -= n; c.loy = clamp(c.loy + 12); return UI.alert('Expulsão', `${n} dissidentes foram expulsos.`, '🚪'); }),
      { ic: '💨', t: 'Dissolver a seita', cls: 'danger', fn: async () => { if (!(await UI.confirm('Dissolver', 'Acabar com a seita?'))) return; log(`Dissolvi a seita "${c.name}".`); p.sp.cult = null; UI.back(); } }
    ] };
  },
  tick() {
    const p = P(), c = p.sp.cult; if (!c) return;
    c.fol = Math.max(0, Math.round(c.fol * (1 + (c.loy - 50) / 300 + c.temple * .03)));
    cash(M(Math.round(c.fol * c.loy / 100 * 15)));
    c.heat = clamp(c.heat - 3 + (c.fol > 1000 ? 3 : 0));
    if (c.fol > 5000) fame(2);
    if (c.loy < 20 && R.ch(.3)) { const n = Math.round(c.fol * .4); c.fol -= n; log(`${n} seguidores abandonaram a seita e deram entrevistas contra mim.`, 'bad'); c.heat = clamp(c.heat + 15); }
    if (R.ch(c.heat / 250)) Events.queue(async () => { await UI.alert('Operação policial', 'A polícia invadiu a sede da seita!', '🚔'); p.sp.cult = null; return Crime.arrest('Estelionato religioso', [1, 6]); });
  }
};

// ---------- Zoológico ----------
const ZOO_ANIMALS = [
  { t: 'Flamingo', ic: '🦩', c: 3000, a: 3 }, { t: 'Lobo', ic: '🐺', c: 9000, a: 4 }, { t: 'Pinguim', ic: '🐧', c: 8000, a: 5 }, { t: 'Macaco', ic: '🐒', c: 10000, a: 5 },
  { t: 'Zebra', ic: '🦓', c: 15000, a: 5 }, { t: 'Canguru', ic: '🦘', c: 12000, a: 5 }, { t: 'Crocodilo', ic: '🐊', c: 20000, a: 6 }, { t: 'Coala', ic: '🐨', c: 25000, a: 7 },
  { t: 'Hipopótamo', ic: '🦛', c: 80000, a: 7 }, { t: 'Girafa', ic: '🦒', c: 45000, a: 8 }, { t: 'Leão', ic: '🦁', c: 60000, a: 9 }, { t: 'Tigre', ic: '🐅', c: 70000, a: 9 },
  { t: 'Gorila', ic: '🦍', c: 90000, a: 9 }, { t: 'Rinoceronte', ic: '🦏', c: 150000, a: 9 }, { t: 'Elefante', ic: '🐘', c: 120000, a: 10 }, { t: 'Panda', ic: '🐼', c: 300000, a: 12 }
];
const Zoo = {
  menu() {
    const p = P(), z = p.sp.zoo;
    if (!z) return { title: 'Zoológico', items: [{ ic: '🦁', t: 'Abrir um zoológico', sub: `Terreno e licenças: ${fmt(M(400000))}`, fn: async () => {
      if (p.age < 21) return UI.alert('Zoológico', 'Você precisa ter 21 anos.');
      const v = await UI.prompt('Nome do zoológico', [{ k: 'n', label: 'Nome', type: 'text', value: `Zoo ${p.last}` }]); if (!v) return;
      if (!(await pay(M(400000), 'o zoológico'))) return;
      p.sp.zoo = { name: v.n, animals: [], rep: 30, price: 1, yrs: 0, val: M(300000) }; log(`Abri o zoológico ${v.n}! 🦁`, 'good');
    } }] };
    const items = [
      { ic: '🛒', t: 'Comprar animal', fn: () => UI.open(() => ({ title: 'Fornecedores', items: R.sample(ZOO_ANIMALS, 6).map(a => ({ ic: a.ic, t: a.t, sub: `${fmt(M(a.c))} • atração ${a.a}`, fn: async () => {
        if (z.animals.length >= 30) return UI.alert('Zoológico', 'Não há mais recintos.');
        if (!(await pay(M(a.c)))) return;
        z.animals.push({ id: uid(), t: a.t, ic: a.ic, a: a.a, n: R.pick(PET_NAMES), hap: 70 }); z.val += M(a.c * .7); cnt('zooAnimais');
        log(`O zoológico ganhou ${ga('M', 'um', 'uma')} ${a.t.toLowerCase()}! ${a.ic}`); UI.back();
      } })) })) },
      { ic: '🥩', t: 'Cuidar de todos os animais', sub: fmt(M(1500) * Math.max(1, z.animals.length)), fn: async () => { if (!lim('zooCare', 2)) return UI.alert('Cuidados', 'Os tratadores já fizeram a ronda.'); if (!(await pay(M(1500) * Math.max(1, z.animals.length)))) return; z.animals.forEach(a => a.hap = clamp(a.hap + 20)); z.rep = clamp(z.rep + 2); return UI.alert('Cuidados', 'Os bichos estão felizes e bem alimentados.', '🥩'); } },
      { ic: '📣', t: 'Campanha de marketing', sub: fmt(M(30000)), fn: async () => { if (!lim('zooMkt')) return UI.alert('Marketing', 'Campanha já no ar.'); if (!(await pay(M(30000)))) return; z.rep = clamp(z.rep + R.int(4, 12)); return UI.alert('Marketing', 'Outdoors pela cidade inteira!', '📣'); } },
      { ic: '🎟️', t: 'Preço do ingresso', sub: ['Popular', 'Médio', 'Caro'][z.price], fn: async () => { const r = await UI.choose('Ingresso', 'Preço mais alto = menos visitantes.', ['Popular', 'Médio', 'Caro'].map((t, i) => ({ t, v: String(i) }))); if (r !== null) z.price = Number(r); } },
      { ic: '🤝', t: 'Vender o zoológico', cls: 'danger', fn: async () => { if (!(await UI.confirm('Vender', `Vender por ~${fmt(z.val)}?`))) return; cash(z.val); log(`Vendi o zoológico ${z.name} por ${fmt(z.val)}.`); p.sp.zoo = null; UI.back(); } }
    ];
    if (z.animals.length) { items.push({ sep: 'Animais' }); z.animals.forEach(a => items.push({ ic: a.ic, t: `${a.n} (${a.t})`, bar: a.hap, fn: async () => { const r = await UI.choose(`${a.n} ${a.ic}`, `Felicidade ${a.hap}%`, [{ t: 'Brincar / enriquecer recinto', v: 'b' }, { t: 'Vender para outro zoo', v: 'v' }]); if (r === 'b') { a.hap = clamp(a.hap + 15); } if (r === 'v') { cash(M(ZOO_ANIMALS.find(x => x.t === a.t).c * .6)); z.animals = z.animals.filter(x => x !== a); } } })); }
    return { title: z.name, head: `<div class="npchead"><div class="muted">${z.animals.length} animais • valor ${fmt(z.val, true)} • ${z.yrs} ano(s)</div><div class="mini"><span>Reputação</span><div class="mbar"><i style="width:${z.rep}%"></i></div></div></div>`, items };
  },
  tick() {
    const p = P(), z = p.sp.zoo; if (!z) return;
    z.yrs++;
    const attr = z.animals.reduce((s, a) => s + a.a * a.hap / 100, 0);
    const vis = Math.round(attr * (z.rep + 10) * R.int(30, 60) * [1.3, 1, .6][z.price]);
    const rev = vis * M([8, 15, 30][z.price]); const cost = M(4000) * z.animals.length + M(50000);
    cash(rev - cost); z.val = Math.round(z.val * 1.02 + (rev - cost) * .5);
    log(`O ${z.name} recebeu ${vis.toLocaleString('pt-BR')} visitantes (${rev - cost >= 0 ? 'lucro' : 'prejuízo'} de ${fmt(Math.abs(rev - cost))}).`, rev >= cost ? 'good' : 'bad');
    z.animals.forEach(a => a.hap = clamp(a.hap - R.int(5, 15)));
    for (const a of z.animals.slice()) if (a.hap < 10 && R.ch(.4)) { z.animals = z.animals.filter(x => x !== a); z.rep = clamp(z.rep - 10); log(`${a.n}, ${a.t.toLowerCase()} do zoológico, morreu por falta de cuidados.`, 'bad'); }
    if (z.animals.length && R.ch(.06)) { const a = R.pick(z.animals); z.rep = clamp(z.rep - 8); log(`${a.n} (${a.t.toLowerCase()}) fugiu do zoológico e virou notícia! ${a.ic}`, 'bad'); }
    if (z.animals.length >= 2 && R.ch(.12)) { const a = R.pick(z.animals); z.animals.push({ ...a, id: uid(), n: R.pick(PET_NAMES), hap: 80 }); z.rep = clamp(z.rep + 6); log(`Nasceu um filhote de ${a.t.toLowerCase()} no zoológico! ${a.ic}`, 'good'); }
    z.rep = clamp(z.rep + (attr > 40 ? 2 : -1));
  }
};

// ---------- Mercado negro ----------
const BlackMarket = {
  menu() {
    const p = P();
    const buy = (ic, t, sub, cost, f) => ({ ic, t, sub: `${sub} • ${fmt(M(cost))}`, fn: async () => { if (!lim('mn_' + t, 2)) return UI.alert(t, 'O fornecedor sumiu por um tempo.'); if (!(await pay(M(cost)))) return; if (R.ch(.08)) { await UI.alert('Flagrante!', 'Era uma operação policial disfarçada!', '🚔'); return Crime.arrest('Receptação', [0, 2]); } return f(); } });
    const items = [
      buy('🪪', 'Documento falso', 'Entra em bares antes da idade', 500, () => { p.fakeId = true; return UI.alert('Documento falso', 'Agora você tem uma identidade "alternativa".', '🪪'); }),
      buy('🏺', 'Antiguidade "autêntica"', 'Pode ser valiosa... ou falsa', 3000, () => { const real = R.ch(.45); Assets.addHeirloom(R.pick(HEIRLOOMS), 'mercado negro'); const a = p.assets[p.assets.length - 1]; a.val = real ? M(R.int(5000, 60000)) : M(R.int(50, 600)); a.cname = real ? 'Autêntica' : 'Falsificação'; return UI.alert('Antiguidade', real ? 'Um avaliador confirmou: é autêntica! 🤩' : 'Hmm... parece que é falsa.', '🏺'); }),
      buy('📱', 'Celular "caído do caminhão"', 'Barato, mas...', 150, () => { ch('hap', 3); karma(-2); return UI.alert('Celular', R.ch(.3) ? 'O celular veio bloqueado. Dinheiro perdido.' : 'Celular top por uma pechincha.', '📱'); }),
      buy('🎫', 'Ingresso de cambista', 'Show esgotado', 400, () => { if (R.ch(.35)) return UI.alert('Golpe', 'O ingresso era falso. Barrado(a) na porta!', '🎫'); ch('hap', 10); return UI.alert('Show!', 'Você assistiu da grade! 🤘', '🎫'); }),
      buy('🧹', 'Contratar hacker para limpar a ficha', '40% de chance', 50000, () => { if (p.record.length && R.ch(.4)) { const r = p.record.pop(); log('Minha ficha criminal ficou mais limpa... 🤫'); return UI.alert('Ficha limpa', `O registro de "${r.c}" sumiu do sistema.`, '🧹'); } return UI.alert('Golpe', 'O "hacker" pegou o dinheiro e sumiu.', '🙄'); })
    ];
    const sellable = p.assets.filter(a => a.k === 'reliquia' || a.k === 'joia');
    if (sellable.length) { items.push({ sep: 'Vender sem perguntas' }); sellable.forEach(a => items.push({ ic: a.ic, t: a.t, sub: `~${fmt(Math.round(a.val * 1.25))}`, fn: async () => { const v = Math.round(a.val * R.int(100, 140) / 100); p.assets = p.assets.filter(x => x !== a); cash(v); log(`Vendi ${a.t} no mercado negro por ${fmt(v)}.`); if (R.ch(.12)) { await UI.alert('Polícia', 'O comprador foi preso e entregou você!', '🚔'); return Crime.arrest('Receptação', [0, 2]); } return UI.alert('Vendido', `${fmt(v)} em dinheiro vivo.`, '💵'); } })); }
    return { title: 'Mercado negro', head: '<p class="muted">Nada aqui tem nota fiscal. Cuidado com a polícia.</p>', items };
  }
};

// ---------- Ao ar livre (novas atividades) ----------
const BIRDS = ['Bem-te-vi', 'Sabiá-laranjeira', 'Tucano', 'Arara-azul', 'Beija-flor', 'Coruja-buraqueira', 'Gavião-real', 'João-de-barro', 'Pica-pau', 'Garça-branca', 'Martim-pescador', 'Papagaio-verdadeiro', 'Seriema', 'Cardeal', 'Quero-quero', 'Harpia', 'Flamingo-chileno', 'Andorinha'];
const Outdoor = {
  items() {
    const p = P();
    return [
      { ic: '🐦', t: 'Observar pássaros', sub: `${(p.birds || []).length}/${BIRDS.length} espécies vistas`, fn: async () => {
        if (!lim('passaros', 3)) return UI.alert('Pássaros', 'Seus binóculos precisam de descanso.');
        p.birds = p.birds || []; ch('hap', 3);
        if (R.ch(.6)) { const b = R.pick(BIRDS); if (!p.birds.includes(b)) { p.birds.push(b); log(`Avistei pela primeira vez um(a) ${b.toLowerCase()}! 🐦`); if (p.birds.length === BIRDS.length) Meta.ach('passaros'); return UI.alert('Nova espécie!', `${b} anotado no seu caderno. (${p.birds.length}/${BIRDS.length})`, '🐦'); } return UI.alert('Pássaros', `Você viu mais um(a) ${b.toLowerCase()}.`, '🐦'); }
        return UI.alert('Pássaros', 'Só pombos hoje.', '🕊️');
      } },
      { ic: '🥾', t: 'Fazer uma trilha', fn: async () => {
        if (!lim('trilha', 2)) return UI.alert('Trilha', 'Suas pernas não aguentam.');
        const d = await UI.choose('Trilha', 'Qual dificuldade?', [{ t: 'Fácil', sub: 'Bosque da cidade', v: 1 }, { t: 'Moderada', sub: 'Cachoeira escondida', v: 2 }, { t: 'Difícil', sub: 'Pico da montanha', v: 3 }]); if (!d) return;
        if (p.ath < d * 20 && R.ch(.4)) { ch('hea', -d * 4); return UI.alert('Exausto(a)', 'Você não aguentou e precisou ser resgatado(a).', '🚁'); }
        if (d === 3 && R.ch(.02)) { die('uma queda durante uma trilha'); return; }
        ch('ath', d); ch('hea', d); ch('hap', 3 + d * 2); cnt('trilhas');
        return UI.alert('Trilha concluída', R.pick(['A vista lá de cima valeu cada passo.', 'Você tomou banho de cachoeira gelada!', 'Viu um macaco roubar o lanche de outro trilheiro.', 'Chegou no topo junto com o nascer do sol.']), '🥾');
      } },
      { ic: '🧺', t: 'Fazer um piquenique', fn: async () => {
        if (!lim('piquenique')) return UI.alert('Piquenique', 'Já fez um este ano.');
        const comp = [partner(), ...alive('amigo', 'filho')].filter(Boolean)[0];
        ch('hap', 5); if (comp) chR(comp, 8);
        return UI.alert('Piquenique', comp ? `Um piquenique delicioso com ${comp.first} no parque. 🥪` : 'Um piquenique tranquilo sozinho(a), lendo um livro.', '🧺');
      } },
      { ic: '🚐', t: 'Alugar um motorhome', sub: fmt(M(1500)), fn: async () => {
        if (p.age < 18) return UI.alert('Motorhome', 'Você precisa ter 18 anos.');
        if (!lim('motorhome')) return UI.alert('Motorhome', 'Já viajou de motorhome este ano.');
        if (!(await pay(M(1500)))) return;
        ch('hap', 10); p.trips++;
        const ev = R.pick(['O motor ferveu no meio da estrada e vocês acamparam ali mesmo.', 'Vocês dormiram ouvindo o mar.', 'Um caminhoneiro ensinou o melhor atalho do país.', 'A estrada de terra virou um atoleiro, mas foi divertido.']);
        return UI.alert('Pé na estrada', ev, '🚐');
      } },
      { ic: '🛶', t: 'Rafting / caiaque', fn: async () => { if (p.age < 12) return UI.alert('Rafting', 'Muito novo(a).'); if (!lim('rafting')) return UI.alert('Rafting', 'Já foi este ano.'); ch('hap', 7); if (R.ch(.1)) { ch('hea', -10); return UI.alert('Capotou!', 'O bote virou nas corredeiras! Você engoliu muita água.', '🌊'); } return UI.alert('Rafting', 'Corredeiras nível 4! Que adrenalina!', '🛶'); } }
    ];
  }
};

// ---------- Lutador 2.0: estilos, dificuldade, esteroides, alianças ----------
const MOVE_STYLE = { Jab: 'Boxe', Cruzado: 'Boxe', Gancho: 'Boxe', 'Superman punch': 'Boxe', 'Esquiva e contra': 'Boxe', 'Chute baixo': 'Muay Thai', 'Chute alto': 'Muay Thai', Joelhada: 'Muay Thai', Cotovelada: 'Muay Thai', 'Chute rodado': 'Muay Thai', 'Queda de quadril': 'Wrestling', 'Mata-leão': 'Jiu-jitsu', 'Chave de braço': 'Jiu-jitsu', Triângulo: 'Jiu-jitsu', Guilhotina: 'Jiu-jitsu' };
const STRONG = { Boxe: 'Wrestling', 'Muay Thai': 'Boxe', 'Jiu-jitsu': 'Muay Thai', Wrestling: 'Jiu-jitsu' };
const FIGHT_STYLES = Object.keys(STRONG);
FIGHT_MOVES.push({ n: 'Suplex', pw: 8, st: 5 }, { n: 'Double leg', pw: 5, st: 3 }, { n: 'Ground and pound', pw: 7, st: 4 }, { n: 'Kimura', pw: 8, st: 5 }, { n: 'Uppercut', pw: 6, st: 3 }, { n: 'Clinch tailandês', pw: 5, st: 3 });
Object.assign(MOVE_STYLE, { Suplex: 'Wrestling', 'Double leg': 'Wrestling', 'Ground and pound': 'Wrestling', Kimura: 'Jiu-jitsu', Uppercut: 'Boxe', 'Clinch tailandês': 'Muay Thai' });
const wily = () => { const p = P(); if (p.wily === undefined) p.wily = R.int(10, 80); return p.wily; };
const diffBar = v => { const n = clamp(Math.round(v / 20), 1, 5); return '▮'.repeat(n) + '▯'.repeat(5 - n); };

const _fMenu = Fighter.menu.bind(Fighter);
Fighter.menu = function () {
  const m = _fMenu(); const p = P(), f = p.sp.fighter; if (!f) return m;
  f.allies = f.allies || 0;
  const extra = [
    { ic: '💉', t: f.roids === G.s.year ? 'Esteroides (em uso)' : 'Usar esteroides', sub: 'Força +15 este ano • risco no antidoping', fn: async () => { if (f.roids === G.s.year) return; if (!(await UI.confirm('Esteroides', 'Usar esteroides? Seu corpo e sua carreira correm risco.'))) return; f.roids = G.s.year; ch('hea', -6); karma(-3); log('Comecei um ciclo de esteroides. 💉'); } },
    { ic: '🤝', t: 'Formar aliança com outro lutador', sub: `${f.allies}/3 aliados • treinos melhores`, fn: async () => { if (f.allies >= 3) return UI.alert('Alianças', 'Você já tem aliados demais.'); if (!lim('alianca')) return UI.alert('Alianças', 'Ninguém respondeu este ano.'); if (R.ch(.4 + f.cred / 200)) { const a = mkNPC({ g: p.g, age: p.age + R.int(-5, 5), role: 'amigo', rel: 70, job: 'Lutador(a)' }); f.allies++; f.power = clamp(f.power + 2); log(`Fechei uma aliança com o(a) lutador(a) ${fname(a)}.`); return UI.alert('Aliança', `${a.first} agora treina com você.`, '🤝'); } return UI.alert('Aliança', 'Os lutadores acham que você ainda não tem moral.'); } },
    { ic: '🥋', t: 'Estilo principal', sub: f.style || 'Nenhum (misto)', fn: async () => { const s = await UI.choose('Estilo', 'Cada estilo é forte contra outro: Muay Thai > Boxe > Wrestling > Jiu-jitsu > Muay Thai.', FIGHT_STYLES.map(t => ({ t, v: t }))); if (s) { f.style = s; log(`Passei a focar em ${s}.`); } } }
  ];
  m.items.splice(Math.max(0, m.items.length - 1), 0, ...extra);
  return m;
};
Fighter.fight = async function (kind) {
  const p = P(), f = p.sp.fighter;
  if (!lim('luta', kind === 'rua' ? 3 : 2)) return UI.alert('Luta', 'Você precisa se recuperar das lutas.');
  const mk = b => ({ n: `${randFirst(C().lang, p.g)} "${R.pick(['Trovão', 'Martelo', 'Cobra', 'Furacão', 'Muralha', 'Lobo', 'Tanque', 'Pitbull', 'Sombra', 'Caveira'])}" ${randLast(C().lang)}`, style: R.pick(FIGHT_STYLES), hp: 100, pw: clamp(Math.round(30 + (50 - f.rank) / 1.2 + R.int(-8, 12) + b), 10, 100) });
  let opp;
  if (kind === 'liga') { const opts = [mk(-12), mk(0), mk(12)]; opp = await UI.choose('Liga', 'Escolha seu próximo adversário:', opts.map(o => ({ t: o.n, sub: `${o.style} • dificuldade ${diffBar(o.pw)}`, v: o }))); if (!opp) return; }
  else opp = mk(kind === 'titulo' ? 15 : 0);
  if (kind !== 'rua' && f.roids === G.s.year && R.ch(.5)) {
    if (R.ch(1 - wily() / 130)) { f.rank = Math.min(99, f.rank + 15); f.belt = false; const fine = M(20000); cash(-fine); fame(-8); log('Fui pego(a) no antidoping e suspenso(a) da liga! 💉', 'bad'); return UI.alert('Antidoping', `Esteroides detectados! Suspensão, perda de ranking e multa de ${fmt(fine)}.`, '🚫'); }
    p.wily = clamp(wily() + 3); log('Passei no antidoping... por pouco. 😅');
  }
  const res = await Mini.fight(f, opp);
  if (res === null) return;
  if (res) {
    f.w++; cnt('vitoriasLuta'); f.cred = clamp(f.cred + (kind === 'rua' ? 8 : 3));
    if (kind === 'rua') { const v = M(R.int(100, 2000)); cash(v); if (R.ch(.15)) { await UI.alert('Polícia!', 'A polícia acabou com a briga.'); return Crime.arrest('Briga de rua', [0, 1]); } return UI.alert('Vitória!', `Você venceu ${opp.n} e ganhou ${fmt(v)}.`, '🥊'); }
    if (kind === 'titulo') { f.belt = true; f.rank = 1; cnt('cinturao'); cnt('titulos'); Meta.ach('lutador'); fame(15); const v = M(R.int(500, 3000) * 1000); cash(v); log(`Conquistei o CINTURÃO MUNDIAL! 🏆 (${fmt(v)})`, 'good'); return UI.alert('CAMPEÃO MUNDIAL!', `Você é o novo dono do cinturão! Bolsa: ${fmt(v)}`, '🏆'); }
    f.rank = Math.max(1, f.rank - R.int(3, 9) - Math.round(opp.pw / 30)); const v = M(R.int(5, 80) * 1000 * (1 + (50 - f.rank) / 20)); cash(v); fame(3);
    log(`Venci ${opp.n} na liga. Ranking #${f.rank}.`, 'good'); return UI.alert('Vitória!', `Ranking #${f.rank}. Bolsa: ${fmt(v)}`, '🥊');
  }
  f.l++; ch('hea', -R.int(5, 20));
  if (kind === 'titulo' && f.belt) f.belt = false;
  if (kind !== 'rua') f.rank = Math.min(99, f.rank + R.int(2, 6));
  log(`Perdi a luta para ${opp.n}.`, 'bad');
  if (p.hea <= 0) die('ferimentos de uma luta');
  return UI.alert('Derrota', `${opp.n} venceu desta vez. (Sua moral nas ruas continua intacta.)`, '🤕');
};
Mini.fight = async function (f, opp) {
  return UI.custom('Luta!', (el, done) => {
    const power = f.power + (f.roids === G.s.year ? 15 : 0) + (f.allies || 0);
    let hp = 100, ohp = 100, st = 50 + f.stamina, round = 1, turn = 0, over = null, msg = `${opp.n} luta ${opp.style}. Use estilos fortes contra ele!`;
    const known = FIGHT_MOVES.filter(m => f.moves.includes(m.n));
    let offer = R.sample(known, Math.min(3, known.length));
    const draw = () => {
      el.innerHTML = `<div class="mg"><div class="fighters"><div><b>Você</b><div class="mbar hp"><i style="width:${Math.max(0, hp)}%"></i></div><small>Fôlego ${Math.max(0, st)}</small></div><div><b>${esc(opp.n)}</b><div class="mbar hp"><i style="width:${Math.max(0, ohp)}%"></i></div><small>${esc(opp.style)}</small></div></div>
        <p class="muted">Round ${Math.min(round, 3)}/3</p><div class="mgmsg">${msg}</div>
        ${over === null ? `<div class="mgbtns col">${offer.map((m, i) => { const s = MOVE_STYLE[m.n] || 'Misto'; const strong = STRONG[s] === opp.style; return `<button class="btn" data-i="${i}">${m.n} <small>${s}${strong ? ' • 💥 forte contra ' + opp.style : ''} • poder ${m.pw}, fôlego ${m.st}</small></button>`; }).join('')}<button class="btn alt" data-i="def">🛡️ Defender e recuperar fôlego</button></div>` : `<div class="mgbtns"><button class="btn" data-i="ok">Continuar</button></div>`}</div>`;
    };
    el.onclick = e => {
      const t = e.target.closest('[data-i]'); if (!t) return; const i = t.dataset.i;
      if (i === 'ok') return done(over);
      if (over !== null) return;
      let def = false, ms = 'Misto'; msg = '';
      if (i === 'def') { def = true; st += 15; msg = 'Você se defendeu e recuperou o fôlego. '; }
      else {
        const m = offer[Number(i)]; ms = MOVE_STYLE[m.n] || 'Misto';
        const tired = st < m.st * 5 ? .25 : 0; st -= m.st * 5;
        const hit = R.ch(clamp(.62 + (power - opp.pw) / 150 - m.pw / 45 - tired + (f.style === ms ? .06 : 0), .1, .92));
        if (hit) { const strong = STRONG[ms] === opp.style; const d = Math.round((m.pw * 3.2 + power / 8 + R.int(0, 6)) * (strong ? 1.4 : 1)); ohp -= d; msg = `${strong ? '💥 Super efetivo! ' : ''}Seu ${m.n} acertou! (-${d}) `; } else msg = `Seu ${m.n} errou. `;
      }
      if (ohp <= 0) { over = true; msg += 'NOCAUTE! 🥊'; return draw(); }
      const counter = STRONG[opp.style] === ms ? 1.3 : 1;
      const od = Math.round((opp.pw / 4 + R.int(0, 12)) * (def ? .35 : 1) * counter);
      if (R.ch(.7)) { hp -= od; msg += `${opp.n.split(' ')[0]} revidou (-${od})${counter > 1 ? ' — o estilo dele anula o seu!' : '.'}`; } else msg += `${opp.n.split(' ')[0]} errou o golpe.`;
      if (hp <= 0) { over = false; msg += ' Você foi nocauteado(a)! 😵'; return draw(); }
      turn++; if (turn % 3 === 0) { round++; st += 20; }
      if (round > 3) { over = hp >= ohp; msg += over ? ' Vitória por pontos! 🏅' : ' Derrota por pontos.'; }
      offer = R.sample(known, Math.min(3, known.length));
      draw();
    };
    draw();
  });
};

// ---------- Ganchos nos menus existentes ----------
const _specMenu = Special.menu.bind(Special);
Special.menu = function () {
  const m = _specMenu(); const p = P(); const sp = p.sp;
  const rows = [
    { ic: '🏎️', t: 'Piloto de corrida', sub: sp.race ? `✅ ${RACE_SERIES[sp.race.series].n} • ${sp.race.wins} vitórias` : 'Do kart à Fórmula Elite', fn: () => UI.open(() => Racing.menu()) },
    { ic: '🦁', t: 'Dono(a) de zoológico', sub: sp.zoo ? `✅ ${sp.zoo.name} • ${sp.zoo.animals.length} animais` : 'Compre animais e atraia visitantes', fn: () => UI.open(() => Zoo.menu()) },
    { ic: '🕯️', t: 'Líder de seita', sub: sp.cult ? `✅ ${sp.cult.name} • ${sp.cult.fol} seguidores` : 'Fé, doações e muita polêmica', fn: () => UI.open(() => Cult.menu()) }
  ];
  m.items.splice(m.items.length - 2, 0, ...rows);
  return m;
};
const _specTick = Special.tick.bind(Special);
Special.tick = async function () { await _specTick(); for (const f of [Racing, Cult, Zoo]) { try { await f.tick(); } catch (e) { console.error(e); } } };
const _assetsTick = Assets.tick.bind(Assets);
Assets.tick = function () { _assetsTick(); try { Finance.tick(); } catch (e) { console.error(e); } };
const _finance = Assets.finance.bind(Assets);
Assets.finance = function () {
  const m = _finance(); const p = P();
  m.items.unshift(
    { ic: '📈', t: 'Investimentos', sub: `${(p.inv || []).length} aplicação(ões)`, fn: () => UI.open(() => Finance.invMenu()) },
    { ic: '🏦', t: 'Empréstimo bancário', sub: p.bankLoan?.bal ? `Deve ${fmt(p.bankLoan.bal)}` : 'Peça crédito ao banco', fn: () => Finance.loan() },
    { ic: '🐷', t: 'Previdência privada', sub: `${fmt(p.prev || 0)} • ${p.prevPct || 0}% do salário`, fn: () => Finance.prevMenu() }
  );
  return m;
};
const _assetMenu = Assets.assetMenu.bind(Assets);
Assets.assetMenu = function (a) {
  const m = _assetMenu(a);
  const it = m.items.find(i => i.t === 'Alugar para inquilinos' || i.t === 'Parar de alugar');
  if (it) { it.t = a.rented ? `Inquilino: ${a.tenant?.name || '—'}` : 'Alugar para inquilinos'; it.sub = a.rented ? `${fmt(a.rent)}/ano • satisfação ${a.tenant?.sat ?? 50}%` : 'Escolha entre candidatos'; it.fn = () => Landlord.rent(a); }
  return m;
};
const _outdoors = Activities.outdoors.bind(Activities);
Activities.outdoors = function () { const m = _outdoors(); m.items.push(...Outdoor.items()); return m; };
const _actMenu = Activities.menu.bind(Activities);
Activities.menu = function () {
  const m = _actMenu(); const p = P();
  if (p.prison) return m;
  const i = m.items.findIndex(x => x.t === 'Crime');
  m.items.splice(i + 1, 0, p.age >= 16 ? { ic: '🕶️', t: 'Mercado negro', sub: 'Documentos falsos, antiguidades, cambistas', fn: () => UI.open(() => BlackMarket.menu()) } : { ic: '🕶️', t: 'Mercado negro', sub: '🔒 A partir de 16 anos', dis: true });
  return m;
};
const _lawsuits = Activities.lawsuits.bind(Activities);
Activities.lawsuits = function () {
  const m = _lawsuits();
  const threats = alive('ex', 'inimigo', 'fa', 'rival', 'amante');
  if (threats.length) {
    m.items.push({ sep: 'Medidas protetivas' });
    threats.forEach(n => m.items.push({ ic: '🛡️', t: `Pedir medida protetiva contra ${fname(n)}`, sub: roleName(n), fn: async () => {
      if (!lim('protetiva_' + n.id)) return UI.alert('Medida protetiva', 'O pedido já está com o juiz.');
      if (R.ch(.35 + (n.craz || 50) / 200 + (n.role === 'fa' ? .2 : 0))) { n.role = 'restrito'; log(`Consegui uma medida protetiva contra ${fname(n)}. 🛡️`); return UI.alert('Concedida', `${n.first} está proibido(a) de se aproximar de você.`, '🛡️'); }
      return UI.alert('Negada', 'O juiz não viu motivos suficientes.', '⚖️');
    } }));
  }
  return m;
};
// conquistas extras
ACHIEVEMENTS.push(['piloto', 'Bandeira quadriculada', 'Vença uma corrida'], ['zoo', 'Arca de Noé', 'Tenha 10 animais no zoológico'], ['seita', 'Messias', 'Tenha 1.000 seguidores na seita'], ['investidor', 'Tubarão do mercado', 'Tenha 1 milhão investido'], ['passaros', 'Ornitólogo', 'Veja todas as espécies de pássaros'], ['senhorio', 'Senhorio', 'Tenha 3 imóveis alugados ao mesmo tempo']);
const _metaCheck = Meta.check.bind(Meta);
Meta.check = function () {
  _metaCheck(); const p = G.s?.p; if (!p) return;
  if (p.sp.race?.wins) this.ach('piloto');
  if (p.sp.zoo?.animals.length >= 10) this.ach('zoo');
  if (p.sp.cult?.fol >= 1000) this.ach('seita');
  if ((p.inv || []).reduce((a, i) => a + i.amt, 0) >= 1e6) this.ach('investidor');
  if (p.assets.filter(a => a.rented).length >= 3) this.ach('senhorio');
};
