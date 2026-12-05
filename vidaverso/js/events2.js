'use strict';
// ===== Eventos extras, mensagens ambientes e eventos da prisão =====
const pick = a => R.pick(a);
const anyFam = () => R.pick(alive('mae', 'pai', 'irmao', 'avo', 'conjuge', 'filho').concat([null]));

// ---------- feriados e datas ----------
E('carnaval', [5, 85], 2, () => true, () => ask('É Carnaval! Como você vai curtir?', [
  ['Bloco de rua fantasiado(a)', () => { ch('hap', 7); return pick([`Saí de ${pick(['pirata', 'super-herói', 'abacaxi', 'astronauta', 'sereia', 'presidiário'])} e pulei atrás do trio até o sol nascer.`, 'Perdi a voz cantando marchinha.', 'Fui parar num bloco que eu nem sabia que existia.']); }],
  ['Viajar para a praia', () => { cash(-M(400)); ch('hap', 6); return 'Fugi da folia e fui para a praia.'; }],
  ['Ficar em casa maratonando séries', () => { ch('hap', 2); return pick(['Assisti 3 temporadas seguidas.', 'Dormi o feriado inteiro. Perfeito.']); }]], 'Carnaval', '🎭'));
E('pascoa', [3, 12], 2, () => true, () => ask('Domingo de Páscoa! Seus pais esconderam ovos de chocolate pela casa.', [
  ['Procurar tudo', () => { ch('hap', 5); return pick(['Achei 7 ovos! 🍫', 'Achei um ovo atrás da geladeira que era do ano passado. 🤢', 'Meu irmão achou todos antes de mim.']); }],
  ['Comer tudo de uma vez', () => { ch('hea', -2); ch('hap', 4); return 'Comi tanto chocolate que passei mal.'; }]], 'Páscoa', '🐰'));
E('junina', [4, 80], 2, () => true, () => ask('Chegou a festa junina da cidade!', [
  ['Dançar quadrilha', () => { ch('hap', 5); return pick(['Dancei a quadrilha e fui o(a) noivo(a) do casamento caipira!', 'Tropecei na hora do "olha a cobra!".', 'Ganhei a pescaria e levei um peixinho de plástico.']); }],
  ['Comer até não aguentar', () => { ch('hap', 4); ch('hea', -1); return pick(['Pamonha, canjica, quentão... quase explodi.', 'Comi 5 espigas de milho.']); }],
  ['Ficar no correio elegante', () => { if (R.ch(.4)) return 'Recebi um correio elegante anônimo! 💌'; return 'Ninguém me mandou correio elegante. 😢'; }]], 'Arraiá', '🌽'));
E('anoNovo', [5, 99], 2, () => true, () => ask('É véspera de Ano Novo! Qual sua promessa?', [
  ['Entrar na academia', () => { ch('ath', 2); return pick(['Fui duas vezes e desisti.', 'Cumpri! Estou mais em forma.']); }],
  ['Economizar dinheiro', () => { const v = M(R.int(50, 1000)); cash(v); return `Consegui guardar ${fmt(v)}.`; }],
  ['Ler 12 livros', () => { ch('smr', 2); return 'Li 4. Já é alguma coisa.'; }],
  ['Pular 7 ondas', () => { ch('hap', 4); return pick(['Pulei as 7 ondas e uma oitava me derrubou.', 'Vesti branco, pulei as ondas e fiz pedidos.']); }]], 'Réveillon', '🎆'));
E('halloween', [5, 30], 1.5, () => true, () => ask('Te chamaram para uma festa à fantasia de Dia das Bruxas.', [
  ['Ir de vampiro(a)', () => { ch('hap', 5); return P().vamp ? 'Fui "fantasiado(a)" de vampiro(a). Ninguém desconfiou de nada. 😏' : 'Minha fantasia de vampiro(a) fez sucesso.'; }],
  ['Ir de fantasma de lençol', () => { ch('hap', 3); return 'Tropecei no lençol a noite toda.'; }],
  ['Fazer doces ou travessuras', () => { ch('hap', 4); return pick(['Enchi um saco de balas!', 'Um vizinho me deu escova de dentes. Que decepção.']); }]], 'Dia das Bruxas', '🎃'));
E('namorados', [14, 80], 2, () => !!partner(), () => { const pt = partner(); return ask(`Dia dos Namorados! O que fazer com ${pt.first}?`, [
  ['Jantar romântico', () => { cash(-M(150)); chR(pt, 10); return pick([`Jantar à luz de velas com ${pt.first}. 🕯️`, `O restaurante esqueceu nossa reserva, mas foi divertido mesmo assim.`]); }],
  ['Presente surpresa', () => { cash(-M(100)); chR(pt, R.int(3, 12)); return pick([`${pt.first} amou o presente!`, `${pt.first} já tinha um igual... 😅`]); }],
  ['Esquecer a data', () => { chR(pt, -15); return `Esqueci o Dia dos Namorados. ${pt.first} não falou comigo por três dias.`; }]], 'Dia dos Namorados', '💝'); });
E('diaDasMaes', [4, 70], 1.5, () => alive('mae').length > 0, () => { const m = alive('mae')[0]; return ask(`É Dia das Mães. O que fazer por ${m.first}?`, [
  ['Café da manhã na cama', () => { chR(m, 10); return pick(['Queimei as torradas, mas ela adorou.', 'Ela chorou de emoção.']); }],
  ['Comprar flores', () => { cash(-M(40)); chR(m, 6); return 'Dei um buquê de flores para minha mãe. 💐'; }],
  ['Só mandar mensagem', () => { chR(m, -3); return 'Mandei um "feliz dia" por mensagem.'; }]], 'Dia das Mães', '💐'); });
E('copa', [6, 95], 1.5, () => true, () => ask('É ano de Copa do Mundo! A seleção chegou na final.', [
  ['Assistir com a família', () => { ch('hap', 6); return R.ch(.5) ? 'GANHAMOS A COPA! A rua virou um carnaval! 🏆' : 'Perdemos nos pênaltis. O país inteiro chorou. 😭'; }],
  ['Apostar no resultado', () => { const v = M(R.int(20, 500)); if (R.ch(.45)) { cash(v); return `Acertei o placar e ganhei ${fmt(v)}!`; } cash(-v); return `Errei o palpite e perdi ${fmt(v)}.`; }],
  ['Ignorar futebol', () => 'Aproveitei as ruas vazias para ir ao mercado.']], 'Copa do Mundo', '⚽'));
