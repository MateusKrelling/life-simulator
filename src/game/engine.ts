import {
  BUSINESSES,
  COURSES,
  DAILY_ACTIONS,
  DEGREES,
  JOBS,
  MONTH_NAMES,
  NPC_POOL,
  PROPERTIES,
  RENT_OPTIONS,
  VEHICLES,
} from './catalogs';
import { GAME_EVENTS } from './events';
import type {
  AssetClassId,
  BankTransaction,
  BusinessStrategy,
  EconomyPhase,
  EventChoice,
  GameEvent,
  GameState,
  HousingStatus,
  MonthlyBalanceBreakdown,
  Npc,
  OwnedBusiness,
  OwnedProperty,
  OwnedVehicle,
  SkillKey,
  TimelineEntry,
} from './types';

const clamp = (val: number, min = 0, max = 100) => Math.max(min, Math.min(max, Math.round(val)));

let uidCounter = 1;
const uid = (prefix: string) => `${prefix}_${Date.now()}_${uidCounter++}`;

export function formatDate(day: number, month: number, year: number): string {
  return `${String(day).padStart(2, '0')} ${MONTH_NAMES[month - 1]} ${year}`;
}

export function calculateNetWorth(state: GameState): number {
  const investmentsTotal = Object.values(state.investments).reduce((s, p) => s + p.currentValue, 0);
  const propertiesEquity = state.properties.reduce((s, p) => s + (p.currentValue - p.mortgageRemaining), 0);
  const vehiclesTotal = state.vehicles.reduce((s, v) => s + v.currentValue, 0);
  const businessesTotal = state.businesses.reduce((s, b) => s + b.valuation, 0);
  return Math.round(
    state.cash + investmentsTotal + propertiesEquity + vehiclesTotal + businessesTotal - state.debt - state.studentDebt
  );
}

/**
 * Calcula a previsão transparente de todas as Entradas e Contas a Pagar do mês!
 */
export function getMonthlyBalanceBreakdown(state: GameState): MonthlyBalanceBreakdown {
  const incomes: { label: string; amount: number }[] = [];
  const bills: { label: string; amount: number }[] = [];

  const job = JOBS.find((j) => j.id === state.currentJobId);
  if (job) {
    const sal = Math.round(job.monthlySalary * (1 + state.salaryBonusPct / 100));
    incomes.push({ label: `Salário (${job.title})`, amount: sal });
  }

  for (const biz of state.businesses) {
    const est = biz.lastProfit !== 0 ? biz.lastProfit : Math.round((BUSINESSES.find((b) => b.id === biz.defId)?.baseMonthlyRevenue || 0) * 0.25);
    if (est >= 0) {
      incomes.push({ label: `Lucro: ${biz.name}`, amount: est });
    } else {
      bills.push({ label: `Prejuízo: ${biz.name}`, amount: Math.abs(est) });
    }
  }

  for (const p of state.properties) {
    if (p.isRentedOut && !p.isPrimaryResidence) {
      incomes.push({ label: `Aluguel recebido (${p.name})`, amount: p.monthlyRentalIncome });
    }
  }

  if (state.investments.reits.currentValue > 0) {
    const estDiv = Math.round(state.investments.reits.currentValue * 0.0085);
    incomes.push({ label: 'Dividendos (Fundos Imobiliários)', amount: estDiv });
  }

  // Contas a pagar
  const hasPartnerLivingTogether = state.npcs.some(
    (n) => (n.role === 'partner' || n.role === 'spouse') && n.livingTogether
  );
  if (state.housingStatus !== 'owned') {
    const rent = RENT_OPTIONS[state.housingStatus];
    const cost = hasPartnerLivingTogether ? Math.round(rent.monthlyCost * 0.6) : rent.monthlyCost;
    bills.push({
      label: hasPartnerLivingTogether ? `${rent.label} (dividido)` : rent.label,
      amount: cost,
    });
  }

  const inflationMult = state.economy === 'inflation' ? 1.15 : 1.0;
  const foodCost = Math.round((state.age < 18 ? 160 : 480) * inflationMult);
  const utilitiesCost = Math.round((state.age < 18 ? 70 : 210) * inflationMult);
  bills.push({ label: 'Alimentação & Mercado', amount: foodCost });
  bills.push({ label: 'Energia, Água & Internet', amount: utilitiesCost });

  const childrenCount = state.npcs.filter((n) => n.role === 'child').length;
  if (childrenCount > 0) {
    bills.push({ label: `Filhos (${childrenCount})`, amount: Math.round(childrenCount * 650 * inflationMult) });
  }

  for (const p of state.properties) {
    bills.push({ label: `Condomínio/Manutenção (${p.name})`, amount: p.monthlyMaintenance });
    if (p.mortgageRemaining > 0) {
      bills.push({
        label: `Parcela Imóvel (${p.name})`,
        amount: Math.min(p.mortgageRemaining, p.mortgageMonthlyPayment),
      });
    }
  }

  for (const v of state.vehicles) {
    bills.push({ label: `Seguro/Combustível (${v.name})`, amount: v.monthlyMaintenance });
  }

  if (state.activeDegree && state.activeDegree.mode === 'private') {
    const deg = DEGREES.find((d) => d.id === state.activeDegree!.degreeId);
    if (deg) {
      bills.push({ label: `Mensalidade (${deg.name})`, amount: deg.tuitionPerMonth });
    }
  }

  if (state.debt > 0) {
    const minPay = Math.min(state.debt, Math.max(180, Math.round(state.debt * 0.06)));
    bills.push({ label: 'Parcela Empréstimo Bancário', amount: minPay });
  }

  if (state.studentDebt > 0 && !state.activeDegree) {
    const sPay = Math.min(state.studentDebt, Math.max(150, Math.round(state.studentDebt * 0.03)));
    bills.push({ label: 'Parcela Financiamento Estudantil', amount: sPay });
  }

  const totalIncome = incomes.reduce((s, i) => s + i.amount, 0);
  const totalBills = bills.reduce((s, b) => s + b.amount, 0);
  return {
    incomes,
    bills,
    totalIncome,
    totalBills,
    netMonthly: totalIncome - totalBills,
  };
}

export function createInitialState(playerName: string): GameState {
  const cleanName = playerName.trim() || 'Alex';
  const dateLabel = formatDate(1, 3, 2026);
  return {
    playerName: cleanName,
    age: 16,
    day: 1,
    month: 3,
    year: 2026,
    totalDays: 0,
    isAlive: true,

    health: 88,
    mind: 80,
    energy: 85,
    reputation: 22,

    cash: 650,
    debt: 0,
    studentDebt: 0,
    economy: 'stable',
    interestRateAnnual: 0.09,
    investments: {
      fixed_income: { id: 'fixed_income', invested: 0, currentValue: 0, lastMonthReturnPct: 0 },
      stocks: { id: 'stocks', invested: 0, currentValue: 0, lastMonthReturnPct: 0 },
      reits: { id: 'reits', invested: 0, currentValue: 0, lastMonthReturnPct: 0 },
      crypto: { id: 'crypto', invested: 0, currentValue: 0, lastMonthReturnPct: 0 },
    },
    transactions: [
      {
        id: uid('tx'),
        dateLabel,
        label: 'Mesada / Reserva Inicial',
        category: 'income',
        amount: 650,
      },
    ],

    actionCooldowns: {},

    skills: {
      tech: 14,
      communication: 14,
      finance: 10,
      creativity: 14,
      craft: 12,
    },
    highSchoolCompleted: false,
    completedDegreeIds: [],
    activeDegree: null,
    completedCourseIds: [],
    activeCourse: null,

    currentJobId: null,
    salaryBonusPct: 0,
    monthsInCurrentJob: 0,
    jobPerformance: 50,

    housingStatus: 'parents',
    properties: [],
    vehicles: [],
    businesses: [],

    npcs: [
      {
        id: 'npc_mom',
        name: 'Helena (Mãe)',
        age: 44,
        occupation: 'Contadora',
        role: 'family',
        affinity: 76,
        trust: 72,
        suspicion: 0,
        memories: ['Sempre incentivou você a controlar bem suas contas.'],
        personality: 'Protetora e realista',
      },
      {
        id: 'npc_lucas',
        name: 'Lucas Ferreira',
        age: 16,
        occupation: 'Estudante',
        role: 'friend',
        affinity: 78,
        trust: 70,
        suspicion: 0,
        memories: ['Melhores amigos desde o ensino fundamental.'],
        personality: 'Carismático e impulsivo',
      },
    ],
    traits: [],
    echoes: [],
    seenEventIds: [],

    pendingEvent: null,
    timeline: [
      {
        id: uid('tl'),
        dateLabel,
        age: 16,
        title: 'Início da Jornada',
        description: `${cleanName} começa aos 16 anos com $650. O tempo corre dia a dia — use ações, estude, trabalhe e acompanhe suas contas todo mês.`,
        type: 'milestone',
      },
    ],
  };
}

