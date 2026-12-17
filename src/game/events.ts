import type { GameEvent, GameState } from './types';

function findEcho(state: GameState, tag: string) {
  return state.echoes.find((e) => e.tag === tag);
}

export const GAME_EVENTS: GameEvent[] = [
  // ==========================================
  // 1. ADOLESCÊNCIA (16–18) & SEMENTES DE ECO
  // ==========================================
  {
    id: 'evt_lucas_exam',
    title: 'A Proposta de Lucas',
    category: 'dilemma',
    minAge: 16,
    maxAge: 17,
    description:
      'Faltam duas semanas para os exames finais. Lucas, seu melhor amigo, conseguiu o gabarito vazado de Matemática. "Ninguém vai descobrir. A gente garante a nota e respira."',
    choices: [
      {
        id: 'c_study_together',
        label: 'Recusar e propor virar noites estudando juntos',
        hint: '-14 Energia · +5 Lógica & Tech · +15 Confiança com Lucas · Planta Eco',
        requirements: { minEnergy: 20 },
        effects: {
          energy: -14,
          skills: { tech: 5, communication: 2 },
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
            summary: 'Você recusou o gabarito vazado e ajudou Lucas a passar por mérito.',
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
        hint: '+8 Mente · +3 Lógica · Planta Eco de risco ético',
        effects: {
          mind: 8,
          skills: { tech: 3 },
          npcAffinityDelta: {
            roleOrId: 'npc_lucas',
            affinity: 6,
            trust: -4,
            memory: 'Topou usar o gabarito vazado comigo.',
          },
          plantEcho: {
            tag: 'lucas_cheated',
            title: 'Atalho nos Exames Finais',
            summary: 'Você aceitou o gabarito vazado e se acostumou a contornar regras.',
            category: 'ethics',
          },
          addTrait: 'Pragmático',
        },
        outcomeText:
          'Você tirou uma nota excelente sem esforço. O alívio foi imediato, mas uma semente silenciosa ficou plantada.',
      },
      {
        id: 'c_report_lucas',
        label: 'Denunciar o vazamento anonimamente à direção',
        hint: '+8 Reputação · Rompe confiança com Lucas · Planta Eco',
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
            summary: 'A prova foi anulada e Lucas foi suspenso. Ele sempre desconfiou de você.',
            category: 'relationship',
          },
        },
        outcomeText:
          'A coordenação cancelou o exame. Sua consciência ficou limpa, mas Lucas nunca mais olhou para você do mesmo jeito.',
      },
    ],
  },
  {
    id: 'evt_first_hustle',
    title: 'Bico de Fim de Semana no Bairro',
    category: 'career',
    minAge: 16,
    maxAge: 18,
    description:
      'O dono de uma pequena loja perto de casa precisa de ajuda no estoque e caixa durante os fins de semana deste mês. Paga $520 no total, mas vai cansar bastante.',
    choices: [
      {
        id: 'c_take_hustle',
        label: 'Aceitar e guardar o dinheiro',
        hint: '+$520 · -15 Energia · +4 Comunicação · +3 Finanças',
        effects: {
          cash: 520,
          energy: -15,
          skills: { communication: 4, finance: 3 },
          plantEcho: {
            tag: 'hustler_early',
            title: 'Independência Precoce',
            summary: 'Começou a ganhar o próprio dinheiro ainda na adolescência.',
            category: 'career',
          },
          addTrait: 'Disciplinado',
        },
        outcomeText:
          'Seus fins de semana sumiram, mas ver o dinheiro ganho com seu próprio suor mudou sua visão de mundo.',
      },
      {
        id: 'c_focus_study',
        label: 'Recusar para focar nos estudos',
        hint: '+5 Lógica & Tech · +4 Criatividade · +6 Mente',
        effects: {
          mind: 6,
          skills: { tech: 5, creativity: 4 },
        },
        outcomeText:
          'Você manteve o bolso apertado, mas ganhou semanas de vantagem no preparo para o futuro.',
      },
    ],
  },
  {
    id: 'evt_school_party',
    title: 'Festa Sem Supervisão',
    category: 'lifestyle',
    minAge: 16,
    maxAge: 18,
    description:
      'Um colega popular está dando uma festa grande enquanto os pais viajaram. Todo mundo da sua turma vai, mas você tem provas importantes e sabe que costuma dar problema.',
    choices: [
      {
        id: 'c_go_party',
        label: 'Ir à festa e socializar',
        hint: '-$80 · +12 Mente · +4 Comunicação · -12 Energia',
        effects: {
          cash: -80,
          mind: 12,
          energy: -12,
          reputation: 4,
          skills: { communication: 4 },
        },
        outcomeText:
          'A noite foi memorável e você fez novas amizades, mesmo acordando acabado no dia seguinte.',
      },
      {
        id: 'c_stay_home',
        label: 'Ficar em casa estudando e descansando',
        hint: '+12 Energia · +4 Finanças/Tech',
        effects: {
          energy: 12,
          skills: { tech: 2, finance: 2 },
        },
        outcomeText:
          'Você perdeu a fofoca da segunda-feira, mas começou a semana descansado e adiantado.',
      },
    ],
  },
  {
    id: 'evt_family_expectation',
    title: 'Conversa Séria na Mesa de Jantar',
    category: 'relationship',
    minAge: 17,
    maxAge: 19,
    description:
      'Sua mãe coloca as contas da casa na mesa e pergunta qual é o seu plano real. Ela quer que você escolha um caminho estável em vez de arriscar.',
    choices: [
      {
        id: 'c_promise_safe',
        label: 'Ouvir o conselho e prometer estabilidade',
        hint: '+$650 de apoio · +12 Afinidade Família · +6 Mente',
        effects: {
          cash: 650,
          mind: 6,
          npcAffinityDelta: {
            roleOrId: 'npc_mom',
            affinity: 12,
            trust: 10,
            memory: 'Ouviu meu conselho sobre construir uma base segura.',
          },
        },
        outcomeText:
          'Ela suspira aliviada e decide ajudar com uma pequena reserva para seus próximos passos.',
      },
      {
        id: 'c_assert_own_path',
        label: 'Deixar claro que vai trilhar o próprio caminho',
        hint: '-8 Afinidade Família · +6 Reputação · +4 Finanças · Planta Eco',
        effects: {
          reputation: 6,
          skills: { finance: 4, communication: 3 },
          npcAffinityDelta: {
            roleOrId: 'npc_mom',
            affinity: -8,
            trust: 2,
            memory: 'Decidiu seguir o próprio caminho com independência.',
          },
          plantEcho: {
            tag: 'independent_spirit',
            title: 'Voto de Autonomia',
            summary: 'Assumiu responsabilidade total pelas próprias escolhas desde jovem.',
            category: 'lifestyle',
          },
          addTrait: 'Audacioso',
        },
        outcomeText:
          'O clima pesou no jantar, mas você saiu da mesa sabendo que o volante da sua vida é seu.',
      },
    ],
  },

  // ==========================================
  // 2. RETORNOS DE EFEITO BORBOLETA (ECOS)
  // ==========================================
  {
    id: 'echo_lucas_agency',
    title: 'O Convite Inesperado de Lucas',
    category: 'echo',
    requiredEchoTag: 'lucas_loyal',
    minEchoDaysDiff: 360,
    echoOriginBanner: (state) => {
      const e = findEcho(state, 'lucas_loyal');
      return e ? `Eco dos ${e.originAge} anos: ${e.summary}` : undefined;
    },
    description:
      'Lucas te chama para um café. A pequena consultoria que ele abriu cresceu rápido. "Lembra quando você não me deixou colar? Nunca confiei em ninguém como confio em você. Entra nesse projeto comigo."',
    choices: [
      {
        id: 'c_accept_partner',
        label: 'Entrar no projeto e faturar a comissão',
        hint: '+$4.800 · +10 Reputação · +5 Finanças & Gestão',
        effects: {
          cash: 4800,
          reputation: 10,
          skills: { finance: 5, communication: 4 },
          npcAffinityDelta: {
            roleOrId: 'npc_lucas',
            affinity: 15,
            trust: 15,
            memory: 'Fechamos um projeto de sucesso graças à confiança de anos.',
          },
          resolveEchoTag: {
            tag: 'lucas_loyal',
            resolutionNote: 'A lealdade na escola rendeu uma parceria lucrativa.',
          },
        },
        outcomeText:
          'A parceria fluiu com naturalidade. O projeto foi um sucesso e seu nome ganhou força no mercado.',
      },
      {
        id: 'c_refer_contacts',
        label: 'Indicar contatos e manter foco na sua rotina',
        hint: '+$1.400 · +8 Mente · +10 Confiança',
        effects: {
          cash: 1400,
          mind: 8,
          reputation: 6,
          resolveEchoTag: {
            tag: 'lucas_loyal',
            resolutionNote: 'Manteve a amizade forte e ganhou comissão pela indicação.',
          },
        },
        outcomeText:
          'Lucas respeitou seu momento e fez questão de te pagar uma comissão justa pela indicação.',
      },
    ],
  },
  {
    id: 'echo_lucas_rival',
    title: 'Reencontro Amargo em Evento',
    category: 'echo',
    requiredEchoTag: 'lucas_reported',
    minEchoDaysDiff: 360,
    echoOriginBanner: (state) => {
      const e = findEcho(state, 'lucas_reported');
      return e ? `Eco dos ${e.originAge} anos: ${e.summary}` : undefined;
    },
    description:
      'Em um evento profissional, você dá de cara com Lucas. Ele solta um comentário ácido na frente de pessoas importantes sobre "gente que entrega amigos pelas costas".',
    choices: [
      {
        id: 'c_handle_calm',
        label: 'Manter a elegância e virar o jogo com postura',
        hint: 'Requer Comunicação ≥ 30 · +10 Reputação · -6 Mente',
        requirements: { minSkill: { key: 'communication', value: 30 } },
        effects: {
          reputation: 10,
          mind: -6,
          resolveEchoTag: {
            tag: 'lucas_reported',
            resolutionNote: 'Neutralizou a provocação de Lucas em público com maturidade.',
          },
        },
        outcomeText:
          'Sua calma fez o comentário de Lucas parecer mesquinho. Dois gestores elogiaram sua postura depois.',
      },
      {
        id: 'c_confront_private',
        label: 'Chamá-lo de canto e resolver o passado',
        hint: '-8 Mente · Encerra a rivalidade antiga',
        effects: {
          mind: -8,
          npcAffinityDelta: {
            roleOrId: 'npc_lucas',
            affinity: 20,
            trust: 15,
            memory: 'Conversamos frente a frente e colocamos um ponto final.',
          },
          resolveEchoTag: {
            tag: 'lucas_reported',
            resolutionNote: 'Encarou Lucas anos depois e encerrou a mágoa antiga.',
          },
        },
        outcomeText:
          'A conversa foi dura, mas necessária. O peso daquele episódio finalmente ficou no passado.',
      },
    ],
  },
  {
    id: 'echo_cheating_audit',
    title: 'A Tentação do Atalho Adulto',
    category: 'echo',
    requiredEchoTag: 'lucas_cheated',
    minEchoDaysDiff: 300,
    echoOriginBanner: (state) => {
      const e = findEcho(state, 'lucas_cheated');
      return e ? `Eco dos ${e.originAge} anos: ${e.summary}` : undefined;
    },
    description:
      'Você encontra uma brecha nos relatórios que permitiria inflar seus números e receber um bônus de $3.800 sem ninguém notar de imediato.',
    choices: [
      {
        id: 'c_break_pattern',
        label: 'Quebrar o padrão e entregar os números reais',
        hint: '+10 Reputação · +8 Mente · Encerra ciclo de atalhos',
        effects: {
          reputation: 10,
          mind: 8,
          addTrait: 'Íntegro',
          resolveEchoTag: {
            tag: 'lucas_cheated',
            resolutionNote: 'Recusou repetir os atalhos da escola na vida adulta.',
          },
        },
        outcomeText:
          'Você entregou o relatório transparente. O dinheiro rápido não veio, mas você dormiu tranquilo.',
      },
      {
        id: 'c_take_shortcut_again',
        label: 'Usar a brecha e embolsar o bônus',
        hint: '+$3.800 · -6 Mente · Planta Eco de auditoria',
        effects: {
          cash: 3800,
          mind: -6,
          plantEcho: {
            tag: 'corporate_fraud',
            title: 'Relatório Maquiado',
            summary: 'Você manipulou métricas profissionais por um bônus rápido.',
            category: 'ethics',
          },
          resolveEchoTag: {
            tag: 'lucas_cheated',
            resolutionNote: 'O velho hábito dos atalhos voltou no ambiente profissional.',
          },
        },
        outcomeText:
          'O bônus caiu na conta sem perguntas. Por enquanto. O rastro ficou registrado no sistema.',
      },
    ],
  },
  {
    id: 'echo_fraud_caught',
    title: 'Auditoria Externa Inesperada',
    category: 'echo',
    requiredEchoTag: 'corporate_fraud',
    minEchoDaysDiff: 210,
    echoOriginBanner: (state) => {
      const e = findEcho(state, 'corporate_fraud');
      return e ? `Eco dos ${e.originAge} anos: ${e.summary}` : undefined;
    },
    description:
      'Uma auditoria externa encontrou a inconsistência nos relatórios que você assinou. O jurídico exige devolução e multa para encerrar o caso em sigilo.',
    choices: [
      {
        id: 'c_pay_settlement',
        label: 'Pagar acordo confidencial para preservar seu nome',
        hint: '-$6.500 · -12 Reputação · -10 Mente',
        effects: {
          cash: -6500,
          reputation: -12,
          mind: -10,
          resolveEchoTag: {
            tag: 'corporate_fraud',
            resolutionNote: 'A auditoria descobriu o erro e custou caro no caixa e na imagem.',
          },
        },
        outcomeText:
          'O acordo evitou processo público, mas drenou sua reserva financeira.',
      },
      {
        id: 'c_face_publicly',
        label: 'Assumir o erro e devolver apenas o valor original',
        hint: '-$3.800 · -22 Reputação · Alívio moral',
        effects: {
          cash: -3800,
          reputation: -22,
          mind: -4,
          resolveEchoTag: {
            tag: 'corporate_fraud',
            resolutionNote: 'Assumiu o erro publicamente e arcou com a queda de reputação.',
          },
        },
        outcomeText:
          'Sua imagem no setor sofreu um baque forte, mas você encerrou o assunto de vez.',
      },
    ],
  },
  {
    id: 'echo_friend_loan_return',
    title: 'Gratidão Paga com Juros',
    category: 'echo',
    requiredEchoTag: 'helped_friend_cash',
    minEchoDaysDiff: 240,
    echoOriginBanner: (state) => {
      const e = findEcho(state, 'helped_friend_cash');
      return e ? `Eco dos ${e.originAge} anos: ${e.summary}` : undefined;
    },
    description:
      'O amigo que você ajudou financeiramente conseguiu reerguer o negócio e faz questão de devolver o dinheiro corrigido — além de te apresentar a novos contatos.',
    choices: [
      {
        id: 'c_accept_return',
        label: 'Receber o valor corrigido e comemorar',
        hint: '+$3.600 · +10 Mente · +8 Reputação',
        effects: {
          cash: 3600,
          mind: 10,
          reputation: 8,
          resolveEchoTag: {
            tag: 'helped_friend_cash',
            resolutionNote: 'A confiança na hora difícil voltou multiplicada.',
          },
        },
        outcomeText:
          'Ver lealdade sendo retribuída na vida real renova sua confiança nas pessoas.',
      },
    ],
  },

  // ==========================================
  // 3. CARREIRA & TRABALHO
  // ==========================================
  {
    id: 'evt_toxic_boss',
    title: 'Chefe Levando o Crédito',
    category: 'career',
    minAge: 18,
    condition: (state) => !!state.currentJobId,
    description:
      'Você passou semanas resolvendo um problema difícil no trabalho, mas na reunião geral seu gestor apresenta a solução como se fosse ideia dele.',
    choices: [
      {
        id: 'c_expose_politely',
        label: 'Entrar na conversa com detalhes técnicos que só o autor saberia',
        hint: 'Requer Comunicação ≥ 24 · +10 Reputação · +4 Comunicação',
        requirements: { minSkill: { key: 'communication', value: 24 } },
        effects: {
          reputation: 10,
          skills: { communication: 4 },
          mind: 4,
        },
        outcomeText:
          'Sem levantar a voz, você explicou cada detalhe do projeto. A sala inteira entendeu quem realmente fez o trabalho.',
      },
      {
        id: 'c_stay_silent',
        label: 'Engolir em seco para evitar conflito direto',
        hint: '-10 Mente · Sem atrito imediato',
        effects: {
          mind: -10,
        },
        outcomeText:
          'Você evitou uma briga, mas passou o resto da semana remoendo a injustiça.',
      },
    ],
  },
  {
    id: 'evt_urgent_project',
    title: 'Entrega de Emergência no Fim de Semana',
    category: 'career',
    minAge: 17,
    condition: (state) => !!state.currentJobId,
    description:
      'Um cliente grande pediu mudanças urgentes na sexta às 18h. A empresa oferece $750 de bônus para quem segurar o rojão no sábado e domingo.',
    choices: [
      {
        id: 'c_save_weekend',
        label: 'Aceitar o plantão e garantir o bônus',
        hint: '+$750 · -22 Energia · -8 Mente · +6 Reputação',
        requirements: { minEnergy: 25 },
        effects: {
          cash: 750,
          energy: -22,
          mind: -8,
          reputation: 6,
          addTrait: 'Workaholic',
        },
        outcomeText:
          'Você terminou domingo à noite exausto, mas o dinheiro extra e os elogios caíram muito bem.',
      },
      {
        id: 'c_protect_weekend',
        label: 'Recusar educadamente e preservar seu descanso',
        hint: '+12 Energia · +10 Mente · -2 Reputação',
        effects: {
          energy: 12,
          mind: 10,
          reputation: -2,
        },
        outcomeText:
          'Você colocou limites saudáveis e voltou na segunda-feira com a cabeça limpa.',
      },
    ],
  },
  {
    id: 'evt_freelance_rush',
    title: 'Pedido de Freelance Relâmpago',
    category: 'career',
    minAge: 17,
    condition: (state) => state.skills.tech >= 18 || state.skills.creativity >= 18 || state.skills.craft >= 18,
    description:
      'Um pequeno empresário da cidade precisa de um serviço rápido na sua área e paga $900 na hora se você entregar até o fim da semana.',
    choices: [
      {
        id: 'c_do_freela',
        label: 'Aceitar e entregar em ritmo intenso',
        hint: '+$900 · -18 Energia · +3 Habilidade · +4 Reputação',
        requirements: { minEnergy: 22 },
        effects: {
          cash: 900,
          energy: -18,
          reputation: 4,
          skills: { tech: 2, creativity: 2, craft: 2 },
        },
        outcomeText:
          'Entrega aprovada de primeira e pagamento caindo na conta no mesmo dia.',
      },
      {
        id: 'c_skip_freela',
        label: 'Recusar por falta de tempo',
        hint: '+5 Energia · Sem ganho',
        effects: {
          energy: 5,
        },
        outcomeText:
          'Você preferiu não se sobrecarregar esta semana.',
      },
    ],
  },

  // ==========================================
  // 4. FINANÇAS, CONTAS & GOLPES REALISTAS
  // ==========================================
  {
    id: 'evt_pyramid_scam',
    title: 'Convite de "Renda Garantida de 15% ao Mês"',
    category: 'finance',
    minAge: 18,
    condition: (state) => state.cash >= 1500,
    description:
      'Um conhecido distante aparece com fotos de carros importados oferecendo vaga em um "clube privado de arbitragem" que promete 15% ao mês garantido se você entrar com $2.000.',
    choices: [
      {
        id: 'c_spot_scam',
        label: 'Recusar na hora — claramente tem cara de pirâmide',
        hint: '+4 Finanças & Gestão · Protege seu dinheiro',
        effects: {
          skills: { finance: 4 },
          mind: 3,
        },
        outcomeText:
          'Meses depois você vê nos noticiários que o esquema quebrou levando o dinheiro de centenas de pessoas. Ainda bem que você não caiu.',
      },
      {
        id: 'c_fall_for_scam',
        label: 'Arriscar $2.000 esperando multiplicar rápido',
        hint: '-$2.000 · -15 Mente · Lição cara de educação financeira',
        requirements: { minCash: 2000 },
        effects: {
          cash: -2000,
          mind: -15,
          skills: { finance: 2 },
        },
        outcomeText:
          'No primeiro mês os saques travaram e o grupo sumiu do mapa. Você perdeu o dinheiro — mas nunca mais esquece a regra de ouro do risco.',
      },
    ],
  },
  {
    id: 'evt_unexpected_bill',
    title: 'Emergência Doméstica / Celular Quebrado',
    category: 'finance',
    minAge: 16,
    description:
      'Seu celular caiu no chão e a tela morreu completamente — e você precisa dele para trabalho, estudos e banco. Consertar custa $420; um aparelho básico novo sai por $950.',
    choices: [
      {
        id: 'c_repair_phone',
        label: 'Trocar a tela na assistência ($420)',
        hint: '-$420 · Resolve rápido',
        effects: {
          cash: -420,
          mind: -2,
        },
        outcomeText:
          'Imprevisto chato, mas o conserto resolveu sem estourar o mês.',
      },
      {
        id: 'c_buy_new_phone',
        label: 'Aproveitar e comprar um aparelho novo ($950)',
        hint: '-$950 · +6 Mente · +2 Reputação',
        requirements: { minCash: 950 },
        effects: {
          cash: -950,
          mind: 6,
          reputation: 2,
        },
        outcomeText:
          'Pesou no orçamento, mas o aparelho novo agiliza muito sua rotina.',
      },
    ],
  },
  {
    id: 'evt_friend_needs_loan',
    title: 'Amigo em Apuros Financeiros',
    category: 'finance',
    minAge: 19,
    condition: (state) => state.cash >= 2500,
    description:
      'Um amigo próximo liga desesperado: atrasou duas contas essenciais e precisa de $2.000 emprestados para não perder o ponto comercial.',
    choices: [
      {
        id: 'c_lend_money',
        label: 'Emprestar $2.000 sem juros',
        hint: '-$2.000 · +8 Reputação · +6 Mente · Planta Eco',
        requirements: { minCash: 2000 },
        effects: {
          cash: -2000,
          reputation: 8,
          mind: 6,
          plantEcho: {
            tag: 'helped_friend_cash',
            title: 'Mão Estendida na Crise',
            summary: 'Emprestou $2.000 a um amigo quando ele estava prestes a quebrar.',
            category: 'finance',
          },
          addTrait: 'Generoso',
        },
        outcomeText:
          'Você fez a transferência sabendo do risco. A gratidão na voz dele foi genuína.',
      },
      {
        id: 'c_refuse_loan',
        label: 'Explicar que não mistura dinheiro e amizade',
        hint: 'Preserva seu caixa · -3 Reputação',
        effects: {
          reputation: -3,
          skills: { finance: 2 },
        },
        outcomeText:
          'O clima esfriou um pouco, mas sua reserva continuou protegida.',
      },
    ],
  },
  {
    id: 'evt_market_panic',
    title: 'Queda Brusca na Bolsa',
    category: 'finance',
    minAge: 18,
    condition: (state) =>
      state.investments.stocks.currentValue + state.investments.crypto.currentValue >= 2000,
    description:
      'Notícias negativas derrubaram os ativos de risco hoje. Grupos inteiros estão entrando em pânico vendendo no prejuízo.',
    choices: [
      {
        id: 'c_buy_dip',
        label: 'Aproveitar o pânico e aportar $1.500 na baixa',
        hint: '-$1.500 · +5 Finanças · Planta Eco de valorização',
        requirements: { minCash: 1500 },
        effects: {
          cash: -1500,
          skills: { finance: 5 },
          mind: -3,
          plantEcho: {
            tag: 'bought_the_dip',
            title: 'Sangue Frio na Queda',
            summary: 'Comprou ativos enquanto todos entravam em pânico.',
            category: 'finance',
          },
        },
        outcomeText:
          'Deu frio na barriga clicar em comprar no vermelho — mas disciplina se prova na crise.',
      },
      {
        id: 'c_hold_calm',
        label: 'Fechar o aplicativo e não mexer em nada',
        hint: '+6 Mente · +2 Finanças',
        effects: {
          mind: 6,
          skills: { finance: 2 },
        },
        outcomeText:
          'Você respirou fundo e evitou vender no pior momento.',
      },
    ],
  },
  {
    id: 'echo_bought_dip_payoff',
    title: 'A Virada do Mercado',
    category: 'echo',
    requiredEchoTag: 'bought_the_dip',
    minEchoDaysDiff: 180,
    echoOriginBanner: (state) => {
      const e = findEcho(state, 'bought_the_dip');
      return e ? `Eco dos ${e.originAge} anos: ${e.summary}` : undefined;
    },
    description:
      'Os ativos que você comprou naquela queda dispararam nos últimos meses. Chegou a hora de realizar um lucro sólido.',
    choices: [
      {
        id: 'c_take_profits',
        label: 'Realizar o lucro e transferir para conta',
        hint: '+$3.400 · +8 Mente · +4 Finanças',
        effects: {
          cash: 3400,
          mind: 8,
          skills: { finance: 4 },
          resolveEchoTag: {
            tag: 'bought_the_dip',
            resolutionNote: 'A compra na baixa rendeu um ótimo lucro meses depois.',
          },
        },
        outcomeText:
          'O lucro caiu na conta como recompensa pela sua paciência.',
      },
    ],
  },

  // ==========================================
  // 5. RELACIONAMENTOS, SOLTEIRÃO & AMANTES
  // ==========================================
  {
    id: 'evt_temptation_happy_hour',
    title: 'Química no Happy Hour',
    category: 'relationship',
    minAge: 19,
    condition: (state) =>
      state.npcs.some((n) => n.role === 'partner' || n.role === 'spouse') &&
      !state.npcs.some((n) => n.role === 'affair'),
    description:
      'Depois de um evento da cidade, alguém muito atraente que você conheceu na conversa sugere continuar a noite a sós em um bar reservado. Você tem compromisso em casa.',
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
          'Você voltou para casa de consciência leve e fortaleceu a relação.',
      },
      {
        id: 'c_cross_line',
        label: 'Aceitar o convite e cruzar a linha',
        hint: '-$220 · +8 Adrenalina · +26 Suspeita em casa · Planta Eco',
        effects: {
          cash: -220,
          mind: 6,
          npcAffinityDelta: {
            roleOrId: 'partner_or_spouse',
            suspicion: 26,
          },
          plantEcho: {
            tag: 'crossed_loyalty_line',
            title: 'Noite Secreta no Bar',
            summary: 'Cedeu à tentação fora do relacionamento em um evento.',
            category: 'relationship',
          },
        },
        outcomeText:
          'A noite foi intensa, mas voltar inventando desculpa sobre trânsito deixou um peso estranho no ar.',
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
      'Seu celular vibra na mesa com uma mensagem comprometedora do seu caso secreto. Seu(sua) parceiro(a) olha para a tela e pergunta com voz calma demais: "Quem te manda isso a essa hora?"',
    choices: [
      {
        id: 'c_lie_smoothly',
        label: 'Inventar uma desculpa fria de trabalho',
        hint: 'Requer Comunicação ≥ 28 · +16 Suspeita · -8 Mente',
        requirements: { minSkill: { key: 'communication', value: 28 } },
        effects: {
          mind: -8,
          npcAffinityDelta: {
            roleOrId: 'partner_or_spouse',
            suspicion: 16,
            trust: -6,
          },
        },
        outcomeText:
          'Você sustentou a mentira sem piscar, mas o silêncio depois do jantar disse que a dúvida continua viva.',
      },
      {
        id: 'c_get_defensive',
        label: 'Ficar na defensiva e mudar de assunto',
        hint: '+28 Suspeita · -15 Confiança · -10 Mente',
        effects: {
          mind: -10,
          npcAffinityDelta: {
            roleOrId: 'partner_or_spouse',
            suspicion: 28,
            trust: -15,
            affinity: -10,
          },
        },
        outcomeText:
          'Sua reação brusca entregou muito mais do que você gostaria.',
      },
    ],
  },
  {
    id: 'evt_couple_money_talk',
    title: 'DR Sobre Dinheiro e Tempo',
    category: 'relationship',
    minAge: 19,
    condition: (state) => state.npcs.some((n) => n.role === 'partner' || n.role === 'spouse'),
    description:
      'Seu(sua) parceiro(a) reclama que vocês mal passam tempo de qualidade juntos ultimamente por causa da correria de trabalho e contas.',
    choices: [
      {
        id: 'c_plan_special_night',
        label: 'Organizar um jantar especial e desligar o trabalho ($280)',
        hint: '-$280 · +14 Afinidade · +10 Mente',
        requirements: { minCash: 280 },
        effects: {
          cash: -280,
          mind: 10,
          npcAffinityDelta: {
            roleOrId: 'partner_or_spouse',
            affinity: 14,
            trust: 6,
            memory: 'Parou tudo para cuidar do nosso relacionamento.',
          },
        },
        outcomeText:
          'A noite trouxe de volta a leveza que estava faltando entre vocês.',
      },
      {
        id: 'c_explain_grind',
        label: 'Explicar que agora é hora de focar no futuro financeiro',
        hint: '-8 Afinidade · +3 Finanças · Sem gasto',
        effects: {
          skills: { finance: 3 },
          npcAffinityDelta: {
            roleOrId: 'partner_or_spouse',
            affinity: -8,
          },
        },
        outcomeText:
          'Ele(a) disse entender seus objetivos, mas a distância emocional aumentou um pouco.',
      },
    ],
  },
  {
    id: 'evt_single_freedom',
    title: 'Sexta de Liberdade Total',
    category: 'lifestyle',
    minAge: 18,
    condition: (state) => !state.npcs.some((n) => n.role === 'partner' || n.role === 'spouse'),
    description:
      'Solteiro(a) e sem compromissos no fim de semana: amigos chamam para um bar movimentado no centro, enquanto sua outra opção é descansar e organizar seus projetos.',
    choices: [
      {
        id: 'c_enjoy_night',
        label: 'Curtir a vida de solteiro(a) no centro',
        hint: '-$180 · +14 Mente · -10 Energia · +3 Comunicação',
        effects: {
          cash: -180,
          mind: 14,
          energy: -10,
          skills: { communication: 3 },
        },
        outcomeText:
          'Boas risadas, gente interessante e a sensação boa de não dever satisfação a ninguém.',
      },
      {
        id: 'c_solo_recharge',
        label: 'Ficar em casa, descansar e planejar as metas',
        hint: '+16 Energia · +6 Mente · +3 Finanças',
        effects: {
          energy: 16,
          mind: 6,
          skills: { finance: 3 },
        },
        outcomeText:
          'Fim de semana silencioso, barato e revigorante.',
      },
    ],
  },

  // ==========================================
  // 6. NEGÓCIOS, VEÍCULOS & SAÚDE
  // ==========================================
  {
    id: 'evt_business_big_client',
    title: 'Contrato Corporativo para Sua Empresa',
    category: 'business',
    minAge: 18,
    condition: (state) => state.businesses.length > 0,
    description:
      'Uma empresa da cidade quer fechar um pedido grande com seu negócio, exigindo $2.500 em insumos extras agora para faturar $6.200 na entrega.',
    choices: [
      {
        id: 'c_close_deal',
        label: 'Investir $2.500 e fechar o contrato (+$3.700 líquido)',
        hint: '+$3.700 líquido · -16 Energia · +8 Reputação',
        requirements: { minCash: 2500 },
        effects: {
          cash: 3700,
          energy: -16,
          reputation: 8,
          skills: { finance: 3, communication: 3 },
        },
        outcomeText:
          'A entrega foi puxada, mas o lucro e a reputação do seu negócio deram um salto.',
      },
      {
        id: 'c_skip_deal',
        label: 'Recusar para manter o caixa seguro',
        hint: '+6 Mente · Sem risco',
        effects: { mind: 6 },
        outcomeText:
          'Você manteve a operação tranquila e sem estresse.',
      },
    ],
  },
  {
    id: 'evt_vehicle_repair',
    title: 'Luz de Alerta no Painel do Veículo',
    category: 'lifestyle',
    minAge: 18,
    condition: (state) => state.vehicles.length > 0,
    description:
      'Seu veículo apresentou um barulho estranho na suspensão. O reparo completo custa $850; o quebra-galho sai por $260.',
    choices: [
      {
        id: 'c_proper_repair',
        label: 'Fazer manutenção completa ($850)',
        hint: '-$850 · +5 Mente · Sem dor de cabeça',
        effects: { cash: -850, mind: 5 },
        outcomeText:
          'Pesou no mês, mas o carro voltou a rodar macio e seguro.',
      },
      {
        id: 'c_cheap_fix',
        label: 'Fazer o remendo barato ($260)',
        hint: '-$260 · -4 Mente · +2 Prática',
        effects: { cash: -260, mind: -4, skills: { craft: 2 } },
        outcomeText:
          'Economizou por agora, mas cada lombada te deixa tenso.',
      },
    ],
  },
  {
    id: 'evt_burnout_alarm',
    title: 'Sinais de Esgotamento',
    category: 'lifestyle',
    minAge: 17,
    condition: (state) => state.mind <= 35 || state.health <= 35,
    description:
      'Insônia, dor de cabeça frequente e irritação. Seu corpo está avisando claramente que o ritmo atual não se sustenta.',
    choices: [
      {
        id: 'c_real_break',
        label: 'Tirar alguns dias de pausa e cuidar de si ($350)',
        hint: '-$350 · +24 Mente · +18 Saúde · +25 Energia',
        effects: { cash: -350, mind: 24, health: 18, energy: 25 },
        outcomeText:
          'Você desacelerou a tempo. O sono voltou e a cabeça clareou.',
      },
      {
        id: 'c_push_through',
        label: 'Ignorar e seguir no limite',
        hint: '-10 Saúde · -10 Mente · +2 Finanças',
        effects: { health: -10, mind: -10, skills: { finance: 2 } },
        outcomeText:
          'Você seguiu na marra, acumulando ainda mais desgaste.',
      },
    ],
  },
];