// ---------- escola ----------
E('excursao', [7, 17], 2, () => !!P().edu.stage, () => ask(`A escola vai fazer uma excursão para ${pick(['o museu', 'o zoológico', 'um planetário', 'uma fábrica de chocolate', 'um sítio histórico'])}.`, [
  ['Ir e prestar atenção', () => { ch('smr', 2); return pick(['Aprendi muita coisa nova!', 'Fui o(a) único(a) a fazer perguntas ao guia.']); }],
  ['Ir e bagunçar', () => { P().edu.pop = clamp(P().edu.pop + 5); return R.ch(.3) ? 'Me perdi do grupo e a escola ligou para meus pais.' : 'Fiz a turma inteira rir no ônibus.'; }],
  ['Não ir', () => '']], 'Excursão', '🚌'));
E('gincana', [8, 17], 1.5, () => !!P().edu.stage, () => ask('Gincana na escola! Sua equipe precisa de alguém para a prova final.', [
  ['Prova de conhecimento', () => R.ch(P().smr / 110) ? (P().edu.pop = clamp(P().edu.pop + 8), 'Acertei tudo e minha equipe venceu! 🏆') : 'Travei na pergunta final.'],
  ['Corrida de saco', () => R.ch(P().ath / 110) ? (P().edu.pop = clamp(P().edu.pop + 8), 'Cheguei em primeiro pulando!') : 'Caí de cara no chão.'],
  ['Torcer da arquibancada', () => 'Gritei tanto que fiquei rouco(a).']], 'Gincana', '🏅'));
E('intercambio', [15, 22], 1, () => !!P().edu.stage, () => ask('Surgiu uma chance de fazer intercâmbio por um semestre no exterior.', [
  ['Ir para o Canadá', () => { cash(-M(3000)); ch('smr', 4); ch('hap', 8); return 'Fiz intercâmbio no Canadá e voltei falando inglês fluente.'; }],
  ['Ir para o Japão', () => { cash(-M(4000)); ch('smr', 4); ch('hap', 8); return 'Morei com uma família japonesa por seis meses. Arigatô!'; }],
  ['Ficar', () => '']], 'Intercâmbio', '✈️'), true);
E('apelido', [7, 15], 2, () => !!P().edu.stage, () => { const ap = pick(['Girafa', 'Batata', 'Cabeção', 'Pernalonga', 'Óculos', 'Picolé', 'Formiguinha', 'Tampinha', 'Cenoura']); return ask(`A turma começou a te chamar de "${ap}".`, [
  ['Rir junto', () => { P().edu.pop = clamp(P().edu.pop + 4); return `Assumi o apelido "${ap}" e virou marca registrada.`; }],
  ['Ficar bravo(a)', () => { ch('hap', -3); return 'Fiquei bravo(a) e o apelido pegou mais ainda.'; }],
  ['Inventar um apelido para eles', () => { P().edu.pop = clamp(P().edu.pop + 2); return 'Revidei com apelidos melhores ainda.'; }]], 'Apelido', '😜'); });
E('recuperacao', [10, 17], 2, () => !!P().edu.stage && P().edu.perf < 45, () => ask('Você ficou de recuperação em matemática.', [
  ['Estudar nas férias', () => { P().edu.perf = clamp(P().edu.perf + 12); ch('hap', -3); return 'Estudei nas férias e passei raspando.'; }],
  ['Contratar professor particular', () => { cash(-M(200)); P().edu.perf = clamp(P().edu.perf + 15); return 'O professor particular salvou meu ano.'; }],
  ['Ignorar', () => { P().edu.perf = clamp(P().edu.perf - 8); return 'Ignorei a recuperação. Nota vermelha no boletim.'; }]], 'Recuperação', '📉'));
E('olimpiada', [10, 17], 1, () => P().smr >= 75 && !!P().edu.stage, () => ask('Você foi selecionado(a) para a olimpíada nacional de matemática!', [
  ['Participar', () => { if (R.ch(P().smr / 140)) { P().edu.perf = clamp(P().edu.perf + 10); return pick(['Ganhei medalha de ouro! 🥇', 'Fiquei com a medalha de bronze! 🥉']); } return 'Fui bem, mas não medalhei.'; }],
  ['Recusar', () => '']], 'Olimpíada', '🧮'));
E('trote', [18, 19], 3, () => P().edu.stage === 'uni', () => ask('Os veteranos estão dando trote nos calouros.', [
  ['Participar numa boa', () => { ch('hap', 3); return pick(['Pintaram minha cara de verde e pedi dinheiro no sinal.', 'Me fizeram cantar o hino da faculdade em cima da mesa.']); }],
  ['Fugir', () => 'Pulei o muro e escapei do trote.'],
  ['Denunciar à reitoria', () => { karma(2); return 'Denunciei o trote abusivo.'; }]], 'Calouro', '🎨'), true);
E('republica', [18, 24], 2, () => P().edu.stage === 'uni', () => ask('Seus amigos da faculdade estão montando uma república.', [
  ['Morar com eles', () => { ch('hap', 6); const f = mkNPC({ age: P().age, role: 'amigo', rel: 65 }); return pick([`Fui morar na república com ${f.first}. A louça nunca está lavada.`, `Moro com ${f.first} agora. Festa todo fim de semana.`]); }],
  ['Ficar na casa dos pais', () => 'Continuei na casa dos meus pais. Comida pronta não tem preço.']], 'República', '🏚️'), true);
E('tcc', [21, 30], 2, () => P().edu.stage === 'uni' && P().edu.year >= 3, () => ask('É hora de entregar o TCC!', [
  ['Virar noites escrevendo', () => { P().edu.perf = clamp(P().edu.perf + 10); ch('hea', -3); return 'Entreguei o TCC às 23h59. Aprovado!'; }],
  ['Pedir prorrogação', () => R.ch(.5) ? 'O orientador me deu mais um mês.' : (P().edu.perf = clamp(P().edu.perf - 8), 'O orientador negou. Entreguei incompleto.')],
  ['Pagar alguém para escrever', () => { cash(-M(800)); karma(-5); return R.ch(.2) ? (P().edu.perf = 0, 'Fui pego(a) plagiando! Reprovado(a).') : 'Ninguém percebeu. 🤫'; }]], 'TCC', '📑'), true);
// ---------- saúde ----------
E('quebrouBraco', [5, 16], 1.5, () => true, () => ask(`Você caiu ${pick(['da bicicleta', 'do skate', 'da árvore', 'do trepa-trepa', 'da escada'])} e quebrou o braço!`, [
  ['Deixar todo mundo assinar o gesso', () => { ch('hap', 2); return 'Meu gesso virou um mural de assinaturas.'; }],
  ['Chorar muito', () => 'Chorei até o médico me dar um pirulito.']], 'Ai!', '🦴'));