function addTx(
  list: BankTransaction[],
  dateLabel: string,
  label: string,
  category: BankTransaction['category'],
  amount: number
): BankTransaction[] {
  if (amount === 0) return list;
  return [{ id: uid('tx'), dateLabel, label, category, amount }, ...list].slice(0, 60);
}

function addTimeline(
  list: TimelineEntry[],
  state: Pick<GameState, 'day' | 'month' | 'year' | 'age'>,
  entry: Omit<TimelineEntry, 'id' | 'dateLabel' | 'age'>
): TimelineEntry[] {
  return [
    {
      id: uid('tl'),
      dateLabel: formatDate(state.day, state.month, state.year),
      age: state.age,
      ...entry,
    },
    ...list,
  ].slice(0, 120);
}

function nextEconomyPhase(current: EconomyPhase): { economy: EconomyPhase; rate: number } {
  const rates: Record<EconomyPhase, number> = {
    boom: 0.065,
    stable: 0.09,
    inflation: 0.135,
    recession: 0.105,
  };
  if (Math.random() < 0.88) return { economy: current, rate: rates[current] };
  const transitions: Record<EconomyPhase, EconomyPhase[]> = {
    boom: ['stable', 'inflation'],
    stable: ['boom', 'inflation', 'recession'],
    inflation: ['recession', 'stable'],
    recession: ['stable', 'boom'],
  };
  const choices = transitions[current];
  const next = choices[Math.floor(Math.random() * choices.length)];
  return { economy: next, rate: rates[next] };
}

function pickDailyEvent(state: GameState): GameEvent | null {
  // First event pops around day 7 so player feels the game alive quickly
  if (state.totalDays === 7 && !state.seenEventIds.includes('evt_lucas_exam')) {
    return GAME_EVENTS.find((e) => e.id === 'evt_lucas_exam') || null;
  }

  // Trigger Echo callbacks with priority
  const echoCandidates = GAME_EVENTS.filter((ev) => {
    if (!ev.requiredEchoTag) return false;
    if (state.seenEventIds.includes(ev.id)) return false;
    const echo = state.echoes.find((e) => e.tag === ev.requiredEchoTag && !e.triggered);
    if (!echo) return false;
    if (ev.minEchoDaysDiff && state.age - echo.originAge < Math.max(1, Math.floor(ev.minEchoDaysDiff / 360))) {
      return false;
    }
    if (ev.condition && !ev.condition(state)) return false;
    return true;
  });

  if (echoCandidates.length > 0 && Math.random() < 0.08) {
    return echoCandidates[Math.floor(Math.random() * echoCandidates.length)];
  }

  // Regular realistic dilemmas (~1 every 16-22 days on average)
  if (Math.random() > 0.055) return null;

  const pool = GAME_EVENTS.filter((ev) => {
    if (ev.requiredEchoTag) return false;
    if (ev.minAge && state.age < ev.minAge) return false;
    if (ev.maxAge && state.age > ev.maxAge) return false;
    if (ev.condition && !ev.condition(state)) return false;
    if (state.seenEventIds.slice(-10).includes(ev.id)) return false;
    if (['evt_lucas_exam', 'evt_first_hustle', 'evt_family_expectation'].includes(ev.id) && state.seenEventIds.includes(ev.id)) {
      return false;
    }
    return true;
  });

  if (pool.length === 0) return null;
  return pool[Math.floor(Math.random() * pool.length)];
}

/**
 * AVANÇA 1 DIA REAL NA SIMULAÇÃO!
 * - Recupera energia/mente naturalmente no descanso diário
 * - Dia 5: Pagamento de Salário, Lucros de Negócios, Aluguéis e Dividendos
 * - Dia 10: Débito detalhado de todas as Contas do Mês
 * - Dia 1: Atualização de investimentos, economia e progresso mensal
 */
