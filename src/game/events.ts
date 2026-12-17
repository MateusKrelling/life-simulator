import type { GameEvent, GameState } from './types';

function findEcho(state: GameState, tag: string) {
  return state.echoes.find((e) => e.tag === tag);
}

export const GAME_EVENTS: GameEvent[] = [
  // ==========================================
  // 1. ADOLESCÊNCIA & SEMENTES DE EFEITO BORBOLETA
  // ==========================================
  {
    id: 'evt_lucas_exam',
    title: 'A Proposta de Lucas',
    category: 'dilemma',
    minAge: 16,
    maxAge: 17,
    description:
      'Faltam duas semanas para os exames finais. Lucas, seu melhor amigo, conseguiu o gabarito vazado de Matemática. Ele sabe que você está exausto tentando equilibrar estudos e planos para o futuro. "Ninguém vai descobrir. A gente garante a nota e respira."',
    choices: [
      {
        id: 'c_study_together',
        label: 'Recusar e propor virar noites estudando juntos',
        hint: '-12 Energia · +6 Lógica & Tech · +15 Confiança com Lucas · Planta Eco',
        requirements: { minEnergy: 25 },
        effects: {
          energy: -12,
          mind: -4,
          skills: { tech: 6, communication: 2 },
          reputation: 4,
          npcAffinityDelta: {
            roleOrId: 'npc_lucas',
            affinity: 10,
            trust: 15,
            memory: 'Recusou colar e estudou a madrugada inteira comigo.',
          },
          plantEcho: {
            tag: 'lucas_loyal',
            title: 'Madrugada de Estudo com Lucas',
            summary: 'Você recusou o atalho aos 16/17 anos e ajudou Lucas a passar por mérito próprio.',
            category: 'relationship',
          },
          addTrait: 'Íntegro',
        },
        outcomeText:
          'Vocês passaram três madrugadas à base de café. Foi exaustivo, mas ambos passaram de verdade — e Lucas nunca esqueceu sua postura.',
      },
      {
        id: 'c_accept_cheat',
        label: 'Aceitar o gabarito e garantir a nota fácil',
        hint: '+8 Mente · +4 Lógica · Risco ético futuro · Planta Eco',
        effects: {
          mind: 8,
          skills: { tech: 4 },
          npcAffinityDelta: {
            roleOrId: 'npc_lucas',
            affinity: 6,
            trust: -4,
            memory: 'Topou usar o gabarito vazado comigo.',
          },
          plantEcho: {
            tag: 'lucas_cheated',
            title: 'Atalho nos Exames Finais',
            summary: 'Você aceitou o gabarito vazado e se acostumou com a ideia de que regras são flexíveis.',
            category: 'ethics',
          },
          addTrait: 'Pragmático',
        },
        outcomeText:
          'Você tirou uma nota excelente sem esforço. O alívio foi imediato, mas uma semente silenciosa ficou plantada na sua relação com atalhos.',
      },
      {
        id: 'c_report_lucas',
        label: 'Denunciar o vazamento anonimamente à direção',
        hint: '+8 Reputação · Risco de romper com Lucas · Planta Eco',
        effects: {
          reputation: 8,
          mind: -6,
          npcAffinityDelta: {
            roleOrId: 'npc_lucas',
            affinity: -35,
            trust: -45,
            memory: 'Suspeita que eu o entreguei no vazamento da prova.',
          },
          plantEcho: {
            tag: 'lucas_reported',
            title: 'Denúncia Anônima na Escola',
            summary: 'A prova foi anulada e Lucas foi suspenso. Ele sempre desconfiou que foi você.',
            category: 'relationship',
          },
        },
        outcomeText:
          'A coordenação cancelou o exame e puniu os envolvidos. Sua consciência ficou limpa, mas Lucas nunca mais olhou para você do mesmo jeito.',
      },
    ],
  },
  {
    id: 'evt_first_hustle',
    title: 'Primeiro Dinheiro de Verdade',
    category: 'career',
    minAge: 16,
    maxAge: 18,
    description:
      'O dono de uma pequena loja no bairro precisa de alguém para organizar o estoque e ajudar nas vendas nos fins de semana. Paga bem para a sua idade, mas vai consumir quase todo o seu tempo livre.',
    choices: [
      {
        id: 'c_take_hustle',
        label: 'Aceitar o trabalho e guardar o dinheiro',
        hint: '+$ 2.800 · -10 Energia · +5 Comunicação · Planta Eco',
        effects: {
          cash: 2800,
          energy: -10,
          mind: -4,
          skills: { communication: 5, finance: 4 },
          plantEcho: {
            tag: 'hustler_early',
            title: 'Independência Precoce',
            summary: 'Começou a ganhar o próprio dinheiro ainda na adolescência, criando casca grossa.',
            category: 'career',
          },
          addTrait: 'Disciplinado',
        },
        outcomeText:
          'Seus fins de semana desapareceram, mas ver o primeiro dinheiro suado na conta mudou sua relação com independência.',
      },
      {
        id: 'c_focus_study',
        label: 'Recusar para focar nos estudos e habilidades',
        hint: '+7 Lógica & Tech · +5 Criatividade · +6 Mente',
        effects: {
          mind: 6,
          skills: { tech: 7, creativity: 5 },
          plantEcho: {
            tag: 'academic_focus',
            title: 'Aposta na Formação',
            summary: 'Abriu mão de dinheiro imediato na juventude para investir pesado em preparo.',
            category: 'career',
          },
        },
        outcomeText:
          'Você continuou sem grana sobrando, mas ganhou meses de vantagem nos estudos e clareza sobre o que quer construir.',
      },
    ],
  },
  {
    id: 'evt_family_expectation',
    title: 'A Conversa na Mesa de Jantar',
    category: 'relationship',
    minAge: 17,
    maxAge: 19,
    description:
      'Sua mãe coloca as contas sobre a mesa e pergunta, com preocupação genuína, qual é o seu plano real para os próximos anos. Ela insiste que você deveria buscar estabilidade rápida em vez de arriscar.',
    choices: [
      {
        id: 'c_promise_safe',
        label: 'Ouvir o conselho dela e prometer um caminho seguro',
        hint: '+12 Afinidade Família · +6 Mente · +$ 1.500 de apoio',
        effects: {
          cash: 1500,
          mind: 6,
          npcAffinityDelta: {
            roleOrId: 'npc_mom',
            affinity: 12,
            trust: 10,
            memory: 'Ouviu meu conselho sobre construir uma base segura.',
          },
        },
        outcomeText:
          'Ela suspira aliviada e decide ajudar com uma reserva inicial para seus próximos passos.',
      },
      {
        id: 'c_assert_own_path',
        label: 'Deixar claro que vai trilhar o próprio caminho, mesmo com risco',
        hint: '-8 Afinidade Família · +6 Reputação · +5 Finanças · Planta Eco',
        effects: {
          reputation: 6,
          skills: { finance: 5, communication: 3 },
          npcAffinityDelta: {
            roleOrId: 'npc_mom',
            affinity: -8,
            trust: 2,
            memory: 'Bateu o pé para seguir o próprio caminho aos 18 anos.',
          },
          plantEcho: {
            tag: 'independent_spirit',
            title: 'Voto de Autonomia',
            summary: 'Assumiu a responsabilidade total pelas próprias escolhas desde cedo.',
            category: 'lifestyle',
          },
          addTrait: 'Audacioso',
        },
        outcomeText:
          'O clima ficou tenso no jantar, mas você saiu da mesa sentindo que, a partir dali, o volante da sua vida era 100% seu.',
      },
    ],
  },

  // ==========================================
  // 2. RETORNOS DE EFEITO BORBOLETA (ECOS!)
  // ==========================================
  {
    id: 'echo_lucas_agency',
    title: 'O Convite Inesperado de Lucas',
    category: 'echo',
    requiredEchoTag: 'lucas_loyal',
    minEchoAgeDiff: 4,
    echoOriginBanner: (state) => {
      const e = findEcho(state, 'lucas_loyal');
      return e ? `Eco dos ${e.originAge} anos: ${e.summary}` : undefined;
    },
    description:
      'Lucas te chama para um café. A pequena operação que ele começou deu certo e virou uma consultoria lucrativa. "Lembra daquela madrugada que você não me deixou colar? Eu nunca confiei em ninguém como confio em você. Entra comigo nesse projeto."',
    choices: [
      {
        id: 'c_accept_bonus',
        label: 'Aceitar consultoria como parceiro estratégico',
        hint: '+$ 18.000 · +12 Reputação · +6 Finanças & Gestão',
        effects: {
          cash: 18000,
          reputation: 12,
          skills: { finance: 6, communication: 4 },
          npcAffinityDelta: {
            roleOrId: 'npc_lucas',
            affinity: 15,
            trust: 15,
            memory: 'Fechamos um grande projeto juntos graças à confiança de anos.',
          },
          resolveEchoTag: {
            tag: 'lucas_loyal',
            resolutionNote: 'A lealdade na adolescência rendeu uma parceria lucrativa na vida adulta.',
          },
        },
        outcomeText:
          'A parceria fluiu com naturalidade. O projeto foi um sucesso e seu nome começou a circular em rodas bem mais altas.',
      },
      {
        id: 'c_decline_graciously',
        label: 'Agradecer e indicar contatos, mantendo foco nos seus planos',
        hint: '+$ 5.000 de comissão · +10 Mente · +10 Confiança',
        effects: {
          cash: 5000,
          mind: 10,
          reputation: 8,
          npcAffinityDelta: {
            roleOrId: 'npc_lucas',
            affinity: 8,
            trust: 10,
            memory: 'Me ajudou com ótimos contatos mesmo focado nos próprios projetos.',
          },
          resolveEchoTag: {
            tag: 'lucas_loyal',
            resolutionNote: 'Manteve a amizade forte e ainda ganhou uma comissão estratégica.',
          },
        },
        outcomeText:
          'Lucas respeitou seu momento e fez questão de te pagar uma comissão generosa pela indicação.',
      },
    ],
  },
  {
    id: 'echo_lucas_rival',
    title: 'Reencontro Amargo nos Negócios',
    category: 'echo',
    requiredEchoTag: 'lucas_reported',
    minEchoAgeDiff: 4,
    echoOriginBanner: (state) => {
      const e = findEcho(state, 'lucas_reported');
      return e ? `Eco dos ${e.originAge} anos: ${e.summary}` : undefined;
    },
    description:
      'Em um evento profissional importante na cidade, você dá de cara com Lucas — hoje um executivo influente. Ao te ver, ele sorri frio e faz um comentário ácido sobre "gente que apunhala amigos pelas costas" na frente de contatos valiosos.',
    choices: [
      {
        id: 'c_handle_calm',
        label: 'Manter a elegância e virar o jogo com postura profissional',
        hint: 'Requer Comunicação ≥ 35 · +10 Reputação · -6 Mente',
        requirements: { minSkill: { key: 'communication', value: 35 } },
        effects: {
          reputation: 10,
          mind: -6,
          resolveEchoTag: {
            tag: 'lucas_reported',
            resolutionNote: 'Você neutralizou a vingança de Lucas em público com maturidade.',
          },
        },
        outcomeText:
          'Sua calma fez o comentário de Lucas parecer mesquinho. Dois diretores vieram elogiar sua postura logo depois.',
      },
      {
        id: 'c_confront_lucas',
        label: 'Confrontá-lo em particular e limpar o passado',
        hint: '-10 Mente · Chance de encerrar a rivalidade',
        effects: {
          mind: -10,
          reputation: -4,
          npcAffinityDelta: {
            roleOrId: 'npc_lucas',
            affinity: 20,
            trust: 15,
            memory: 'Conversamos frente a frente anos depois e colocamos um ponto final.',
          },
          resolveEchoTag: {
            tag: 'lucas_reported',
            resolutionNote: 'Encarou Lucas anos depois e encerrou a mágoa antiga.',
          },
        },
        outcomeText:
          'A conversa foi dura, mas necessária. Vocês não voltaram a ser melhores amigos, mas o peso daquele episódio finalmente ficou para trás.',
      },
    ],
  },
  {
    id: 'echo_cheating_audit',
    title: 'A Tentação do Atalho Conhecido',
    category: 'echo',
    requiredEchoTag: 'lucas_cheated',
    minEchoAgeDiff: 3,
    echoOriginBanner: (state) => {
      const e = findEcho(state, 'lucas_cheated');
      return e ? `Eco dos ${e.originAge} anos: ${e.summary}` : undefined;
    },
    description:
      'Você descobre uma brecha nos relatórios trimestrais que permitiria inflar seus resultados e ganhar um bônus gordo sem ninguém perceber — exatamente como na época da escola.',
    choices: [
      {
        id: 'c_break_pattern',
        label: 'Quebrar o padrão e apresentar os números reais',
        hint: '+10 Reputação · +8 Mente · Encerra o ciclo de atalhos',
        effects: {
          reputation: 10,
          mind: 8,
          addTrait: 'Íntegro',
          resolveEchoTag: {
            tag: 'lucas_cheated',
            resolutionNote: 'Você decidiu não repetir os atalhos da juventude quando o risco era adulto.',
          },
        },
        outcomeText:
          'Você entregou o relatório transparente. O dinheiro extra não veio agora, mas você dormiu leve — e ganhou respeito silencioso.',
      },
      {
        id: 'c_take_shortcut_again',
        label: 'Usar a brecha e embolsar o bônus',
        hint: '+$ 14.000 · -12 Reputação se descoberto · Planta novo Eco de risco',
        effects: {
          cash: 14000,
          mind: -8,
          plantEcho: {
            tag: 'corporate_fraud',
            title: 'Relatório Maquiado',
            summary: 'Você manipulou métricas profissionais para embolsar um bônus rápido.',
            category: 'ethics',
          },
          resolveEchoTag: {
            tag: 'lucas_cheated',
            resolutionNote: 'O velho hábito dos atalhos evoluiu para o mundo corporativo.',
          },
        },
        outcomeText:
          'O bônus caiu na conta sem perguntas. Por enquanto. Você sabe que deixou um rastro digital que pode ser auditado no futuro.',
      },
    ],
  },
  {
    id: 'echo_fraud_caught',
    title: 'Auditoria Externa Inesperada',
    category: 'echo',
    requiredEchoTag: 'corporate_fraud',
    minEchoAgeDiff: 2,
    echoOriginBanner: (state) => {
      const e = findEcho(state, 'corporate_fraud');
      return e ? `Eco dos ${e.originAge} anos: ${e.summary}` : undefined;
    },
    description:
      'Uma auditoria independente revisou os últimos anos e encontrou exatamente a inconsistência nos relatórios que você assinou. O departamento jurídico quer explicações imediatas.',
    choices: [
      {
        id: 'c_pay_settlement',
        label: 'Contratar advogado e fazer acordo confidencial',
        hint: '-$ 22.000 · -15 Reputação · -12 Mente',
        effects: {
          cash: -22000,
          reputation: -15,
          mind: -12,
          resolveEchoTag: {
            tag: 'corporate_fraud',
            resolutionNote: 'A auditoria encontrou o erro e custou caro em dinheiro e reputação.',
          },
        },
        outcomeText:
          'O acordo evitou um processo público, mas drenou suas reservas e manchou sua imagem no setor.',
      },
      {
        id: 'c_face_publicly',
        label: 'Assumir o erro integralmente e devolver o bônus',
        hint: '-$ 14.000 · -22 Reputação · Alívio moral',
        effects: {
          cash: -14000,
          reputation: -22,
          mind: -5,
          resolveEchoTag: {
            tag: 'corporate_fraud',
            resolutionNote: 'Assumiu a fraude e pagou o preço publicamente.',
          },
        },
        outcomeText:
          'A queda foi dura e dolorosa, mas pelo menos você não vive mais com medo de cada notificação no celular.',
      },
    ],
  },
  {
    id: 'echo_friend_loan_return',
    title: 'Uma Dívida Paga com Juros de Gratidão',
    category: 'echo',
    requiredEchoTag: 'helped_friend_cash',
    minEchoAgeDiff: 3,
    echoOriginBanner: (state) => {
      const e = findEcho(state, 'helped_friend_cash');
      return e ? `Eco dos ${e.originAge} anos: ${e.summary}` : undefined;
    },
    description:
      'O amigo que você socorreu financeiramente quando ele estava no fundo do poço conseguiu reerguer a vida e vender uma pequena operação. Ele aparece para devolver o valor corrigido — e trazer uma indicação de ouro.',
    choices: [
      {
        id: 'c_accept_return',
        label: 'Receber o valor corrigido e comemorar juntos',
        hint: '+$ 12.500 · +10 Mente · +8 Reputação',
        effects: {
          cash: 12500,
          mind: 10,
          reputation: 8,
          resolveEchoTag: {
            tag: 'helped_friend_cash',
            resolutionNote: 'A ajuda na hora difícil voltou multiplicada em dinheiro e lealdade.',
          },
        },
        outcomeText:
          'Em uma cidade onde quase tudo é transacional, ver a lealdade se pagar de volta renova sua fé nas pessoas.',
      },
    ],
  },

  // ==========================================
  // 3. RELACIONAMENTOS, CASAMENTO & AMANTES
  // ==========================================
  {
    id: 'evt_temptation_happy_hour',
    title: 'Química no Happy Hour',
    category: 'relationship',
    minAge: 20,
    condition: (state) =>
      state.npcs.some((n) => n.role === 'partner' || n.role === 'spouse') &&
      !state.npcs.some((n) => n.role === 'affair'),
    description:
      'Depois de um evento corporativo, alguém extremamente carismático(a) que você conheceu na conversa insinua claramente continuar a noite em um bar reservado. Você está em um relacionamento sério — mas a rotina em casa anda morna.',
    choices: [
      {
        id: 'c_stay_loyal',
        label: 'Agradecer com educação e voltar para casa',
        hint: '+8 Mente · +8 Confiança com parceiro(a)',
        effects: {
          mind: 8,
          npcAffinityDelta: {
            roleOrId: 'partner_or_spouse',
            affinity: 6,
            trust: 8,
            memory: 'Demonstrou lealdade mesmo longe de casa.',
          },
          addTrait: 'Leal',
        },
        outcomeText:
          'Você pediu um carro e voltou para casa. A tentação passou rápido — a tranquilidade na consciência ficou.',
      },
      {
        id: 'c_start_secret_affair_event',
        label: 'Aceitar o convite e cruzar a linha',
        hint: '+10 Adrenalina/Mente imediata · +28 Suspeita em casa · Planta Eco',
        effects: {
          mind: 6,
          cash: -450,
          npcAffinityDelta: {
            roleOrId: 'partner_or_spouse',
            suspicion: 28,
          },
          plantEcho: {
            tag: 'crossed_loyalty_line',
            title: 'Noite Secreta no Bar',
            summary: 'Você cedeu à tentação fora do relacionamento em um evento da cidade.',
            category: 'relationship',
          },
        },
        outcomeText:
          'A noite foi intensa e proibida. Quando você chegou tarde inventando uma desculpa sobre trânsito, sentiu o peso do primeiro segredo.',
      },
    ],
  },
  {
    id: 'evt_affair_close_call',
    title: 'Notificação na Tela Bloqueada',
    category: 'relationship',
    minAge: 19,
    condition: (state) =>
      state.npcs.some((n) => n.role === 'affair') &&
      state.npcs.some((n) => n.role === 'partner' || n.role === 'spouse'),
    description:
      'Seu celular vibra em cima da mesa da sala com uma mensagem comprometedora do seu caso secreto. Seu(sua) parceiro(a) olha para a tela por dois segundos e pergunta com a voz calma demais: "Quem te manda mensagem a essa hora?"',
    choices: [
      {
        id: 'c_lie_smoothly',
        label: 'Inventar uma desculpa convincente de trabalho',
        hint: 'Requer Comunicação ≥ 30 · +18 Suspeita · -8 Mente',
        requirements: { minSkill: { key: 'communication', value: 30 } },
        effects: {
          mind: -8,
          npcAffinityDelta: {
            roleOrId: 'partner_or_spouse',
            suspicion: 18,
            trust: -6,
          },
        },
        outcomeText:
          'Você sustentou a história sem piscar. O assunto morreu ali, mas o silêncio depois do jantar disse que a dúvida continua viva.',
      },
      {
        id: 'c_get_defensive',
        label: 'Ficar na defensiva e mudar de assunto',
        hint: '+30 Suspeita · -15 Confiança · -10 Mente',
        effects: {
          mind: -10,
          npcAffinityDelta: {
            roleOrId: 'partner_or_spouse',
            suspicion: 30,
            trust: -15,
            affinity: -10,
          },
        },
        outcomeText:
          'Sua reação brusca entregou muito mais do que você gostaria. A desconfiança em casa atingiu um ponto perigoso.',
      },
    ],
  },
  {
    id: 'evt_single_freedom',
    title: 'Sexta-Feira de Liberdade Total',
    category: 'lifestyle',
    minAge: 19,
    condition: (state) => !state.npcs.some((n) => n.role === 'partner' || n.role === 'spouse'),
    description:
      'Sem compromissos fixos e com o fim de semana inteiro livre, seus amigos chamam para uma noite agitada no centro. Ao mesmo tempo, você poderia aproveitar a paz para um projeto pessoal ou descanso.',
    choices: [
      {
        id: 'c_party_hard',
        label: 'Curtir a vida de solteiro(a) sem olhar o relógio',
        hint: '-$ 600 · +12 Mente · -6 Energia · +3 Comunicação',
        effects: {
          cash: -600,
          mind: 12,
          energy: -6,
          skills: { communication: 3 },
        },
        outcomeText:
          'Rendeu ótimas histórias, novas conexões e a lembrança clara de como a liberdade tem seu sabor.',
      },
      {
        id: 'c_solo_focus',
        label: 'Usar a liberdade para estudar finanças e planejar o ano',
        hint: '+6 Finanças · +4 Mente · +4 Energia',
        effects: {
          mind: 4,
          energy: 4,
          skills: { finance: 6 },
        },
        outcomeText:
          'Enquanto a cidade gastava, você organizou seus números e deu um passo silencioso à frente.',
      },
    ],
  },

  // ==========================================
  // 4. FINANÇAS, INVESTIMENTOS, NEGÓCIOS & BENS
  // ==========================================
  {
    id: 'evt_market_panic',
    title: 'Pânico nas Notícias Financeiras',
    category: 'finance',
    minAge: 19,
    condition: (state) =>
      state.investments.stocks.currentValue + state.investments.crypto.currentValue >= 5000,
    description:
      'Uma onda de pessimismo derrubou os mercados nesta semana. Grupos de mensagens estão em pânico vendendo tudo, enquanto analistas experientes falam em "oportunidade de compra para quem tem estômago".',
    choices: [
      {
        id: 'c_buy_dip',
        label: 'Aportar mais na baixa e segurar firme',
        hint: 'Requer $ 3.000 · +6 Finanças · +10% valorização estratégica futura',
        requirements: { minCash: 3000 },
        effects: {
          cash: -3000,
          skills: { finance: 6 },
          mind: -4,
          plantEcho: {
            tag: 'bought_the_dip',
            title: 'Sangue Frio na Queda',
            summary: 'Você comprou ativos enquanto o mercado inteiro entrava em pânico.',
            category: 'finance',
          },
        },
        outcomeText:
          'Foi desconfortável clicar em comprar vendo tudo vermelho — mas disciplina financeira se prova exatamente nesses dias.',
      },
      {
        id: 'c_hold_calm',
        label: 'Não mexer em nada e fechar o app da corretora',
        hint: '+6 Mente · +3 Finanças',
        effects: {
          mind: 6,
          skills: { finance: 3 },
        },
        outcomeText:
          'Você resistiu ao impulso de vender no fundo. Às vezes, a melhor jogada nos investimentos é não fazer nada.',
      },
    ],
  },
  {
    id: 'echo_bought_dip_payoff',
    title: 'A Virada do Mercado',
    category: 'echo',
    requiredEchoTag: 'bought_the_dip',
    minEchoAgeDiff: 2,
    echoOriginBanner: (state) => {
      const e = findEcho(state, 'bought_the_dip');
      return e ? `Eco dos ${e.originAge} anos: ${e.summary}` : undefined;
    },
    description:
      'O ciclo virou com força e os ativos que você acumulou na baixa dispararam. Seu ganho realizado chama atenção e consolida seu patrimônio.',
    choices: [
      {
        id: 'c_take_profits',
        label: 'Realizar parte do lucro e celebrar a disciplina',
        hint: '+$ 9.500 · +8 Mente · +5 Finanças',
        effects: {
          cash: 9500,
          mind: 8,
          skills: { finance: 5 },
          resolveEchoTag: {
            tag: 'bought_the_dip',
            resolutionNote: 'A compra na baixa rendeu um lucro expressivo anos depois.',
          },
        },
        outcomeText:
          'O lucro caiu na conta como recompensa direta por ter mantido a cabeça fria quando todos correram.',
      },
    ],
  },
  {
    id: 'evt_friend_needs_loan',
    title: 'Pedido de Ajuda Urgente',
    category: 'finance',
    minAge: 20,
    condition: (state) => state.cash >= 6000,
    description:
      'Um amigo próximo liga constrangido: o pequeno negócio dele enfrentou um calote e ele precisa de $ 5.000 para não fechar as portas neste trimestre. "Eu te pago assim que respirar, juro."',
    choices: [
      {
        id: 'c_lend_money',
        label: 'Emprestar $ 5.000 sem cobrar juros',
        hint: '-$ 5.000 · +8 Reputação · +6 Mente · Planta Eco',
        requirements: { minCash: 5000 },
        effects: {
          cash: -5000,
          reputation: 8,
          mind: 6,
          plantEcho: {
            tag: 'helped_friend_cash',
            title: 'Mão Estendida na Crise',
            summary: 'Você emprestou $ 5.000 a um amigo quando ele estava prestes a quebrar.',
            category: 'finance',
          },
          addTrait: 'Generoso',
        },
        outcomeText:
          'Você fez a transferência sabendo do risco. A gratidão na voz dele foi genuína — o tempo dirá como isso volta.',
      },
      {
        id: 'c_refuse_loan',
        label: 'Explicar que não mistura dinheiro com amizade',
        hint: 'Preserva o caixa · -4 Reputação',
        effects: {
          reputation: -4,
          skills: { finance: 2 },
        },
        outcomeText:
          'Ele disse que entendia, embora a conversa tenha esfriado. Seu caixa seguiu protegido.',
      },
    ],
  },
  {
    id: 'evt_business_expansion',
    title: 'Proposta de Cliente Corporativo',
    category: 'business',
    minAge: 19,
    condition: (state) => state.businesses.length > 0,
    description:
      'Uma empresa média da cidade gostou do trabalho do seu negócio e quer fechar um contrato trimestral grande — mas exige entrega rápida e um investimento inicial em estrutura.',
    choices: [
      {
        id: 'c_invest_contract',
        label: 'Investir $ 6.000 na estrutura e fechar o contrato',
        hint: '-$ 6.000 agora · +$ 15.000 de retorno no trimestre · -10 Energia',
        requirements: { minCash: 6000 },
        effects: {
          cash: -6000,
          businessProfitBonus: 15000,
          energy: -10,
          reputation: 8,
          skills: { finance: 4, communication: 3 },
        },
        outcomeText:
          'A operação trabalhou no limite, mas a entrega impressionou o cliente e reforçou o caixa da sua empresa.',
      },
      {
        id: 'c_pass_contract',
        label: 'Recusar para não sobrecarregar a operação atual',
        hint: '+6 Mente · Operação estável',
        effects: {
          mind: 6,
        },
        outcomeText:
          'Você manteve o ritmo saudável da equipe e evitou o risco de prometer além do que podia entregar.',
      },
    ],
  },
  {
    id: 'evt_vehicle_repair',
    title: 'Imprevisto no Veículo',
    category: 'lifestyle',
    minAge: 18,
    condition: (state) => state.vehicles.length > 0,
    description:
      'Uma luz de alerta acendeu no painel do seu veículo no meio da semana. O mecânico avisa que o reparo completo custa $ 2.200, mas existe um "jeitinho" mais barato que pode não durar.',
    choices: [
      {
        id: 'c_proper_repair',
        label: 'Fazer o reparo completo com peças originais',
        hint: '-$ 2.200 · +4 Mente · Sem dor de cabeça',
        effects: {
          cash: -2200,
          mind: 4,
        },
        outcomeText:
          'Doeu no bolso, mas o carro saiu impecável e confiável para os próximos anos.',
      },
      {
        id: 'c_cheap_fix',
        label: 'Fazer o remendo barato e torcer para aguentar',
        hint: '-$ 700 · -4 Mente · +2 Prática',
        effects: {
          cash: -700,
          mind: -4,
          skills: { craft: 2 },
        },
        outcomeText:
          'Você economizou por agora, mas cada barulho estranho no motor te deixa em alerta.',
      },
    ],
  },
  {
    id: 'evt_burnout_alarm',
    title: 'O Corpo Pede Pausa',
    category: 'lifestyle',
    minAge: 18,
    condition: (state) => state.mind <= 42 || state.health <= 42,
    description:
      'Insônia, irritação constante e falta de foco. Você vem empurrando os próprios limites há meses e um médico amigo avisa sem rodeios: se não desacelerar agora, o esgotamento vai te parar à força.',
    choices: [
      {
        id: 'c_real_break',
        label: 'Investir em terapia, exames e desacelerar o trimestre',
        hint: '-$ 1.800 · +20 Mente · +16 Saúde · +15 Energia',
        effects: {
          cash: -1800,
          mind: 20,
          health: 16,
          energy: 15,
        },
        outcomeText:
          'Você pisou no freio a tempo. Em poucas semanas, o sono voltou ao normal e sua clareza mental dobrou.',
      },
      {
        id: 'c_push_through',
        label: 'Ignorar o aviso e continuar no ritmo máximo',
        hint: '-12 Saúde · -10 Mente · +4 Finanças/Carreira',
        effects: {
          health: -12,
          mind: -10,
          skills: { finance: 4 },
          addTrait: 'Workaholic',
        },
        outcomeText:
          'Você manteve a produtividade na marra, mas seu corpo claramente anotou a dívida.',
      },
    ],
  },
  {
    id: 'evt_networking_dinner',
    title: 'Convite para Jantar de Alto Nível',
    category: 'career',
    minAge: 21,
    condition: (state) => state.reputation >= 35 || state.skills.communication >= 30,
    description:
      'Um conhecido do setor te convida para um jantar fechado com empreendedores, gestores e investidores da cidade. O restaurante é caro, mas a mesa vale ouro em contatos.',
    choices: [
      {
        id: 'c_go_dinner',
        label: 'Comparecer e construir alianças estratégicas',
        hint: '-$ 1.200 · +12 Reputação · +5 Comunicação · +4 Finanças',
        requirements: { minCash: 1200 },
        effects: {
          cash: -1200,
          reputation: 12,
          skills: { communication: 5, finance: 4 },
        },
        outcomeText:
          'Você saiu do jantar com três contatos influentes no celular e uma visão muito mais clara de como o dinheiro se move na cidade.',
      },
      {
        id: 'c_skip_dinner',
        label: 'Recusar e economizar o valor',
        hint: '+4 Energia · Sem gasto',
        effects: {
          energy: 4,
        },
        outcomeText:
          'Você ficou em casa descansando. Economizou dinheiro, mas ficou pensando nas conversas que perdeu.',
      },
    ],
  },
  {
    id: 'evt_side_project_viral',
    title: 'Projeto Paralelo Ganha Tração',
    category: 'career',
    minAge: 18,
    condition: (state) => state.skills.tech >= 25 || state.skills.creativity >= 25,
    description:
      'Uma ideia que você publicou despretensiosamente na internet viralizou durante o fim de semana. Pessoas estão perguntando se podem pagar por uma versão completa ou consultoria.',
    choices: [
      {
        id: 'c_monetize_project',
        label: 'Lançar uma versão paga rapidamente',
        hint: '+$ 7.500 · -10 Energia · +5 Criatividade · +4 Finanças',
        effects: {
          cash: 7500,
          energy: -10,
          reputation: 7,
          skills: { creativity: 5, finance: 4 },
        },
        outcomeText:
          'As primeiras vendas caíram enquanto você dormia — uma prova real do valor das habilidades que você construiu.',
      },
      {
        id: 'c_keep_free_portfolio',
        label: 'Deixar gratuito para fortalecer seu portfólio e nome',
        hint: '+14 Reputação · +6 Tech/Criatividade · +6 Mente',
        effects: {
          reputation: 14,
          mind: 6,
          skills: { tech: 4, creativity: 4 },
        },
        outcomeText:
          'O projeto virou referência no seu portfólio e começou a atrair recrutadores e convites de alto nível.',
      },
    ],
  },
  {
    id: 'evt_health_habit',
    title: 'Desafio de Rotina Saudável',
    category: 'lifestyle',
    minAge: 18,
    description:
      'Um grupo de corrida e treino funcional abriu perto da sua casa. A mensalidade trimestral custa $ 650, mas promete transformar sua disposição.',
    choices: [
      {
        id: 'c_join_fitness',
        label: 'Entrar no grupo e manter constância',
        hint: '-$ 650 · +14 Saúde · +10 Mente · +8 Energia',
        requirements: { minCash: 650 },
        effects: {
          cash: -650,
          health: 14,
          mind: 10,
          energy: 8,
        },
        outcomeText:
          'Depois das primeiras semanas difíceis, o treino virou sua válvula de escape favorita contra o estresse da cidade.',
      },
      {
        id: 'c_walk_alone',
        label: 'Fazer caminhadas gratuitas no parque por conta própria',
        hint: 'Grátis · +6 Saúde · +5 Mente',
        effects: {
          health: 6,
          mind: 5,
        },
        outcomeText:
          'Simples, gratuito e constante. Já fez diferença na sua semana.',
      },
    ],
  },
];