E('aparelho', [10, 16], 1.5, () => true, () => ask('O dentista disse que você precisa usar aparelho nos dentes.', [
  ['Colocar aparelho colorido', () => { cash(-M(800)); ch('loo', 3); return 'Coloquei aparelho com borrachinhas coloridas.'; }],
  ['Recusar', () => { ch('loo', -1); return 'Recusei o aparelho. Meus dentes continuaram tortinhos.'; }]], 'Dentista', '🦷'), true);
E('oculos', [6, 70], 1.5, () => true, () => ask('Você está enxergando tudo embaçado.', [
  ['Usar óculos', () => { cash(-M(150)); ch('smr', 1); return pick(['Agora uso óculos de armação redonda.', 'Descobri que as árvores têm folhas individuais!']); }],
  ['Usar lentes de contato', () => { cash(-M(300)); ch('loo', 1); return 'Comecei a usar lentes de contato.'; }],
  ['Fazer cirurgia a laser', () => { if (P().age < 18) return 'Sou muito novo(a) para cirurgia. Fiquei com óculos.'; cash(-M(2500)); return 'Fiz cirurgia a laser e nunca mais precisei de óculos.'; }]], 'Visão', '👓'), true);
E('siso', [17, 30], 1.5, () => true, () => ask('Seu dente do siso nasceu torto e está doendo.', [
  ['Arrancar', () => { cash(-M(300)); return pick(['Arranquei e fiquei com a cara de hamster por uma semana. 🐹', 'Tirei os quatro de uma vez. Sorvete por dias.']); }],
  ['Aguentar a dor', () => { ch('hap', -5); return 'Aguentei a dor por meses.'; }]], 'Dente do siso', '🦷'), true);
E('alergia', [3, 70], 1.5, () => true, () => { const a = pick(['amendoim', 'camarão', 'gato', 'pólen', 'lactose', 'picada de abelha', 'poeira']); return ask(`Você descobriu que tem alergia a ${a}.`, [
  ['Tomar antialérgico', () => { cash(-M(20)); return `Agora ando sempre com antialérgico por causa de ${a}.`; }],
  ['Ignorar', () => { ch('hea', -5); return `Ignorei a alergia a ${a} e passei mal de novo.`; }]], 'Alergia', '🤧'); }, true);
E('insoniaEv', [20, 80], 1.5, () => true, () => ask('Você não consegue dormir há semanas.', [
  ['Tomar chá de camomila', () => { ch('hap', 2); return pick(['O chá ajudou um pouco.', 'Dormi feito um bebê.']); }],
  ['Largar o celular antes de dormir', () => { ch('hea', 3); return 'Desliguei o celular às 22h e meu sono melhorou.'; }],
  ['Virar a noite vendo vídeos', () => { ch('hea', -3); return 'Vi 400 vídeos de gatinhos às 3 da manhã.'; }]], 'Insônia', '🌙'));
E('maratona', [18, 65], 1, () => P().ath >= 50, () => ask('Vai ter uma maratona na cidade.', [
  ['Correr os 42 km', () => R.ch(P().ath / 120) ? (ch('ath', 3), ch('hap', 10), pick(['Completei a maratona em 4 horas!', 'Cruzei a linha de chegada chorando de emoção.'])) : (ch('hea', -6), 'Desisti no km 30 com câimbra.')],
  ['Fazer a meia maratona', () => { ch('ath', 2); ch('hap', 6); return 'Completei os 21 km!'; }],
  ['Só assistir', () => '']], 'Maratona', '🏃'));
E('checkupAuto', [40, 90], 1.5, () => true, () => ask('Seu médico recomendou exames de rotina.', [
  ['Fazer os exames', () => { if (R.ch(.25)) { Health.randomIll(); return 'Os exames encontraram um problema. Melhor descobrir cedo.'; } ch('hea', 2); return 'Exames perfeitos. Saúde de ferro!'; }],
  ['Deixar para depois', () => 'Deixei os exames para o ano que vem.']], 'Exames', '🩺'));
// ---------- família ----------
E('irmaoBriga', [5, 25], 2, () => alive('irmao').length > 0, () => { const s = R.pick(alive('irmao')); return ask(`${s.first} pegou suas coisas sem pedir.`, [
  ['Brigar', () => { chR(s, -8); return pick([`Briguei com ${s.first} e nossa mãe pôs os dois de castigo.`, `${s.first} e eu rolamos no chão da sala.`]); }],
  ['Contar para os pais', () => { chR(s, -4); return `Dedurei ${s.first}.`; }],
  ['Deixar pra lá', () => { chR(s, 4); return `Deixei ${s.first} usar. Somos irmãos, afinal.`; }]], 'Irmãos', '😤'); });
E('irmaoPedeDinheiro', [20, 80], 1.5, () => alive('irmao').some(s => s.age >= 18), () => { const s = R.pick(alive('irmao').filter(s => s.age >= 18)); const v = M(R.int(300, 5000)); return ask(`${s.first} está com dívidas e pede ${fmt(v)}.`, [
  ['Ajudar', () => { if (!canPay(v)) return 'Eu não tinha esse dinheiro.'; cash(-v); chR(s, 15); return `Ajudei ${s.first}. Família é família.`; }],
  ['Negar', () => { chR(s, -10); return `${s.first} ficou magoado(a).`; }]], 'Irmão em apuros', '💸'); });
E('sogros', [20, 80], 1.5, () => !!spouse(), () => { const s = spouse(); return ask(`Os pais de ${s.first} vêm passar o fim de semana na sua casa.`, [
  ['Receber com um banquete', () => { cash(-M(200)); chR(s, 8); return pick(['Meus sogros elogiaram minha comida!', 'Minha sogra pediu a receita.']); }],
  ['Inventar uma viagem', () => { chR(s, -10); return `${s.first} descobriu que a viagem era mentira.`; }],
  ['Receber normalmente', () => pick(['Minha sogra reorganizou minha cozinha inteira.', 'Meu sogro dormiu no sofá vendo futebol o fim de semana todo.'])]], 'Sogros', '👵'); });
E('bodas', [25, 99], 2, () => { const s = spouse(); return s && (G.s.year - (s.married || G.s.year)) % 10 === 0 && G.s.year !== s.married; }, () => { const s = spouse(); const y = G.s.year - s.married; return ask(`${y} anos de casados com ${s.first}!`, [
  ['Renovar os votos', () => { cash(-M(3000)); chR(s, 15); return `Renovamos os votos depois de ${y} anos. 💍`; }],
  ['Viagem romântica', () => { cash(-M(2000)); chR(s, 12); return 'Fizemos uma segunda lua de mel.'; }],
  ['Jantar em casa', () => { chR(s, 5); return 'Comemoramos com um jantar caseiro.'; }]], 'Aniversário de casamento', '💞'); });