export function advanceDay(state: GameState): GameState {
  if (!state.isAlive || state.pendingEvent) return state;

  let day = state.day + 1;
  let month = state.month;
  let year = state.year;
  let age = state.age;
  let agedUp = false;
  let newMonth = false;

  if (day > 30) {
    day = 1;
    month += 1;
    newMonth = true;
    if (month > 12) {
      month = 1;
      year += 1;
    }
    // Birthday every March 1st
    if (month === 3) {
      age += 1;
      agedUp = true;
    }
  }

  const totalDays = state.totalDays + 1;
  const dateLabel = formatDate(day, month, year);
  const dateCtx = { day, month, year, age };

  let cash = state.cash;
  let debt = state.debt;
  let studentDebt = state.studentDebt;
  let health = state.health;
  let mind = state.mind;
  let energy = state.energy;
  let reputation = state.reputation;
  let economy = state.economy;
  let interestRateAnnual = state.interestRateAnnual;
  const skills = { ...state.skills };
  let highSchoolCompleted = state.highSchoolCompleted;
  let activeDegree = state.activeDegree ? { ...state.activeDegree } : null;
  const completedDegreeIds = [...state.completedDegreeIds];
  let activeCourse = state.activeCourse ? { ...state.activeCourse } : null;
  const completedCourseIds = [...state.completedCourseIds];
  let monthsInCurrentJob = state.monthsInCurrentJob;
  let jobPerformance = state.jobPerformance;
  let timeline = [...state.timeline];
  let transactions = [...state.transactions];
  let investments = { ...state.investments };
  let properties = [...state.properties];
  let vehicles = [...state.vehicles];
  let businesses = [...state.businesses];
  let npcs = [...state.npcs];

  // 1. RECUPERAÇÃO DIÁRIA NATURAL (Sono & Rotina)
  const currentJob = JOBS.find((j) => j.id === state.currentJobId);
  const vehicleEnergyBonus = vehicles.reduce((s, v) => s + v.dailyEnergyBonus, 0);
  const baseSleepRecovery = 5.5 + (health >= 70 ? 1.5 : 0) + vehicleEnergyBonus;
  const dailyWorkEnergyDrain = currentJob ? currentJob.dailyEnergyDrain : 0;
  const dailyStudyDrain = (activeDegree ? 1.4 : 0) + (activeCourse ? 0.8 : 0);
  const dailyBizDrain = businesses.length * 0.9;

  energy = clamp(energy + baseSleepRecovery - dailyWorkEnergyDrain - dailyStudyDrain - dailyBizDrain);

  const housingMindDaily =
    state.housingStatus === 'owned' ? 0.45 : RENT_OPTIONS[state.housingStatus].mindDailyBonus;
  const debtStress = debt > 5000 ? 0.7 : debt > 0 ? 0.3 : 0;
  const workMindDrain = currentJob ? currentJob.dailyMindDrain * 0.45 : 0;
  mind = clamp(mind + 0.9 + housingMindDaily - workMindDrain - debtStress);

  if (energy >= 50 && mind >= 45 && age < 60) {
    health = clamp(health + 0.25);
  } else if (energy < 15 || mind < 15) {
    health = clamp(health - 0.6);
  }

  // 2. Progresso Diário em Faculdade e Cursos
  if (activeDegree) {
    const def = DEGREES.find((d) => d.id === activeDegree!.degreeId);
    if (def) {
      activeDegree.daysCompleted += 1;
      if (activeDegree.daysCompleted % 30 === 0) {
        skills[def.area] = clamp(skills[def.area] + 1.2);
        if (def.secondaryArea) skills[def.secondaryArea] = clamp(skills[def.secondaryArea] + 0.6);
      }
      if (activeDegree.daysCompleted >= activeDegree.totalDays) {
        completedDegreeIds.push(def.id);
        activeDegree = null;
        reputation = clamp(reputation + 10);
        mind = clamp(mind + 12);
        timeline = addTimeline(timeline, dateCtx, {
          title: `Formatura: ${def.name}`,
          description: `Você concluiu ${def.name}! Novas carreiras de alto nível foram liberadas.`,
          type: 'milestone',
        });
      }
    }
  }

  if (activeCourse) {
    const cDef = COURSES.find((c) => c.id === activeCourse!.courseId);
    if (cDef) {
      activeCourse.daysCompleted += 1;
      if (activeCourse.daysCompleted >= activeCourse.totalDays) {
        completedCourseIds.push(cDef.id);
        skills[cDef.skill] = clamp(skills[cDef.skill] + cDef.skillGain);
        if (cDef.secondarySkill) {
          skills[cDef.secondarySkill] = clamp(skills[cDef.secondarySkill] + Math.round(cDef.skillGain * 0.5));
        }
        activeCourse = null;
        timeline = addTimeline(timeline, dateCtx, {
          title: `Curso Concluído: ${cDef.name}`,
          description: `Certificado obtido! +${cDef.skillGain} em habilidade.`,
          type: 'career',
        });
      }
    }
  }

  // 3. Aniversário & Maioridade (18 anos)
  if (agedUp) {
    npcs = npcs.map((n) => ({ ...n, age: n.age + 1 }));
    if (age >= 50) health = clamp(health - (age >= 68 ? 4 : 2));
    if (age === 18 && !highSchoolCompleted) {
      highSchoolCompleted = true;
      timeline = addTimeline(timeline, dateCtx, {
        title: '18 Anos — Maioridade & Ensino Médio Concluído!',
        description:
          'Você completou 18 anos! Agora tem acesso a Faculdades, Bolsa de Valores, Cripto, Empréstimos, Negócios Próprios, Imóveis e Veículos.',
        type: 'milestone',
      });
    } else {
      timeline = addTimeline(timeline, dateCtx, {
        title: `Aniversário: ${age} anos`,
        description: `Mais um ano de vida em ${year}. Patrimônio atual: $${calculateNetWorth(state).toLocaleString('pt-BR')}.`,
        type: 'milestone',
      });
    }
  }

  // 4. DIA 1 DO MÊS: Economia, Rendimento de Investimentos & Crescimento Profissional
  if (newMonth) {
    const econNext = nextEconomyPhase(economy);
    economy = econNext.economy;
    interestRateAnnual = econNext.rate;

    if (currentJob) {
      monthsInCurrentJob += 1;
      jobPerformance = clamp(jobPerformance + (energy >= 40 ? 2 : -2));
      (Object.keys(currentJob.monthlySkillGrowth) as SkillKey[]).forEach((k) => {
        skills[k] = clamp(skills[k] + (currentJob.monthlySkillGrowth[k] || 0));
      });
    }

    // Investimentos (rendimento mensal realista)
    const financeEdge = (skills.finance / 100) * 0.004;
    const configs: Record<AssetClassId, { base: number; vol: number; payout: boolean }> = {
      fixed_income: { base: interestRateAnnual / 12, vol: 0.0005, payout: false },
      stocks: {
        base: economy === 'boom' ? 0.022 : economy === 'recession' ? -0.02 : economy === 'inflation' ? 0.004 : 0.01,
        vol: 0.032,
        payout: false,
      },
      reits: {
        base: economy === 'recession' ? 0.006 : 0.009,
        vol: 0.006,
        payout: true,
      },
      crypto: {
        base: economy === 'boom' ? 0.04 : economy === 'recession' ? -0.045 : 0.012,
        vol: 0.11,
        payout: false,
      },
    };

    const nextInv = { ...investments };
    (Object.keys(nextInv) as AssetClassId[]).forEach((id) => {
      const pos = { ...nextInv[id] };
      const cfg = configs[id];
      const shock = (Math.random() * 2 - 1) * cfg.vol;
      const pct = cfg.base + shock + (id !== 'fixed_income' ? financeEdge : 0);
      pos.lastMonthReturnPct = Number((pct * 100).toFixed(2));
      if (pos.currentValue > 0) {
        if (cfg.payout) {
          const div = Math.max(0, Math.round(pos.currentValue * Math.max(0.004, pct)));
          if (div > 0) {
            cash += div;
            transactions = addTx(transactions, dateLabel, 'Dividendos (Fundos Imobiliários)', 'income', div);
          }
          pos.currentValue = Math.max(0, Math.round(pos.currentValue * (1 + shock * 0.35)));
        } else {
          pos.currentValue = Math.max(0, Math.round(pos.currentValue * (1 + pct)));
        }
      }
      nextInv[id] = pos;
    });
    investments = nextInv;

    // Valorização / Depreciação de Imóveis e Veículos
    const propMult = economy === 'boom' ? 1.008 : economy === 'inflation' ? 1.006 : economy === 'recession' ? 0.995 : 1.003;
    properties = properties.map((p) => ({ ...p, currentValue: Math.round(p.currentValue * propMult) }));
    vehicles = vehicles.map((v) => ({ ...v, currentValue: Math.max(1500, Math.round(v.currentValue * 0.992)) }));

    // Suspeita de Amante (mensal)
    const hasAffair = npcs.some((n) => n.role === 'affair');
    npcs = npcs.map((n) => {
      let suspicion = n.suspicion;
      if (hasAffair && (n.role === 'partner' || n.role === 'spouse')) {
        suspicion = clamp(suspicion + 6 + Math.floor(Math.random() * 6));
      } else if (!hasAffair && suspicion > 0) {
        suspicion = clamp(suspicion - 4);
      }
      return { ...n, suspicion };
    });

    const betrayed = npcs.find((n) => (n.role === 'partner' || n.role === 'spouse') && n.suspicion >= 85 && hasAffair);
    if (betrayed) {
      const wasMarried = betrayed.role === 'spouse';
      const divorcePenalty = wasMarried ? Math.round(cash * 0.35) : 0;
      cash -= divorcePenalty;
      if (divorcePenalty > 0) {
        transactions = addTx(transactions, dateLabel, `Partilha de Divórcio (${betrayed.name})`, 'bill', -divorcePenalty);
      }
      reputation = clamp(reputation - 18);
      mind = clamp(mind - 24);
      npcs = npcs.map((n) =>
        n.id === betrayed.id
          ? {
              ...n,
              role: 'rival',
              affinity: 5,
              trust: 0,
              suspicion: 100,
              livingTogether: false,
              memories: ['Descobriu minha traição e rompeu tudo.', ...n.memories].slice(0, 6),
            }
          : n
      );
      timeline = addTimeline(timeline, dateCtx, {
        title: wasMarried ? `Divórcio Litigioso: ${betrayed.name}` : `Traição Descoberta: ${betrayed.name}`,
        description: wasMarried
          ? `${betrayed.name} descobriu seu caso secreto! A partilha custou $${divorcePenalty.toLocaleString('pt-BR')}.`
          : `${betrayed.name} descobriu seu caso secreto e terminou tudo imediatamente.`,
        type: 'relationship',
      });
    }
  }

  // 5. DIA 5 DO MÊS: PAGAMENTO DE SALÁRIO, NEGÓCIOS E ALUGUÉIS!
  if (day === 5) {
    if (currentJob) {
      const sal = Math.round(currentJob.monthlySalary * (1 + state.salaryBonusPct / 100));
      cash += sal;
      transactions = addTx(transactions, dateLabel, `Salário — ${currentJob.title}`, 'income', sal);
    }

    businesses = businesses.map((biz) => {
      const def = BUSINESSES.find((b) => b.id === biz.defId)!;
      const skillFactor = 0.78 + (skills[biz.sector] + skills.finance) / 220;
      const econFactor =
        economy === 'boom' ? 1.16 : economy === 'recession' ? 0.84 : economy === 'inflation' ? 0.94 : 1.0;
      const stratRevMult = biz.strategy === 'grow' ? 1.1 : biz.strategy === 'lean' ? 0.92 : 1.04;
      const stratCostMult = biz.strategy === 'grow' ? 1.15 : biz.strategy === 'lean' ? 0.85 : 0.98;
      const levelMult = 1 + (biz.level - 1) * 0.55;
      const swing = 0.92 + Math.random() * 0.16;

      const rev = Math.round(def.baseMonthlyRevenue * levelMult * skillFactor * econFactor * stratRevMult * swing);
      const cost = Math.round(def.baseMonthlyCost * levelMult * stratCostMult);
      const profit = rev - cost;
      cash += profit;
      transactions = addTx(
        transactions,
        dateLabel,
        `${profit >= 0 ? 'Lucro' : 'Prejuízo'} — ${biz.name}`,
        profit >= 0 ? 'income' : 'bill',
        profit
      );

      const growthFactor = biz.strategy === 'grow' ? 1.025 : profit > 0 ? 1.01 : 0.985;
      const valuation = Math.max(
        Math.round(def.startupCost * 0.4),
        Math.round(biz.valuation * growthFactor + Math.max(0, profit) * 0.5)
      );
      return { ...biz, lastRevenue: rev, lastCost: cost, lastProfit: profit, valuation, monthsActive: biz.monthsActive + 1 };
    });

    for (const p of properties) {
      if (p.isRentedOut && !p.isPrimaryResidence) {
        cash += p.monthlyRentalIncome;
        transactions = addTx(transactions, dateLabel, `Aluguel — ${p.name}`, 'income', p.monthlyRentalIncome);
      }
    }
  }

  // 6. DIA 10 DO MÊS: VENCIMENTO DAS CONTAS MENSAIS (EXTRATO TRANSPARENTE!)
  if (day === 10) {
    const breakdown = getMonthlyBalanceBreakdown({
      ...state,
      age,
      economy,
      housingStatus: state.housingStatus,
      properties,
      vehicles,
      activeDegree,
      debt,
      studentDebt,
      npcs,
    });

    for (const bill of breakdown.bills) {
      cash -= bill.amount;
      transactions = addTx(transactions, dateLabel, bill.label, 'bill', -bill.amount);
    }

    // Amortiza parcelas pagas de financiamentos e dívidas
    properties = properties.map((p) => {
      if (p.mortgageRemaining <= 0) return p;
      const pay = Math.min(p.mortgageRemaining, p.mortgageMonthlyPayment);
      return {
        ...p,
        mortgageRemaining: Math.max(0, Math.round(p.mortgageRemaining * (1 + interestRateAnnual / 12) - pay)),
      };
    });

    if (activeDegree && activeDegree.mode === 'financed') {
      const deg = DEGREES.find((d) => d.id === activeDegree!.degreeId);
      if (deg) studentDebt += deg.tuitionPerMonth;
    }

    if (debt > 0) {
      const pay = Math.min(debt, Math.max(180, Math.round(debt * 0.06)));
      const interest = Math.round(debt * (interestRateAnnual / 12 + 0.015));
      debt = Math.max(0, debt + interest - pay);
    }
    if (studentDebt > 0 && !activeDegree) {
      const pay = Math.min(studentDebt, Math.max(150, Math.round(studentDebt * 0.03)));
      const interest = Math.round(studentDebt * 0.005);
      studentDebt = Math.max(0, studentDebt + interest - pay);
    }

    if (cash < 0) {
      const overdraft = Math.abs(cash);
      debt += overdraft;
      cash = 0;
      mind = clamp(mind - 8);
      transactions = addTx(transactions, dateLabel, 'Cheque Especial virou Dívida', 'bill', 0);
      timeline = addTimeline(timeline, dateCtx, {
        title: 'Contas Superaram o Saldo',
        description: `Faltaram $${overdraft.toLocaleString('pt-BR')} para cobrir as contas do dia 10. O banco lançou o valor em dívida.`,
        type: 'finance',
      });
    }
  }

  // 7. Checagem de Saúde / Fim de Vida
  let isAlive = true;
  let deathReason: string | undefined;
  if (health <= 0) {
    isAlive = false;
    deathReason = 'Sua saúde chegou ao limite crítico.';
  } else if (agedUp && age >= 82 && Math.random() < (age - 80) * 0.08) {
    isAlive = false;
    deathReason = `Você partiu em paz aos ${age} anos.`;
  }

  const nextState: GameState = {
    ...state,
    age,
    day,
    month,
    year,
    totalDays,
    isAlive,
    deathReason,
    health,
    mind,
    energy,
    reputation,
    cash: Math.round(cash),
    debt: Math.round(debt),
    studentDebt: Math.round(studentDebt),
    economy,
    interestRateAnnual,
    investments,
    transactions,
    skills,
    highSchoolCompleted,
    completedDegreeIds,
    activeDegree,
    completedCourseIds,
    activeCourse,
    monthsInCurrentJob,
    jobPerformance,
    properties,
    vehicles,
    businesses,
    npcs,
    timeline,
    pendingEvent: null,
  };

  if (isAlive) {
    nextState.pendingEvent = pickDailyEvent(nextState);
  }

  return nextState;
}

export function resolveEventChoice(state: GameState, choice: EventChoice): GameState {
  if (!state.pendingEvent) return state;
  const ev = state.pendingEvent;
  const eff = choice.effects;
  const dateLabel = formatDate(state.day, state.month, state.year);

  const nextSkills = { ...state.skills };
  if (eff.skills) {
    (Object.keys(eff.skills) as SkillKey[]).forEach((k) => {
      nextSkills[k] = clamp(nextSkills[k] + (eff.skills?.[k] || 0));
    });
  }

  let nextNpcs = state.npcs.map((n) => ({ ...n, memories: [...n.memories] }));
  if (eff.npcAffinityDelta) {
    const d = eff.npcAffinityDelta;
    nextNpcs = nextNpcs.map((n) => {
      const match =
        n.id === d.roleOrId ||
        (d.roleOrId === 'partner_or_spouse' && (n.role === 'partner' || n.role === 'spouse'));
      if (!match) return n;
      const memories = d.memory ? [d.memory, ...n.memories].slice(0, 6) : n.memories;
      return {
        ...n,
        affinity: clamp(n.affinity + (d.affinity || 0)),
        trust: clamp(n.trust + (d.trust || 0)),
        suspicion: clamp(n.suspicion + (d.suspicion || 0)),
        memories,
      };
    });
  }

  let nextEchoes = [...state.echoes];
  if (eff.plantEcho && !nextEchoes.some((e) => e.tag === eff.plantEcho!.tag)) {
    nextEchoes.unshift({
      id: uid('echo'),
      tag: eff.plantEcho.tag,
      title: eff.plantEcho.title,
      summary: eff.plantEcho.summary,
      originAge: state.age,
      originDate: dateLabel,
      category: eff.plantEcho.category,
      triggered: false,
    });
  }

  if (eff.resolveEchoTag) {
    nextEchoes = nextEchoes.map((e) =>
      e.tag === eff.resolveEchoTag!.tag
        ? { ...e, triggered: true, triggeredAge: state.age, resolutionNote: eff.resolveEchoTag!.resolutionNote }
        : e
    );
  }

  const nextTraits =
    eff.addTrait && !state.traits.includes(eff.addTrait) ? [...state.traits, eff.addTrait] : state.traits;

  const cashDelta = eff.cash || 0;
  const nextTransactions =
    cashDelta !== 0
      ? addTx(
          state.transactions,
          dateLabel,
          ev.title,
          cashDelta > 0 ? 'income' : 'lifestyle',
          cashDelta
        )
      : state.transactions;

  const echoOriginText = ev.echoOriginBanner ? ev.echoOriginBanner(state) : undefined;

  return {
    ...state,
    cash: Math.max(0, Math.round(state.cash + cashDelta)),
    health: clamp(state.health + (eff.health || 0)),
    mind: clamp(state.mind + (eff.mind || 0)),
    energy: clamp(state.energy + (eff.energy || 0)),
    reputation: clamp(state.reputation + (eff.reputation || 0)),
    skills: nextSkills,
    npcs: nextNpcs,
    echoes: nextEchoes,
    traits: nextTraits,
    transactions: nextTransactions,
    seenEventIds: [...state.seenEventIds, ev.id],
    pendingEvent: null,
    timeline: addTimeline(state.timeline, state, {
      title: ev.title,
      description: `${choice.label} — ${choice.outcomeText}`,
      type: ev.category === 'echo' ? 'echo' : 'event',
      echoOriginText,
    }),
  };
}