E('filhoRebelde', [30, 70], 2, () => alive('filho').some(k => k.age >= 13 && k.age <= 17), () => { const k = R.pick(alive('filho').filter(k => k.age >= 13 && k.age <= 17)); return ask(`${k.first} chegou em casa às 4 da manhã cheirando a cigarro.`, [
  ['Colocar de castigo', () => { chR(k, -8); return `${k.first} ficou de castigo e bateu a porta do quarto.`; }],
  ['Conversar com calma', () => { chR(k, 6); return `Conversei com ${k.first}. Acho que ${ga(k.g, 'ele', 'ela')} entendeu.`; }],
  ['Fingir que não viu', () => { chR(k, 2); return 'Fingi que não vi nada.'; }]], 'Adolescência', '🚬'); });
E('filhoNotaRuim', [28, 70], 2, () => alive('filho').some(k => k.age >= 7 && k.age <= 17), () => { const k = R.pick(alive('filho').filter(k => k.age >= 7 && k.age <= 17)); return ask(`${k.first} trouxe um boletim cheio de notas vermelhas.`, [
  ['Ajudar a estudar', () => { k.smr = clamp(k.smr + 4); chR(k, 5); return `Estudei junto com ${k.first} todas as noites.`; }],
  ['Cortar o videogame', () => { chR(k, -6); k.smr = clamp(k.smr + 2); return 'Confisquei o videogame até as notas melhorarem.'; }],
  ['Contratar professor', () => { cash(-M(300)); k.smr = clamp(k.smr + 5); return `Contratei um professor particular para ${k.first}.`; }]], 'Boletim', '📉'); });
E('filhoPedeCarro', [35, 70], 1.5, () => alive('filho').some(k => k.age >= 17 && k.age <= 21), () => { const k = R.pick(alive('filho').filter(k => k.age >= 17 && k.age <= 21)); return ask(`${k.first} tirou a carteira e quer um carro.`, [
  ['Comprar um carro usado', () => { const c = M(R.int(8000, 15000)); if (!canPay(c)) return 'Não tinha dinheiro para isso.'; cash(-c); chR(k, 20); return `Dei um carro usado para ${k.first}! 🚗`; }],
  ['Emprestar o meu', () => { chR(k, 8); return R.ch(.3) ? `${k.first} bateu meu carro na primeira semana. 😩` : `${k.first} cuidou bem do meu carro.`; }],
  ['Mandar trabalhar', () => { chR(k, -6); return 'Disse que carro se conquista trabalhando.'; }]], 'Carro', '🚗'); });
E('filhoCasa', [45, 90], 1.5, () => alive('filho').some(k => k.age >= 22), () => { const k = R.pick(alive('filho').filter(k => k.age >= 22)); return ask(`${k.first} vai se casar! O casamento é daqui a alguns meses.`, [
  ['Pagar a festa', () => { const c = M(R.int(5000, 30000)); if (!canPay(c)) return 'Não deu para pagar, mas fui de coração.'; cash(-c); chR(k, 20); return `Paguei a festa de casamento de ${k.first}. 💒`; }],
  ['Fazer um discurso emocionante', () => { chR(k, 10); return pick(['Fiz um discurso que levou todo mundo às lágrimas.', 'Contei uma história constrangedora no discurso. Todos riram, menos o(a) noivo(a).']); }],
  ['Não aprovar o casamento', () => { chR(k, -25); return `Disse que não aprovo o casamento de ${k.first}. Clima péssimo.`; }]], 'Casamento na família', '💒'); }, false);
E('reuniaoFamilia', [10, 90], 1.5, () => alive('tio', 'primo', 'irmao', 'avo').length > 0 || true, () => ask('Almoço de domingo com a família toda!', [
  ['Comer até cochilar', () => { ch('hap', 4); return pick(['A lasanha da vó estava divina.', 'Teve churrasco e o tio queimou tudo.']); }],
  ['Discutir política', () => { const f = anyFam(); if (f) chR(f, -6); return f ? `Discuti política com ${f.first}. Ninguém mudou de opinião.` : 'Discuti política com um tio distante.'; }],
  ['Ajudar a lavar a louça', () => { karma(2); return 'Lavei uma montanha de louça. Virei o(a) favorito(a).'; }]], 'Família reunida', '🍝'));
// ---------- dinheiro e trabalho ----------
E('pix', [16, 99], 2, () => P().money > 0, () => ask('Alguém se passando pelo seu banco pede para você "confirmar" um código por mensagem.', [
  ['Passar o código', () => { const v = Math.round(P().money * R.int(10, 40) / 100); cash(-v); return `Era golpe! Limparam ${fmt(v)} da minha conta.`; }],
  ['Ligar para o banco', () => 'Liguei para o banco e confirmei que era golpe.'],
  ['Bloquear o número', () => 'Bloqueei o golpista.']], 'Mensagem suspeita', '📲'));
E('homeOffice', [22, 65], 2, () => !!P().job && P().job.id !== 'militar', () => ask('Sua empresa liberou o trabalho remoto.', [
  ['Trabalhar de casa', () => { ch('hap', 5); P().job.perf = clamp(P().job.perf + R.int(-6, 6)); return pick(['Trabalho de pijama agora.', 'Meu gato apareceu numa reunião com o diretor.', 'Esqueci a câmera ligada enquanto comia.']); }],
  ['Continuar no escritório', () => { P().job.perf = clamp(P().job.perf + 3); return 'Prefiro o escritório. O café é melhor.'; }]], 'Home office', '💻'));
E('greve', [20, 65], 1, () => !!P().job, () => ask('Os funcionários da sua empresa vão entrar em greve.', [
  ['Aderir à greve', () => { if (R.ch(.5)) { P().job.sal = Math.round(P().job.sal * 1.08); return 'A greve funcionou! Aumento de 8%.'; } P().job.perf = clamp(P().job.perf - 8); return 'A greve fracassou e o chefe anotou meu nome.'; }],
  ['Furar a greve', () => { P().job.perf = clamp(P().job.perf + 6); alive('colegaT').forEach(c => chR(c, -10)); return 'Furei a greve. Meus colegas me odeiam agora.'; }]], 'Greve', '✊'));