// ==========================================
// AÇÕES DIÁRIAS CLICÁVEIS (COM COOLDOWN)
// ==========================================

export function performDailyAction(state: GameState, actionId: string): GameState {
  const def = DAILY_ACTIONS.find((a) => a.id === actionId);
  if (!def) return state;
  if (def.minAge && state.age < def.minAge) return state;
  if ((state.actionCooldowns[actionId] || 0) > state.totalDays) return state;
  if (state.cash < def.cost || state.energy < def.energyCost) return state;
  if (actionId === 'act_overtime' && !state.currentJobId) return state;

  const dateLabel = formatDate(state.day, state.month, state.year);
  let cash = state.cash - def.cost;
  let health = state.health;
  let mind = state.mind;
  let energy = clamp(state.energy - def.energyCost);
  let reputation = state.reputation;
  let jobPerformance = state.jobPerformance;
  const skills = { ...state.skills };
  let transactions = def.cost > 0 ? addTx(state.transactions, dateLabel, def.label, 'lifestyle', -def.cost) : state.transactions;
  let timeline = state.timeline;
  let npcs = state.npcs;

  switch (actionId) {
    case 'act_sleep_well':
      energy = clamp(energy + 26);
      mind = clamp(mind + 10);
      health = clamp(health + 4);
      break;
    case 'act_workout':
      health = clamp(health + 10);
      mind = clamp(mind + 8);
      break;
    case 'act_therapy':
      mind = clamp(mind + 18);
      break;
    case 'act_doctor':
      health = clamp(health + 20);
      break;
    case 'act_side_gig': {
      const topSkill = Math.max(skills.tech, skills.communication, skills.finance, skills.creativity, skills.craft);
      const earned = Math.round(110 + topSkill * 5.2 + Math.random() * 60);
      cash += earned;
      skills.craft = clamp(skills.craft + 1);
      skills.communication = clamp(skills.communication + 1);
      transactions = addTx(transactions, dateLabel, 'Bico / Freelance', 'income', earned);
      timeline = addTimeline(timeline, state, {
        title: `Bico Concluído (+$${earned})`,
        description: `Você fez um trabalho rápido e embolsou $${earned}.`,
        type: 'finance',
      });
      break;
    }
    case 'act_overtime': {
      const job = JOBS.find((j) => j.id === state.currentJobId)!;
      const bonus = Math.max(90, Math.round(job.monthlySalary * 0.08));
      cash += bonus;
      jobPerformance = clamp(jobPerformance + 8);
      mind = clamp(mind - 4);
      transactions = addTx(transactions, dateLabel, `Hora Extra (${job.title})`, 'income', bonus);
      break;
    }
    case 'act_networking':
      reputation = clamp(reputation + 5);
      skills.communication = clamp(skills.communication + 3);
      break;
    case 'act_study_tech':
      skills.tech = clamp(skills.tech + 3);
      break;
    case 'act_study_finance':
      skills.finance = clamp(skills.finance + 3);
      break;
    case 'act_study_comm':
      skills.communication = clamp(skills.communication + 3);
      break;
    case 'act_study_creative':
      skills.creativity = clamp(skills.creativity + 2);
      skills.craft = clamp(skills.craft + 2);
      break;
    case 'act_night_out': {
      mind = clamp(mind + 14);
      skills.communication = clamp(skills.communication + 1);
      if (Math.random() < 0.55) {
        const existingNames = new Set(npcs.map((n) => n.name));
        const available = NPC_POOL.filter((p) => !existingNames.has(p.name));
        if (available.length > 0) {
          const pick = available[Math.floor(Math.random() * available.length)];
          const newNpc: Npc = {
            id: uid('npc'),
            name: pick.name,
            age: Math.max(18, state.age + Math.floor(Math.random() * 5) - 2),
            occupation: pick.occupation,
            role: 'friend',
            affinity: 48,
            trust: 38,
            suspicion: 0,
            memories: [`Conheceu você numa noite agitada em ${dateLabel}.`],
            personality: pick.personality,
          };
          npcs = [...npcs, newNpc];
          timeline = addTimeline(timeline, state, {
            title: `Nova Conexão na Noite: ${newNpc.name}`,
            description: `Você conheceu ${newNpc.name} (${newNpc.occupation}) no bar.`,
            type: 'relationship',
          });
        }
      }
      break;
    }
    case 'act_weekend_trip':
      energy = clamp(energy + 30);
      mind = clamp(mind + 24);
      health = clamp(health + 6);
      timeline = addTimeline(timeline, state, {
        title: 'Viagem de Fim de Semana',
        description: 'Você saiu da rotina urbana e voltou com as energias renovadas.',
        type: 'milestone',
      });
      break;
  }

  return {
    ...state,
    cash,
    health,
    mind,
    energy,
    reputation,
    jobPerformance,
    skills,
    npcs,
    transactions,
    timeline,
    actionCooldowns: {
      ...state.actionCooldowns,
      [actionId]: state.totalDays + def.cooldownDays,
    },
  };
}

// ==========================================
// CARREIRA, ESTUDOS, FINANÇAS, BENS & PESSOAS
// ==========================================

export function enrollDegree(
  state: GameState,
  degreeId: string,
  mode: 'public' | 'private' | 'financed'
): GameState {
  if (!state.highSchoolCompleted || state.activeDegree) return state;
  const def = DEGREES.find((d) => d.id === degreeId);
  if (!def || state.completedDegreeIds.includes(degreeId)) return state;
  if (def.isPostGrad && state.completedDegreeIds.length === 0) return state;
  if (mode === 'public' && state.skills[def.area] < def.publicMinSkill) return state;

  const labelMode = mode === 'public' ? 'Pública/Bolsa' : mode === 'private' ? 'Privada' : 'Financiada';
  return {
    ...state,
    activeDegree: {
      degreeId,
      daysCompleted: 0,
      totalDays: def.durationMonths * 30,
      mode,
    },
    timeline: addTimeline(state.timeline, state, {
      title: `Matrícula: ${def.name}`,
      description: `Ingressou em ${def.name} (${labelMode}, ${def.durationMonths} meses).`,
      type: 'career',
    }),
  };
}

export function enrollCourse(state: GameState, courseId: string): GameState {
  if (state.activeCourse || state.completedCourseIds.includes(courseId)) return state;
  const def = COURSES.find((c) => c.id === courseId);
  if (!def || state.cash < def.cost) return state;
  const dateLabel = formatDate(state.day, state.month, state.year);

  return {
    ...state,
    cash: state.cash - def.cost,
    activeCourse: { courseId, daysCompleted: 0, totalDays: def.durationDays },
    transactions: addTx(state.transactions, dateLabel, `Curso: ${def.name}`, 'lifestyle', -def.cost),
    timeline: addTimeline(state.timeline, state, {
      title: `Novo Curso: ${def.name}`,
      description: `Matriculado em ${def.name} (${def.durationDays} dias).`,
      type: 'career',
    }),
  };
}

export function canApplyJob(state: GameState, jobId: string): { ok: boolean; reason?: string } {
  const job = JOBS.find((j) => j.id === jobId);
  if (!job) return { ok: false, reason: 'Vaga inválida' };
  if (state.age < job.minAge) return { ok: false, reason: `Requer ${job.minAge}+ anos` };
  if (job.requiredDegreeIds && job.requiredDegreeIds.length > 0) {
    const hasDeg = job.requiredDegreeIds.some((d) => state.completedDegreeIds.includes(d));
    if (!hasDeg) {
      const names = job.requiredDegreeIds
        .map((id) => DEGREES.find((d) => d.id === id)?.name)
        .filter(Boolean)
        .join(' ou ');
      return { ok: false, reason: `Requer graduação: ${names}` };
    }
  }
  for (const [k, reqVal] of Object.entries(job.requiredSkills) as [SkillKey, number][]) {
    if (state.skills[k] < reqVal) {
      return { ok: false, reason: `Habilidade insuficiente (${reqVal} necessária)` };
    }
  }
  return { ok: true };
}

export function applyForJob(state: GameState, jobId: string): GameState {
  const check = canApplyJob(state, jobId);
  if (!check.ok) return state;
  const job = JOBS.find((j) => j.id === jobId)!;

  return {
    ...state,
    currentJobId: job.id,
    salaryBonusPct: 0,
    monthsInCurrentJob: 0,
    jobPerformance: 55,
    timeline: addTimeline(state.timeline, state, {
      title: `Novo Emprego: ${job.title}`,
      description: `Contratado(a) como ${job.title} ganhando $${job.monthlySalary.toLocaleString('pt-BR')}/mês (cai todo dia 05).`,
      type: 'career',
    }),
  };
}

export function requestRaise(state: GameState): GameState {
  if (!state.currentJobId || state.jobPerformance < 75 || state.monthsInCurrentJob < 3) return state;
  if ((state.actionCooldowns['req_raise'] || 0) > state.totalDays) return state;
  const newBonus = Math.min(40, state.salaryBonusPct + 10);
  return {
    ...state,
    salaryBonusPct: newBonus,
    jobPerformance: clamp(state.jobPerformance - 15),
    actionCooldowns: { ...state.actionCooldowns, req_raise: state.totalDays + 120 },
    timeline: addTimeline(state.timeline, state, {
      title: 'Aumento Salarial Aprovado!',
      description: `Seu desempenho garantiu +10% de aumento no cargo atual (total: +${newBonus}%).`,
      type: 'career',
    }),
  };
}

export function quitJob(state: GameState): GameState {
  if (!state.currentJobId) return state;
  const job = JOBS.find((j) => j.id === state.currentJobId);
  return {
    ...state,
    currentJobId: null,
    salaryBonusPct: 0,
    monthsInCurrentJob: 0,
    timeline: addTimeline(state.timeline, state, {
      title: 'Pedido de Demissão',
      description: `Você deixou o cargo de ${job?.title || 'emprego atual'}.`,
      type: 'career',
    }),
  };
}

export function tradeInvestment(state: GameState, assetId: AssetClassId, amount: number): GameState {
  // REGRA REALISTA: Menores de 18 só podem investir em Renda Fixa!
  if (state.age < 18 && assetId !== 'fixed_income') return state;
  const dateLabel = formatDate(state.day, state.month, state.year);
  const pos = state.investments[assetId];

  if (amount > 0) {
    const spend = Math.min(amount, state.cash);
    if (spend <= 0) return state;
    return {
      ...state,
      cash: state.cash - spend,
      transactions: addTx(state.transactions, dateLabel, `Aporte em ${assetId === 'fixed_income' ? 'Renda Fixa' : assetId === 'stocks' ? 'Ações' : assetId === 'reits' ? 'FIIs' : 'Cripto'}`, 'investment', -spend),
      investments: {
        ...state.investments,
        [assetId]: {
          ...pos,
          invested: pos.invested + spend,
          currentValue: pos.currentValue + spend,
        },
      },
    };
  } else {
    const sell = Math.min(Math.abs(amount), pos.currentValue);
    if (sell <= 0) return state;
    const ratio = sell / pos.currentValue;
    return {
      ...state,
      cash: state.cash + sell,
      transactions: addTx(state.transactions, dateLabel, `Resgate de Investimento`, 'investment', sell),
      investments: {
        ...state.investments,
        [assetId]: {
          ...pos,
          invested: Math.max(0, Math.round(pos.invested * (1 - ratio))),
          currentValue: pos.currentValue - sell,
        },
      },
    };
  }
}

export function takeOrPayDebt(state: GameState, amount: number, isStudent = false): GameState {
  const dateLabel = formatDate(state.day, state.month, state.year);
  if (isStudent) {
    const pay = Math.min(Math.abs(amount), state.studentDebt, state.cash);
    if (pay <= 0) return state;
    return {
      ...state,
      cash: state.cash - pay,
      studentDebt: state.studentDebt - pay,
      transactions: addTx(state.transactions, dateLabel, 'Amortização Financiamento Estudantil', 'bill', -pay),
    };
  }
  if (amount > 0) {
    if (state.age < 18) return state;
    const maxLoan = Math.max(8000, Math.round(calculateNetWorth(state) * 0.4 + state.reputation * 250));
    if (state.debt + amount > maxLoan) return state;
    return {
      ...state,
      cash: state.cash + amount,
      debt: state.debt + amount,
      transactions: addTx(state.transactions, dateLabel, 'Empréstimo Bancário', 'income', amount),
      timeline: addTimeline(state.timeline, state, {
        title: 'Empréstimo Bancário',
        description: `Contratou $${amount.toLocaleString('pt-BR')} em crédito bancário.`,
        type: 'finance',
      }),
    };
  } else {
    const pay = Math.min(Math.abs(amount), state.debt, state.cash);
    if (pay <= 0) return state;
    return {
      ...state,
      cash: state.cash - pay,
      debt: state.debt - pay,
      transactions: addTx(state.transactions, dateLabel, 'Pagamento de Dívida Bancária', 'bill', -pay),
    };
  }
}

export function setRentHousing(state: GameState, status: Exclude<HousingStatus, 'owned'>): GameState {
  if (state.age < 18 && status !== 'parents') return state;
  const nextProps = state.properties.map((p) => ({ ...p, isPrimaryResidence: false }));
  return {
    ...state,
    housingStatus: status,
    properties: nextProps,
    timeline: addTimeline(state.timeline, state, {
      title: `Mudança: ${RENT_OPTIONS[status].label}`,
      description: `Nova moradia: ${RENT_OPTIONS[status].label} ($${RENT_OPTIONS[status].monthlyCost}/mês).`,
      type: 'milestone',
    }),
  };
}

export function buyProperty(state: GameState, defId: string, financed: boolean): GameState {
  if (state.age < 18) return state;
  const def = PROPERTIES.find((p) => p.id === defId);
  if (!def) return state;
  const downPayment = financed ? Math.round(def.price * 0.2) : def.price;
  if (state.cash < downPayment) return state;
  const dateLabel = formatDate(state.day, state.month, state.year);

  const mortgage = financed ? def.price - downPayment : 0;
  const monthlyPayment = financed ? Math.round((mortgage / 180) * 1.35) : 0;
  const makePrimary = state.housingStatus !== 'owned';

  const prop: OwnedProperty = {
    instanceId: uid('prop'),
    defId: def.id,
    name: def.name,
    currentValue: def.price,
    mortgageRemaining: mortgage,
    mortgageMonthlyPayment: monthlyPayment,
    monthlyMaintenance: def.monthlyMaintenance,
    monthlyRentalIncome: def.monthlyRentalIncome,
    isPrimaryResidence: makePrimary,
    isRentedOut: !makePrimary,
  };

  return {
    ...state,
    cash: state.cash - downPayment,
    housingStatus: makePrimary ? 'owned' : state.housingStatus,
    reputation: clamp(state.reputation + Math.round(def.reputationBonus * 0.5)),
    properties: [...state.properties, prop],
    transactions: addTx(state.transactions, dateLabel, `Compra de Imóvel (${def.name})`, 'asset', -downPayment),
    timeline: addTimeline(state.timeline, state, {
      title: `Imóvel Adquirido: ${def.name}`,
      description: financed
        ? `Financiado com entrada de $${downPayment.toLocaleString('pt-BR')}.`
        : `Comprado à vista por $${def.price.toLocaleString('pt-BR')}!`,
      type: 'milestone',
    }),
  };
}