E('ideia', [20, 65], 1.5, () => !!P().job, () => ask('Você teve uma ideia genial para a empresa.', [
  ['Apresentar ao chefe', () => R.ch(P().smr / 110) ? (P().job.perf = clamp(P().job.perf + 12), P().job.sal = Math.round(P().job.sal * 1.05), 'O chefe adorou e me deu um bônus!') : 'O chefe disse que "não é o momento".'],
  ['Guardar para abrir sua própria empresa', () => 'Anotei a ideia num caderno secreto. 📓'],
  ['Contar para um colega', () => R.ch(.4) ? 'Meu colega roubou a ideia e foi promovido. 😡' : 'Meu colega achou a ideia ótima.']], 'Eureca!', '💡'));
E('bonus', [22, 65], 1.5, () => !!P().job && P().job.perf > 65, () => { const v = Math.round(P().job.sal * R.int(5, 20) / 100); cash(v); log(`Recebi um bônus de ${fmt(v)} por bom desempenho! 💰`, 'good'); return UI.alert('Bônus!', `A empresa te pagou ${fmt(v)} de bônus.`, '💰'); });
E('demissaoColega', [20, 65], 1, () => alive('colegaT').length > 0, () => { const c = R.pick(alive('colegaT')); return ask(`${fname(c)} foi demitido(a) e está arrasado(a).`, [
  ['Consolar', () => { c.role = 'amigo'; chR(c, 15); return `Consolei ${c.first}. Viramos amigos.`; }],
  ['Pedir a mesa dele(a)', () => { delete G.s.npcs[c.id]; return 'Peguei a mesa perto da janela. 🪟'; }]], 'Demissão', '📦'); });
E('heranciaPobre', [25, 80], .5, () => true, () => ask('Você foi chamado(a) para a leitura do testamento de um parente distante.', [
  ['Ir à leitura', () => { const r = R.f(); if (r < .3) { const v = M(R.int(2000, 80000)); cash(v); return `Herdei ${fmt(v)}!`; } if (r < .6) { Assets.addHeirloom(R.pick(HEIRLOOMS), 'parente distante'); return 'Herdei uma relíquia de família.'; } return 'Herdei... um gato de porcelana e uma dívida de 30 anos.'; }],
  ['Não ir', () => '']], 'Testamento', '📜'));
E('cupom', [10, 99], 1.5, () => true, () => { const v = M(R.int(5, 120)); cash(v); log(pick([`Achei ${fmt(v)} no bolso de uma calça velha.`, `Ganhei ${fmt(v)} de troco a mais e não devolvi.`, `Vendi umas tralhas e ganhei ${fmt(v)}.`, `Um aplicativo me devolveu ${fmt(v)} de cashback.`])); return UI.alert('Dinheiro extra', `+${fmt(v)}`, '🪙'); });
E('multa', [18, 90], 1.5, () => P().assets.some(a => a.k === 'carro'), () => { const v = M(R.int(80, 600)); cash(-v); log(pick([`Levei uma multa de ${fmt(v)} por excesso de velocidade.`, `Estacionei em local proibido. Multa de ${fmt(v)}.`, `O radar me pegou. ${fmt(v)} de multa.`]), 'bad'); return UI.alert('Multa', `Multa de ${fmt(v)}.`, '🚓'); });
E('vizinhoBarulho', [10, 99], 2, () => true, () => ask(`O vizinho ${pick(['faz churrasco com pagode até as 3 da manhã', 'tem um galo que canta às 4h', 'reforma a casa todo dia às 7h', 'tem um cachorro que late a noite toda'])}.`, [
  ['Reclamar educadamente', () => R.ch(.5) ? 'O vizinho pediu desculpas e melhorou.' : 'O vizinho fingiu que não ouviu.'],
  ['Chamar a polícia', () => { karma(-1); return 'A polícia veio. Agora o vizinho não me cumprimenta.'; }],
  ['Fazer barulho de volta', () => { ch('hap', 3); return 'Coloquei heavy metal no volume máximo. Guerra declarada. 🤘'; }],
  ['Se juntar à festa', () => { ch('hap', 6); const f = mkNPC({ age: clamp(P().age + R.int(-10, 10), 10, 90), role: 'amigo', rel: 60 }); return `Fui para o churrasco e fiquei amigo(a) de ${f.first}.`; }]], 'Vizinho', '🔊'));
// ---------- cotidiano e humor ----------
E('pombo', [5, 99], 1.5, () => true, () => { const t = pick(['Um pombo fez cocô na minha cabeça. Dizem que dá sorte.', 'Uma gaivota roubou meu sorvete na praia.', 'Um pombo entrou no ônibus e sentou do meu lado.', 'Um quero-quero me perseguiu no parque.']); log(t); return UI.alert('Natureza', t, '🐦'); });
E('viralizou', [13, 70], 1, () => true, () => ask('Alguém filmou você tropeçando na rua e o vídeo viralizou!', [
  ['Abraçar a fama', () => { fame(6); return 'Virei meme nacional. Já fiz até publi. 😎'; }],
  ['Pedir para tirarem o vídeo', () => { ch('hap', -4); return 'Ninguém tirou o vídeo. Sou meme para sempre.'; }]], 'Viral', '📹'));
E('celularRio', [10, 80], 1.5, () => true, () => ask('Seu celular caiu na privada.', [
  ['Arroz por 24 horas', () => R.ch(.4) ? 'O arroz funcionou! 🍚' : (cash(-M(500)), 'O arroz não funcionou. Comprei outro.')],
  ['Comprar outro', () => { cash(-M(700)); ch('hap', 2); return 'Aproveitei e comprei o modelo novo.'; }]], 'Celular', '📱'));
E('ia', [12, 90], 1.5, () => true, () => ask('Todo mundo está usando assistentes de inteligência artificial.', [
  ['Usar para trabalhar/estudar', () => { ch('smr', 1); if (P().job) P().job.perf = clamp(P().job.perf + 3); return pick(['A IA me ajudou a organizar minha vida.', 'Pedi para a IA escrever um poema para minha avó.']); }],
  ['Desconfiar de tudo', () => 'Prefiro fazer as coisas do meu jeito.'],
  ['Discutir com a IA', () => { ch('hap', 2); return 'Passei uma hora discutindo com um chatbot sobre pizza com abacaxi.'; }]], 'Tecnologia', '🤖'));
E('flashmob', [14, 50], 1, () => true, () => ask('Um flash mob começou do nada no shopping!', [
  ['Entrar na dança', () => { ch('hap', 6); return 'Dancei com 200 desconhecidos. Inesquecível.'; }],
  ['Filmar', () => 'Filmei tudo e postei.'], ['Sair correndo', () => 'Achei que era um assalto e corri.']], 'Flash mob', '💃'));