export function togglePropertyRental(state: GameState, instanceId: string): GameState {
  const target = state.properties.find((p) => p.instanceId === instanceId);
  if (!target) return state;
  const makePrimary = !target.isPrimaryResidence;
  const nextProps = state.properties.map((p) => {
    if (p.instanceId === instanceId) return { ...p, isPrimaryResidence: makePrimary, isRentedOut: !makePrimary };
    if (makePrimary && p.isPrimaryResidence) return { ...p, isPrimaryResidence: false, isRentedOut: true };
    return p;
  });
  return {
    ...state,
    housingStatus: makePrimary
      ? 'owned'
      : state.properties.some((p) => p.instanceId !== instanceId && p.isPrimaryResidence)
        ? 'owned'
        : 'rent_studio',
    properties: nextProps,
  };
}

export function sellProperty(state: GameState, instanceId: string): GameState {
  const target = state.properties.find((p) => p.instanceId === instanceId);
  if (!target) return state;
  const dateLabel = formatDate(state.day, state.month, state.year);
  const netProceeds = Math.max(0, target.currentValue - target.mortgageRemaining);
  const remaining = state.properties.filter((p) => p.instanceId !== instanceId);
  const stillOwnsPrimary = remaining.some((p) => p.isPrimaryResidence);
  return {
    ...state,
    cash: state.cash + netProceeds,
    housingStatus: stillOwnsPrimary ? 'owned' : state.housingStatus === 'owned' ? 'rent_studio' : state.housingStatus,
    properties: remaining,
    transactions: addTx(state.transactions, dateLabel, `Venda de Imóvel (${target.name})`, 'asset', netProceeds),
    timeline: addTimeline(state.timeline, state, {
      title: `Imóvel Vendido: ${target.name}`,
      description: `Venda liquidada com $${netProceeds.toLocaleString('pt-BR')} livres em conta.`,
      type: 'finance',
    }),
  };
}

export function buyVehicle(state: GameState, defId: string): GameState {
  if (state.age < 18) return state;
  const def = VEHICLES.find((v) => v.id === defId);
  if (!def || state.cash < def.price) return state;
  const dateLabel = formatDate(state.day, state.month, state.year);
  const veh: OwnedVehicle = {
    instanceId: uid('veh'),
    defId: def.id,
    name: def.name,
    currentValue: def.price,
    monthlyMaintenance: def.monthlyMaintenance,
    dailyEnergyBonus: def.dailyEnergyBonus,
    reputationBonus: def.reputationBonus,
  };
  return {
    ...state,
    cash: state.cash - def.price,
    reputation: clamp(state.reputation + def.reputationBonus),
    vehicles: [...state.vehicles, veh],
    transactions: addTx(state.transactions, dateLabel, `Compra de Veículo (${def.name})`, 'asset', -def.price),
    timeline: addTimeline(state.timeline, state, {
      title: `Novo Veículo: ${def.name}`,
      description: `Comprado por $${def.price.toLocaleString('pt-BR')}.`,
      type: 'milestone',
    }),
  };
}

export function sellVehicle(state: GameState, instanceId: string): GameState {
  const target = state.vehicles.find((v) => v.instanceId === instanceId);
  if (!target) return state;
  const dateLabel = formatDate(state.day, state.month, state.year);
  return {
    ...state,
    cash: state.cash + target.currentValue,
    vehicles: state.vehicles.filter((v) => v.instanceId !== instanceId),
    transactions: addTx(state.transactions, dateLabel, `Venda de Veículo (${target.name})`, 'asset', target.currentValue),
  };
}

export function openBusiness(state: GameState, defId: string): GameState {
  if (state.age < 18) return state;
  const def = BUSINESSES.find((b) => b.id === defId);
  if (!def || state.cash < def.startupCost || state.skills[def.sector] < def.minSkill) return state;
  const dateLabel = formatDate(state.day, state.month, state.year);

  const biz: OwnedBusiness = {
    instanceId: uid('biz'),
    defId: def.id,
    name: def.name,
    sector: def.sector,
    level: 1,
    capitalInvested: def.startupCost,
    valuation: Math.round(def.startupCost * 1.05),
    lastRevenue: 0,
    lastCost: 0,
    lastProfit: 0,
    strategy: 'profit',
    monthsActive: 0,
  };

  return {
    ...state,
    cash: state.cash - def.startupCost,
    reputation: clamp(state.reputation + 8),
    businesses: [...state.businesses, biz],
    transactions: addTx(state.transactions, dateLabel, `Abertura de Empresa (${def.name})`, 'asset', -def.startupCost),
    timeline: addTimeline(state.timeline, state, {
      title: `Negócio Inaugurado: ${def.name}`,
      description: `Investiu $${def.startupCost.toLocaleString('pt-BR')} para abrir sua empresa.`,
      type: 'milestone',
    }),
  };
}

export function updateBusinessStrategy(state: GameState, instanceId: string, strategy: BusinessStrategy): GameState {
  return {
    ...state,
    businesses: state.businesses.map((b) => (b.instanceId === instanceId ? { ...b, strategy } : b)),
  };
}

export function upgradeBusiness(state: GameState, instanceId: string): GameState {
  const biz = state.businesses.find((b) => b.instanceId === instanceId);
  if (!biz || biz.level >= 5) return state;
  const cost = Math.round(biz.capitalInvested * 0.75 * biz.level);
  if (state.cash < cost) return state;
  const dateLabel = formatDate(state.day, state.month, state.year);
  return {
    ...state,
    cash: state.cash - cost,
    businesses: state.businesses.map((b) =>
      b.instanceId === instanceId
        ? { ...b, level: b.level + 1, valuation: Math.round(b.valuation + cost * 1.25) }
        : b
    ),
    transactions: addTx(state.transactions, dateLabel, `Expansão: ${biz.name}`, 'asset', -cost),
  };
}

export function sellBusiness(state: GameState, instanceId: string): GameState {
  const biz = state.businesses.find((b) => b.instanceId === instanceId);
  if (!biz) return state;
  const dateLabel = formatDate(state.day, state.month, state.year);
  return {
    ...state,
    cash: state.cash + biz.valuation,
    reputation: clamp(state.reputation + 10),
    businesses: state.businesses.filter((b) => b.instanceId !== instanceId),
    transactions: addTx(state.transactions, dateLabel, `Exit: ${biz.name}`, 'asset', biz.valuation),
    timeline: addTimeline(state.timeline, state, {
      title: `Exit Realizado: ${biz.name}`,
      description: `Vendeu ${biz.name} por $${biz.valuation.toLocaleString('pt-BR')}!`,
      type: 'milestone',
    }),
  };
}

export function meetNewPerson(state: GameState): GameState {
  if (state.energy < 8) return state;
  const existingNames = new Set(state.npcs.map((n) => n.name));
  const available = NPC_POOL.filter((p) => !existingNames.has(p.name));
  if (available.length === 0) return state;
  const pick = available[Math.floor(Math.random() * available.length)];
  const dateLabel = formatDate(state.day, state.month, state.year);
  const npc: Npc = {
    id: uid('npc'),
    name: pick.name,
    age: Math.max(17, state.age + Math.floor(Math.random() * 5) - 2),
    occupation: pick.occupation,
    role: 'friend',
    affinity: 42 + Math.floor(Math.random() * 18),
    trust: 35 + Math.floor(Math.random() * 15),
    suspicion: 0,
    memories: [`Conheceu você em ${dateLabel}.`],
    personality: pick.personality,
  };
  return {
    ...state,
    energy: clamp(state.energy - 8),
    npcs: [...state.npcs, npc],
    timeline: addTimeline(state.timeline, state, {
      title: `Nova Conexão: ${npc.name}`,
      description: `Você conheceu ${npc.name} (${npc.occupation}).`,
      type: 'relationship',
    }),
  };
}