E('loteriaAchada', [10, 99], .6, () => true, () => ask('Você achou um bilhete de loteria no chão.', [
  ['Conferir', () => { if (R.ch(.05)) { const v = M(R.int(5000, 200000)); cash(v); return `Era premiado! Ganhei ${fmt(v)}! 🍀`; } return 'Não era premiado.'; }],
  ['Jogar no lixo', () => '']], 'Sorte?', '🎟️'));
E('previsaoTempo', [6, 99], 1, () => true, () => { const t = pick(['Choveu granizo do tamanho de bolas de golfe na cidade.', 'Fez 42 graus e o asfalto derreteu.', 'Nevou na minha cidade pela primeira vez em 50 anos!', 'Um tornado passou perto de casa. Que susto.', 'Uma frente fria congelou o país inteiro.']); log(t); return UI.alert('Clima', t, '🌦️'); });
E('sonho', [6, 99], 1, () => true, () => ask('Você teve um sonho muito estranho e vívido...', [
  ['Anotar e interpretar', () => pick(['O sonho dizia "invista em abacates". 🥑', 'Sonhei que meus dentes caíam. Dizem que é mudança.', 'Sonhei com números... joguei na loteria e perdi.']), ''],
  ['Contar para todo mundo', () => 'Ninguém aguentava mais ouvir sobre meu sonho.']], 'Sonho', '💭'));
E('dejavu', [10, 99], .7, () => true, () => { const t = pick(['Tive um déjà vu tão forte que fiquei arrepiado(a).', 'Juro que já vivi este dia antes.', 'Senti como se alguém tivesse voltado no tempo...']); log(t, 'magic'); return UI.alert('Déjà vu', t, '🌀'); });
E('karaokeFamilia', [6, 90], 1, () => true, () => ask('Rolou um karaokê na festa de aniversário de um parente.', [
  ['Cantar sertanejo sofrência', () => { ch('hap', 5); return 'Cantei com o coração. Teve gente chorando (de rir).'; }],
  ['Cantar rock clássico', () => { ch('hap', 5); return 'Fiz um solo de guitarra imaginário em cima do sofá.'; }],
  ['Fugir do microfone', () => 'Me escondi no banheiro até acabar.']], 'Karaokê', '🎤'));
E('mudancaBairro', [18, 70], 1, () => true, () => ask('Você está cansado(a) do seu bairro.', [
  ['Mudar de cidade', () => { const c = C(); const city = R.pick(c.cities.filter(x => x !== P().city)); P().city = city; alive('amigo').forEach(f => chR(f, -10)); return `Me mudei para ${city}.`; }],
  ['Ficar onde está', () => 'Decidi ficar. Aqui é meu lugar.']], 'Mudança', '🚚'));
E('voluntario', [12, 90], 1.5, () => true, () => ask('Uma ONG procura voluntários.', [
  ['Abrigo de animais', () => { karma(5); ch('hap', 5); return pick(['Dei banho em 20 cachorros.', 'Um gatinho dormiu no meu colo a tarde toda.']); }],
  ['Distribuir comida', () => { karma(6); ch('hap', 4); return 'Ajudei a servir 300 refeições.'; }],
  ['Ensinar crianças', () => { karma(5); ch('smr', 1); return 'Dei aula de reforço para crianças do bairro.'; }],
  ['Não tenho tempo', () => '']], 'Voluntariado', '🤲'));
E('enganoNome', [10, 90], .8, () => true, () => { const t = pick(['O barista escreveu meu nome errado de um jeito criativo.', 'Fui confundido(a) com uma celebridade no aeroporto.', 'Recebi uma carta destinada a alguém com meu nome em outro país.']); log(t); return UI.alert('Que coisa', t, '😅'); });
// ---------- romance ----------
E('crushTrabalho', [20, 60], 1.5, () => !partner() && alive('colegaT').length > 0, () => { const c = R.pick(alive('colegaT')); return ask(`Você percebeu que ${fname(c)} vive te olhando no trabalho.`, [
  ['Chamar para um café', async () => { if (R.ch(.5)) { await Love.startDating(c); return `Começamos a namorar! Melhor não contar ao RH. 🤫`; } return `${c.first} só queria saber se eu tinha uma caneta.`; }],
  ['Fingir que não percebeu', () => '']], 'Olhares', '👀'); });
E('casamentoAmigo', [20, 60], 1.5, () => alive('amigo').length > 0, () => { const f = R.pick(alive('amigo')); return ask(`${f.first} vai se casar e te convidou para ser padrinho/madrinha.`, [
  ['Aceitar e fazer discurso', () => { chR(f, 12); return pick(['Meu discurso fez todo mundo chorar.', 'Contei uma história constrangedora do noivo. Sucesso!']); }],
  ['Aceitar e pegar o buquê', () => { chR(f, 8); return 'Peguei o buquê! Será um sinal? 💐'; }],
  ['Recusar', () => { chR(f, -10); return `${f.first} ficou chateado(a).`; }]], 'Casamento', '💒'); });
E('ciumes', [16, 70], 1.5, () => !!partner(), () => { const pt = partner(); return ask(`${pt.first} está com ciúmes de uma mensagem no seu celular.`, [
  ['Mostrar o celular', () => { chR(pt, 5); return 'Mostrei tudo. Era só o grupo da família.'; }],
  ['Ficar bravo(a) com a desconfiança', () => { chR(pt, -10); return 'Brigamos feio por causa de ciúmes.'; }],
  ['Fazer piada', () => R.ch(.5) ? (chR(pt, 3), 'Rimos juntos no fim.') : (chR(pt, -8), 'A piada não caiu bem.')]], 'Ciúmes', '😒'); });
E('ex_casamento', [25, 70], 1, () => alive('ex').length > 0, () => { const e = R.pick(alive('ex')); return ask(`Você descobriu que ${fname(e)}, seu/sua ex, vai se casar.`, [
  ['Desejar felicidades', () => { karma(2); return 'Mandei parabéns. Fiquei em paz.'; }],
  ['Stalkear as fotos', () => { ch('hap', -5); return 'Passei a noite olhando as fotos do noivado.'; }],
  ['Aparecer no casamento', () => { delete G.s.npcs[e.id]; ch('hap', -3); return 'Apareci sem convite. Fui escoltado(a) para fora. 🚪'; }]], 'Ex', '💔'); }, false);
// ---------- fama ----------
E('festaVip', [16, 99], 2, () => P().fame >= 50, () => ask('Você foi convidado(a) para uma festa VIP com celebridades.', [
  ['Ir e posar no tapete vermelho', () => { fame(3); ch('hap', 5); return pick(['Saí em todas as revistas do dia seguinte.', 'Tirei selfie com um astro de Hollywood.']); }],
  ['Ir e se meter em confusão', () => { fame(5); ch('hap', 3); return 'Joguei champanhe num paparazzo. Manchete garantida.'; }],
  ['Recusar', () => '']], 'Festa VIP', '🥂'));
E('fakeNews', [16, 99], 1.5, () => P().fame >= 35, () => ask('Um site de fofoca inventou que você está falido(a).', [
  ['Desmentir nas redes', () => R.ch(.6) ? 'Desmenti e o site pediu desculpas.' : (fame(-3), 'Ninguém acreditou no desmentido.')],
  ['Processar o site', () => { cash(-M(5000)); if (R.ch(.5)) { const v = M(R.int(20000, 200000)); cash(v); return `Ganhei o processo: ${fmt(v)}.`; } return 'Perdi o processo.'; }],
  ['Ignorar', () => '']], 'Fofoca', '📰'));
E('documentario', [30, 99], .8, () => P().fame >= 70, () => ask('Uma plataforma de streaming quer fazer um documentário sobre sua vida.', [
  ['Aceitar', () => { const v = M(R.int(100000, 1000000)); cash(v); fame(8); return `Fechei o documentário por ${fmt(v)}!`; }],
  ['Recusar', () => 'Minha vida não é da conta de ninguém.']], 'Documentário', '🎞️'), true);
// ---------- sobrenatural ----------
E('casaBruxa', [8, 60], .5, () => !P().magic, () => ask('Uma senhora misteriosa com um gato preto te oferece uma maçã reluzente.', [
  ['Morder a maçã', () => { if (R.ch(.5)) { P().magic = mkMagic(true); return 'Uma faísca correu pelas minhas veias... algo mudou em mim. ✨'; } ch('hea', -10); return 'A maçã estava estragada. Passei mal.'; }],
  ['Recusar educadamente', () => 'A senhora sumiu numa nuvem de fumaça.']], 'Encontro estranho', '🍎'), true);
E('ouija', [12, 30], .8, () => true, () => ask('Seus amigos querem brincar de tabuleiro Ouija.', [
  ['Jogar', () => { ch('craz', 4); return pick(['O copo soletrou "B-A-T-A-T-A". Ninguém entendeu.', 'O copo se mexeu sozinho. Ou foi o Pedro. 👻', 'Uma porta bateu e todo mundo gritou.']); }],
  ['Recusar', () => 'Não mexo com essas coisas.']], 'Ouija', '🔮'));
E('vampVizinho', [18, 90], 1, () => !!P().vamp, () => ask('Um vizinho curioso comentou que nunca te vê durante o dia.', [
  ['Hipnotizá-lo', () => 'Ele esqueceu a conversa na hora. 🌀'],
  ['Inventar que trabalha à noite', () => 'Disse que sou segurança noturno(a). Colou.'],
  ['Mudar de bairro', () => { P().city = R.pick(C().cities); return 'Me mudei. Melhor não arriscar.'; }]], 'Vizinho curioso', '🧛'));
E('magiaVazou', [10, 99], 1, () => !!P().magic?.type, () => ask('Sua magia escapou sem querer na frente de pessoas comuns!', [
  ['Fingir que foi truque de mágica', () => { fame(1); return 'Todos aplaudiram meu "truque". 🎩'; }],
  ['Lançar névoa do esquecimento', () => { P().magic.xp += 2; return 'Todos esqueceram o que viram.'; }]], 'Ops, magia', '✨'));
// ---------- terceira idade ----------
E('reuniaoTurma', [30, 80], 1.5, () => true, () => ask('Vai ter reunião de 20 anos da sua turma de escola.', [
  ['Ir', () => { ch('hap', 5); return pick(['O valentão da escola virou pastor.', 'Minha paixão de infância está careca.', 'Todos perguntaram quanto eu ganho. 🙄', 'Reencontrei meu melhor amigo de infância.']); }],
  ['Não ir', () => '']], 'Reencontro', '🎓'));
E('netoTecnologia', [65, 99], 1.5, () => true, () => ask('Você está tentando aprender a usar o celular novo.', [
  ['Pedir ajuda a um jovem', () => 'Aprendi a mandar figurinhas! 👵📱'],
  ['Insistir sozinho(a)', () => pick(['Liguei sem querer para a polícia.', 'Mandei um áudio de 15 minutos sem querer.', 'Postei uma foto do meu dedo.']), ''],
  ['Desistir', () => 'Voltei para o telefone fixo.']], 'Tecnologia', '📱'));
E('aposentadoFesta', [60, 75], 1, () => P().retired, () => ask('Seus ex-colegas fizeram uma festa surpresa pela sua aposentadoria.', [
  ['Fazer discurso', () => { ch('hap', 8); return 'Agradeci a todos e chorei um pouco.'; }],
  ['Aproveitar o bolo', () => { ch('hap', 5); return 'Comi três pedaços de bolo.'; }]], 'Aposentadoria', '🎂'), true);
E('memorias', [70, 120], 1.5, () => true, () => { const t = pick(['Passei a tarde olhando álbuns de fotos antigos.', 'Contei a mesma história três vezes no almoço.', 'Lembrei com saudade da minha infância.', 'Escrevi cartas para os netos lerem no futuro.', 'Esqueci onde deixei os óculos. Estavam na cabeça.']); log(t); return UI.alert('Memórias', t, '🖼️'); });
E('jogoDamas', [65, 110], 1, () => true, () => ask('Os velhinhos da praça te desafiaram para um campeonato de dominó.', [
  ['Aceitar', () => R.ch(P().smr / 100) ? (ch('hap', 6), 'Ganhei o campeonato da praça! 🁫') : 'Perdi para um senhor de 98 anos.'],
  ['Recusar', () => '']], 'Praça', '🁫'));