export function interactNpc(
  state: GameState,
  npcId: string,
  action:
    | 'hangout'
    | 'date'
    | 'fling'
    | 'start_relationship'
    | 'start_affair'
    | 'propose'
    | 'have_child'
    | 'breakup'
): GameState {
  const npc = state.npcs.find((n) => n.id === npcId);
  if (!npc) return state;
  const dateLabel = formatDate(state.day, state.month, state.year);
  const hasPartnerOrSpouse = state.npcs.some((n) => n.role === 'partner' || n.role === 'spouse');

  if (action === 'hangout') {
    if (state.energy < 6) return state;
    return {
      ...state,
      energy: clamp(state.energy - 6),
      mind: clamp(state.mind + 5),
      npcs: state.npcs.map((n) =>
        n.id === npcId ? { ...n, affinity: clamp(n.affinity + 8), trust: clamp(n.trust + 6) } : n
      ),
    };
  }

  if (action === 'date') {
    if (state.cash < 180 || state.energy < 8) return state;
    const isSecretAffair = npc.role === 'affair';
    return {
      ...state,
      cash: state.cash - 180,
      energy: clamp(state.energy - 8),
      mind: clamp(state.mind + 8),
      transactions: addTx(state.transactions, dateLabel, `Encontro com ${npc.name}`, 'lifestyle', -180),
      npcs: state.npcs.map((n) => {
        if (n.id === npcId) return { ...n, affinity: clamp(n.affinity + 14), trust: clamp(n.trust + 8) };
        if (isSecretAffair && (n.role === 'partner' || n.role === 'spouse')) {
          return { ...n, suspicion: clamp(n.suspicion + 14) };
        }
        return n;
      }),
    };
  }

  if (action === 'fling') {
    if (state.cash < 150 || state.energy < 8 || hasPartnerOrSpouse) return state;
    return {
      ...state,
      cash: state.cash - 150,
      energy: clamp(state.energy - 8),
      mind: clamp(state.mind + 10),
      transactions: addTx(state.transactions, dateLabel, `Saída casual com ${npc.name}`, 'lifestyle', -150),
      npcs: state.npcs.map((n) =>
        n.id === npcId
          ? {
              ...n,
              role: 'fling',
              affinity: clamp(n.affinity + 12),
              memories: ['Tivemos um caso casual sem compromisso.', ...n.memories].slice(0, 6),
            }
          : n
      ),
    };
  }

  if (action === 'start_relationship') {
    if (hasPartnerOrSpouse || npc.affinity < 58) return state;
    return {
      ...state,
      mind: clamp(state.mind + 10),
      npcs: state.npcs.map((n) =>
        n.id === npcId
          ? {
              ...n,
              role: 'partner',
              livingTogether: state.age >= 21 && state.housingStatus !== 'parents',
              memories: ['Começamos a namorar sério.', ...n.memories].slice(0, 6),
            }
          : n
      ),
      timeline: addTimeline(state.timeline, state, {
        title: `Namoro Oficial: ${npc.name}`,
        description: `Você e ${npc.name} oficializaram o relacionamento.`,
        type: 'relationship',
      }),
    };
  }

  if (action === 'start_affair') {
    if (!hasPartnerOrSpouse || npc.role === 'partner' || npc.role === 'spouse' || npc.role === 'family') return state;
    return {
      ...state,
      cash: Math.max(0, state.cash - 220),
      mind: clamp(state.mind + 4),
      transactions: addTx(state.transactions, dateLabel, 'Saída secreta', 'lifestyle', -220),
      npcs: state.npcs.map((n) => {
        if (n.id === npcId) {
          return {
            ...n,
            role: 'affair',
            isSecret: true,
            affinity: clamp(n.affinity + 15),
            memories: ['Iniciamos um caso secreto.', ...n.memories].slice(0, 6),
          };
        }
        if (n.role === 'partner' || n.role === 'spouse') {
          return { ...n, suspicion: clamp(n.suspicion + 20) };
        }
        return n;
      }),
      timeline: addTimeline(state.timeline, state, {
        title: `Vida Dupla: Caso com ${npc.name}`,
        description: `Você iniciou um caso secreto com ${npc.name}. A suspeita em casa subiu.`,
        type: 'relationship',
      }),
    };
  }

  if (action === 'propose') {
    if (npc.role !== 'partner' || npc.affinity < 75 || npc.trust < 65 || state.cash < 2500) return state;
    return {
      ...state,
      cash: state.cash - 2500,
      mind: clamp(state.mind + 18),
      reputation: clamp(state.reputation + 8),
      transactions: addTx(state.transactions, dateLabel, `Casamento com ${npc.name}`, 'lifestyle', -2500),
      npcs: state.npcs.map((n) =>
        n.id === npcId
          ? {
              ...n,
              role: 'spouse',
              livingTogether: true,
              affinity: clamp(n.affinity + 15),
              trust: clamp(n.trust + 15),
              memories: ['Nos casamos!', ...n.memories].slice(0, 6),
            }
          : n
      ),
      timeline: addTimeline(state.timeline, state, {
        title: `Casamento com ${npc.name}`,
        description: `Vocês celebraram o casamento ($2.500)!`,
        type: 'milestone',
      }),
    };
  }

  if (action === 'have_child') {
    if (npc.role !== 'spouse' || state.age < 20) return state;
    const childNames = ['Theo', 'Maya', 'Leo', 'Alice', 'Noah', 'Lara'];
    const childName = childNames[state.npcs.filter((n) => n.role === 'child').length % childNames.length];
    const child: Npc = {
      id: uid('child'),
      name: `${childName} (Filho/a)`,
      age: 0,
      occupation: 'Criança',
      role: 'child',
      affinity: 90,
      trust: 90,
      suspicion: 0,
      memories: [`Nasceu em ${dateLabel}.`],
      personality: 'Curioso(a) e cheio(a) de energia',
    };
    return {
      ...state,
      mind: clamp(state.mind + 15),
      energy: clamp(state.energy - 12),
      npcs: [...state.npcs, child],
      timeline: addTimeline(state.timeline, state, {
        title: `Nascimento de ${childName}`,
        description: `A família cresceu! Bem-vindo(a), ${childName}.`,
        type: 'milestone',
      }),
    };
  }

  if (action === 'breakup') {
    const wasSpouse = npc.role === 'spouse';
    const cost = wasSpouse ? Math.round(state.cash * 0.25) : 0;
    return {
      ...state,
      cash: state.cash - cost,
      mind: clamp(state.mind - (npc.role === 'affair' ? 2 : 12)),
      transactions: cost > 0 ? addTx(state.transactions, dateLabel, `Divórcio (${npc.name})`, 'bill', -cost) : state.transactions,
      npcs: state.npcs.map((n) =>
        n.id === npcId
          ? {
              ...n,
              role: 'friend',
              isSecret: false,
              livingTogether: false,
              affinity: clamp(n.affinity - 30),
              memories: [wasSpouse ? 'Nos divorciamos.' : 'Encerramos nosso envolvimento.', ...n.memories].slice(0, 6),
            }
          : n
      ),
      timeline: addTimeline(state.timeline, state, {
        title: wasSpouse ? `Divórcio: ${npc.name}` : `Término com ${npc.name}`,
        description: wasSpouse
          ? `Divórcio consensual (partilha de $${cost.toLocaleString('pt-BR')}).`
          : `Você encerrou o envolvimento com ${npc.name}.`,
        type: 'relationship',
      }),
    };
  }

  return state;
}