// ---------- prisão (só acontecem presos) ----------
const PEV = [];
const PE = (w, run) => PEV.push({ w, run });
PE(3, () => ask('Um detento grandão quer sua sobremesa.', [['Entregar', () => { P().prison.resp = clamp(P().prison.resp - 5); return 'Entreguei o pudim. Perdi respeito.'; }], ['Recusar', () => { if (R.ch(.5 + P().ath / 200)) { P().prison.resp = clamp(P().prison.resp + 10); return 'Encarei o grandão e ele recuou.'; } ch('hea', -10); return 'Levei uma surra no refeitório.'; }]], 'Refeitório', '🍮'));
PE(2, () => ask('Um guarda oferece contrabando: um celular por um preço alto.', [['Comprar', () => { cash(-M(800)); ch('hap', 6); return R.ch(.3) ? 'Fizeram revista e confiscaram o celular.' : 'Agora tenho um celular escondido no colchão.'; }], ['Recusar', () => '']], 'Contrabando', '📱'));
PE(2, () => ask('Seu colega de cela quer sua ajuda para escrever uma carta de amor.', [['Ajudar', () => { const c = alive('detento')[0]; if (c) chR(c, 15); return 'Escrevi a carta mais romântica da história do presídio.'; }], ['Recusar', () => 'Disse que não sou poeta.']], 'Carta', '💌'));
PE(2, () => ask('Começou um curso profissionalizante na prisão.', [['Fazer o curso', () => { ch('smr', 3); P().prison.years = Math.max(1, P().prison.years - (R.ch(.3) ? 1 : 0)); return 'Fiz curso de marcenaria. Ganhei remição de pena.'; }], ['Ignorar', () => '']], 'Educação', '🪚'));
PE(2, () => ask('Visita íntima! Alguém veio te ver.', [['Receber', () => { const v = partner() || alive('mae', 'pai')[0]; ch('hap', 10); return v ? `${v.first} veio me visitar. Chorei de saudade.` : 'Ninguém apareceu... era engano.'; }]], 'Visita', '🚪'));
PE(1.5, () => ask('Os guardas estão fazendo uma revista surpresa nas celas.', [['Esconder suas coisas', () => R.ch(.6) ? 'Escondi tudo no buraco da parede.' : (P().prison.years++, 'Acharam meu esconderijo. +1 ano.')], ['Colaborar', () => 'Não tinha nada a esconder.']], 'Revista', '🔦'));
PE(1.5, () => ask('Tem um torneio de futebol no pátio.', [['Jogar', () => { ch('ath', 2); P().prison.resp = clamp(P().prison.resp + 5); return pick(['Fiz o gol da vitória!', 'Levei uma voadora no primeiro minuto.']); }], ['Assistir', () => '']], 'Pátio', '⚽'));
// ---------- mensagens ambientes ----------
const AMBIENT = {
  bebe: ['Aprendi a bater palmas. 👏', 'Mordi o dedo de alguém.', 'Joguei a papinha no chão. De novo.', 'Dormi 14 horas seguidas.', 'Descobri meus próprios pés. Fascinante.', 'Fiquei hipnotizado(a) pelo ventilador de teto.', 'Puxei a barba do meu avô.', 'Ri tanto de um "cadê-achou" que solucei.'],
  crianca: ['Aprendi a andar de bicicleta sem rodinhas. 🚲', 'Montei um forte de almofadas na sala.', 'Perdi um dente brincando de pega-pega.', 'Colecionei figurinhas da Copa.', 'Descobri que o Papai Noel não existe. 😢', 'Fiz um desenho e minha mãe colou na geladeira.', 'Tive catapora... ou só eram picadas de mosquito.', 'Construí um castelo de areia enorme na praia.', 'Assisti ao mesmo desenho 47 vezes.', 'Fiz amizade com uma formiga.', 'Brinquei de esconde-esconde e ninguém me achou por uma hora.', 'Enterrei um tesouro no quintal.'],
  teen: ['Passei horas no celular.', 'Comecei a ouvir um estilo de música que meus pais odeiam.', 'Pintei o cabelo de uma cor duvidosa.', 'Escrevi um diário cheio de segredos.', 'Fiz uma playlist para cada humor.', 'Passei o fim de semana jogando online com amigos.', 'Tive minha primeira espinha gigante bem no dia da foto.', 'Fiquei acordado(a) até as 4 conversando com amigos.', 'Decidi que vou ser famoso(a) um dia.', 'Fiz uma tatuagem de henna.'],
  adulto: ['Paguei boletos. Muitos boletos.', 'Descobri um restaurante novo incrível.', 'Comecei uma série e terminei no mesmo fim de semana.', 'Fiz uma faxina geral em casa.', 'Tentei fazer pão caseiro. Virou tijolo.', 'Adotei uma planta. Ela ainda está viva!', 'Fiquei preso(a) no trânsito por 3 horas.', 'Montei um móvel sozinho(a). Sobraram 4 parafusos.', 'Comecei a correr no parque aos domingos.', 'Aprendi a cozinhar uma receita nova.', 'Passei o feriado na praia.', 'Reorganizei todo o guarda-roupa.', 'Fui a um show do meu artista favorito.', 'Esqueci uma panela no fogo. Quase.'],
  idoso: ['Cuidei da minha horta. 🍅', 'Fiz palavras cruzadas todos os dias.', 'Reclamei do preço do pão.', 'Ensinei uma receita de família.', 'Alimentei os pombos da praça.', 'Fiz tricô para a família inteira.', 'Assisti à novela todos os dias.', 'Dormi no sofá vendo o jornal.', 'Contei histórias de "no meu tempo".', 'Fiz hidroginástica com as amigas.']
};
function ambientLine() {
  const a = P().age;
  const pool = a < 3 ? AMBIENT.bebe : a < 13 ? AMBIENT.crianca : a < 18 ? AMBIENT.teen : a < 65 ? AMBIENT.adulto : AMBIENT.idoso;
  return R.pick(pool);
}
// ---------- novo executor de eventos ----------
Events.run = async function () {
  const p = P(); const s = G.s;
  const queued = this.q; this.q = [];
  for (const f of queued) { if (!p.alive) return; try { await f(); } catch (e) { console.error(e); } }
  if (!p.alive) return;
  if (p.prison) {
    if (R.ch(.6)) { const e = R.wpick(PEV); try { await e.run(); } catch (er) { console.error(er); } }
    return;
  }
  if (R.ch(.5)) log(ambientLine());
  const n = p.age < 2 ? (R.ch(.6) ? 1 : 0) : 1 + (R.ch(.5) ? 1 : 0) + (R.ch(.15) ? 1 : 0);
  let pool = EV.filter(e => e.w > 0 && p.age >= e.a[0] && p.age <= e.a[1] && !(e.once && s.flags['ev_' + e.id]) && !(s.flags['evy_' + e.id] === s.year - 1));
  for (let i = 0; i < n && pool.length; i++) {
    pool = pool.filter(e => { try { return e.cond(); } catch (er) { return false; } });
    if (!pool.length) break;
    const e = R.wpick(pool);
    pool = pool.filter(x => x !== e);
    if (e.once) s.flags['ev_' + e.id] = true;
    s.flags['evy_' + e.id] = s.year;
    try { await e.run(); } catch (er) { console.error('evento', e.id, er); }
    if (!p.alive) return;
  }
};
