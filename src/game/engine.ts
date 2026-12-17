import {
  BUSINESSES,
  COURSES,
  DEGREES,
  JOBS,
  NPC_POOL,
  PROPERTIES,
  QUARTER_NAMES,
  RENT_OPTIONS,
  VEHICLES,
} from './catalogs';
import { GAME_EVENTS } from './events';
import type {
  AssetClassId,
  BusinessStrategy,
  EconomyPhase,
  EventChoice,
  FinancialSummary,
  FocusKey,
  GameEvent,
  GameState,
  HousingStatus,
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

export function calculateNetWorth(state: GameState): number {
  const investmentsTotal = Object.values(state.investments).reduce((s, p) => s + p.currentValue, 0);
  const propertiesEquity = state.properties.reduce((s, p) => s + (p.currentValue - p.mortgageRemaining), 0);
  const vehiclesTotal = state.vehicles.reduce((s, v) => s + v.currentValue, 0);
  const businessesTotal = state.businesses.reduce((s, b) => s + b.valuation, 0);
  return Math.round(state.cash + investmentsTotal + propertiesEquity + vehiclesTotal + businessesTotal - state.debt - state.studentDebt);
}

export function createInitialState(playerName: string): GameState {
  const cleanName = playerName.trim() || 'Alex';
  const initialState: GameState = {
    playerName: cleanName,
    age: 16,
    quarter: 1,
    turnCount: 0,
    isAlive: true,

    health: 86,
    mind: 78,
    energy: 82,
    reputation: 25,

    cash: 1400,
    debt: 0,
    studentDebt: 0,
    economy: 'stable',
    interestRateAnnual: 0.08,
    investments: {
      fixed_income: { id: 'fixed_income', invested: 0, currentValue: 0, lastQuarterReturnPct: 0 },
      stocks: { id: 'stocks', invested: 0, currentValue: 0, lastQuarterReturnPct: 0 },
      reits: { id: 'reits', invested: 0, currentValue: 0, lastQuarterReturnPct: 0 },
      crypto: { id: 'crypto', invested: 0, currentValue: 0, lastQuarterReturnPct: 0 },
    },
    lastFinancialSummary: {
      salaryIncome: 0,
      businessIncome: 0,
      investmentIncome: 0,
      rentalIncome: 0,
      housingCost: 450,
      livingCost: 400,
      vehicleCost: 0,
      educationCost: 0,
      debtPayments: 0,
      netCashFlow: -850,
    },

    focus: { study: 2, career: 0, health: 1, social: 0, rest: 0 },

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
    quartersInCurrentJob: 0,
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
        memories: ['Sempre incentivou você a planejar o futuro.'],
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

    pendingEvent: GAME_EVENTS.find((e) => e.id === 'evt_lucas_exam') || null,
    timeline: [
      {
        id: uid('tl'),
        age: 16,
        quarter: 1,
        title: 'Início da Jornada',
        description: `${cleanName} completa 16 anos em uma cidade cheia de oportunidades e pressões. Cada escolha a partir daqui pode ecoar por décadas.`,
        type: 'milestone',
      },
    ],
    netWorthHistory: [{ label: '16a', value: 1400 }],
  };

  return initialState;
}

function addTimeline(
  state: GameState,
  entry: Omit<TimelineEntry, 'id' | 'age' | 'quarter'>
): TimelineEntry[] {
  return [
    {
      id: uid('tl'),
      age: state.age,
      quarter: state.quarter,
      ...entry,
    },
    ...state.timeline,
  ].slice(0, 120);
}

function nextEconomyPhase(current: EconomyPhase): { economy: EconomyPhase; rate: number } {
  const roll = Math.random();
  if (roll < 0.72) {
    const rates: Record<EconomyPhase, number> = {
      boom: 0.065,
      stable: 0.08,
      inflation: 0.13,
      recession: 0.105,
    };
    return { economy: current, rate: rates[current] };
  }
  const transitions: Record<EconomyPhase, EconomyPhase[]> = {
    boom: ['stable', 'inflation'],
    stable: ['boom', 'inflation', 'recession'],
    inflation: ['recession', 'stable'],
    recession: ['stable', 'boom'],
  };
  const choices = transitions[current];
  const next = choices[Math.floor(Math.random() * choices.length)];
  const rates: Record<EconomyPhase, number> = {
    boom: 0.065,
    stable: 0.08,
    inflation: 0.13,
    recession: 0.105,
  };
  return { economy: next, rate: rates[next] };
}

function pickNextEvent(state: GameState): GameEvent | null {
  // 1. Prioritize mature Echo callbacks!
  const echoCandidates = GAME_EVENTS.filter((ev) => {
    if (!ev.requiredEchoTag) return false;
    if (state.seenEventIds.includes(ev.id)) return false;
    const echo = state.echoes.find((e) => e.tag === ev.requiredEchoTag && !e.triggered);
    if (!echo) return false;
    const diff = state.age - echo.originAge;
    if (ev.minEchoAgeDiff && diff < ev.minEchoAgeDiff) return false;
    if (ev.condition && !ev.condition(state)) return false;
    return true;
  });

  if (echoCandidates.length > 0 && Math.random() < 0.75) {
    return echoCandidates[Math.floor(Math.random() * echoCandidates.length)];
  }

  // 2. Contextual & age-appropriate dilemmas
  const pool = GAME_EVENTS.filter((ev) => {
    if (ev.requiredEchoTag) return false;
    if (ev.minAge && state.age < ev.minAge) return false;
    if (ev.maxAge && state.age > ev.maxAge) return false;
    if (ev.condition && !ev.condition(state)) return false;
    // Allow repeating lifestyle/finance events after a while, but avoid immediate repeats
    if (state.seenEventIds.slice(-8).includes(ev.id)) return false;
    if (['evt_lucas_exam', 'evt_first_hustle', 'evt_family_expectation'].includes(ev.id) && state.seenEventIds.includes(ev.id)) {
      return false;
    }
    return true;
  });

  if (pool.length === 0) return null;
  // High probability (75%) of an engaging dilemma every quarter
  if (Math.random() > 0.78) return null;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function setFocusBlock(state: GameState, key: FocusKey, delta: 1 | -1): GameState {
  const total = Object.values(state.focus).reduce((a, b) => a + b, 0);
  const current = state.focus[key];
  if (delta === 1 && total >= 3) return state;
  if (delta === -1 && current <= 0) return state;
  return {
    ...state,
    focus: {
      ...state.focus,
      [key]: current + delta,
    },
  };
}

export function resolveEventChoice(state: GameState, choice: EventChoice): GameState {
  if (!state.pendingEvent) return state;
  const ev = state.pendingEvent;
  const eff = choice.effects;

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
      originQuarter: state.quarter,
      category: eff.plantEcho.category,
      triggered: false,
    });
  }

  if (eff.resolveEchoTag) {
    nextEchoes = nextEchoes.map((e) =>
      e.tag === eff.resolveEchoTag!.tag
        ? {
            ...e,
            triggered: true,
            triggeredAge: state.age,
            resolutionNote: eff.resolveEchoTag!.resolutionNote,
          }
        : e
    );
  }

  const nextTraits =
    eff.addTrait && !state.traits.includes(eff.addTrait)
      ? [...state.traits, eff.addTrait]
      : state.traits;

  const nextCash = Math.round(state.cash + (eff.cash || 0) + (eff.businessProfitBonus || 0));

  const echoOriginText = ev.echoOriginBanner ? ev.echoOriginBanner(state) : undefined;

  const nextState: GameState = {
    ...state,
    cash: nextCash,
    health: clamp(state.health + (eff.health || 0)),
    mind: clamp(state.mind + (eff.mind || 0)),
    energy: clamp(state.energy + (eff.energy || 0)),
    reputation: clamp(state.reputation + (eff.reputation || 0)),
    skills: nextSkills,
    npcs: nextNpcs,
    echoes: nextEchoes,
    traits: nextTraits,
    seenEventIds: [...state.seenEventIds, ev.id],
    pendingEvent: null,
    timeline: addTimeline(state, {
      title: ev.title,
      description: `${choice.label} — ${choice.outcomeText}`,
      type: ev.category === 'echo' ? 'echo' : 'event',
      echoOriginText,
    }),
  };

  return nextState;
}

export function advanceQuarter(state: GameState): GameState {
  if (!state.isAlive || state.pendingEvent) return state;

  let nextQuarter = (state.quarter + 1) as 1 | 2 | 3 | 4 | 5;
  let nextAge = state.age;
  let agedUp = false;
  if (nextQuarter > 4) {
    nextQuarter = 1;
    nextAge += 1;
    agedUp = true;
  }

  const { economy, rate } = nextEconomyPhase(state.economy);
  let timeline = [...state.timeline];
  let cash = state.cash;
  let debt = state.debt;
  let studentDebt = state.studentDebt;
  let health = state.health;
  let mind = state.mind;
  let energy = state.energy;
  let reputation = state.reputation;
  const skills = { ...state.skills };
  let highSchoolCompleted = state.highSchoolCompleted;
  let activeDegree = state.activeDegree ? { ...state.activeDegree } : null;
  const completedDegreeIds = [...state.completedDegreeIds];
  let activeCourse = state.activeCourse ? { ...state.activeCourse } : null;
  const completedCourseIds = [...state.completedCourseIds];
  let quartersInCurrentJob = state.quartersInCurrentJob;
  let jobPerformance = state.jobPerformance;

  const pushLog = (entry: Omit<TimelineEntry, 'id' | 'age' | 'quarter'>) => {
    timeline = [
      { id: uid('tl'), age: nextAge, quarter: nextQuarter as 1 | 2 | 3 | 4, ...entry },
      ...timeline,
    ].slice(0, 120);
  };

  // 1. Focus Allocation Effects
  const f = state.focus;
  if (f.study > 0) {
    skills.tech = clamp(skills.tech + f.study * 1.5);
    skills.finance = clamp(skills.finance + f.study * 1.2);
    skills.communication = clamp(skills.communication + f.study * 1.2);
    energy = clamp(energy - f.study * 4);
  }
  if (f.career > 0) {
    jobPerformance = clamp(jobPerformance + f.career * 7);
    reputation = clamp(reputation + f.career * 2);
    energy = clamp(energy - f.career * 5);
    mind = clamp(mind - f.career * 2);
  }
  if (f.health > 0) {
    health = clamp(health + f.health * 6);
    energy = clamp(energy + f.health * 5);
    mind = clamp(mind + f.health * 3);
  }
  if (f.social > 0) {
    mind = clamp(mind + f.social * 5);
    skills.communication = clamp(skills.communication + f.social * 2);
  }
  if (f.rest > 0) {
    energy = clamp(energy + f.rest * 12);
    mind = clamp(mind + f.rest * 8);
    health = clamp(health + f.rest * 3);
  }

  // Natural baseline recovery & aging
  energy = clamp(energy + 10);
  if (agedUp && nextAge >= 45) {
    health = clamp(health - (nextAge >= 65 ? 4 : 2));
  }

  // 2. High School Completion at 18
  if (!highSchoolCompleted && nextAge >= 18) {
    highSchoolCompleted = true;
    pushLog({
      title: 'Ensino Médio Concluído',
      description: 'Você concluiu o Ensino Médio! Agora pode ingressar em Faculdades, cursos avançados e carreiras de tempo integral.',
      type: 'milestone',
    });
  }

  // 3. Education Progress
  let educationCost = 0;
  if (activeDegree) {
    const def = DEGREES.find((d) => d.id === activeDegree!.degreeId);
    if (def) {
      if (activeDegree.mode === 'private') {
        educationCost += def.tuitionPerQuarter;
      } else if (activeDegree.mode === 'financed') {
        studentDebt += def.tuitionPerQuarter;
      }
      skills[def.area] = clamp(skills[def.area] + 3);
      if (def.secondaryArea) skills[def.secondaryArea] = clamp(skills[def.secondaryArea] + 1.5);
      energy = clamp(energy - 8);
      activeDegree.quartersCompleted += 1;

      if (activeDegree.quartersCompleted >= def.durationQuarters) {
        completedDegreeIds.push(def.id);
        activeDegree = null;
        reputation = clamp(reputation + 10);
        mind = clamp(mind + 10);
        pushLog({
          title: `Formatura: ${def.name}`,
          description: `Você concluiu ${def.name}! Novas carreiras e salários de alto nível foram desbloqueados.`,
          type: 'milestone',
        });
      }
    }
  }

  if (activeCourse) {
    const cDef = COURSES.find((c) => c.id === activeCourse!.courseId);
    if (cDef) {
      activeCourse.quartersCompleted += 1;
      energy = clamp(energy - 4);
      if (activeCourse.quartersCompleted >= cDef.durationQuarters) {
        completedCourseIds.push(cDef.id);
        skills[cDef.skill] = clamp(skills[cDef.skill] + cDef.skillGain);
        if (cDef.secondarySkill) {
          skills[cDef.secondarySkill] = clamp(skills[cDef.secondarySkill] + Math.round(cDef.skillGain * 0.5));
        }
        activeCourse = null;
        pushLog({
          title: `Curso Concluído: ${cDef.name}`,
          description: `Suas habilidades evoluíram com o certificado de ${cDef.name}.`,
          type: 'career',
        });
      }
    }
  }

  // 4. Job Salary & Growth
  let salaryIncome = 0;
  const currentJob = JOBS.find((j) => j.id === state.currentJobId);
  if (currentJob) {
    const econMult = economy === 'boom' ? 1.06 : economy === 'recession' ? 0.96 : 1;
    salaryIncome = Math.round(currentJob.quarterlySalary * econMult);
    quartersInCurrentJob += 1;
    energy = clamp(energy - currentJob.energyDrain);
    mind = clamp(mind - currentJob.mindDrain);
    (Object.keys(currentJob.skillGrowth) as SkillKey[]).forEach((k) => {
      skills[k] = clamp(skills[k] + (currentJob.skillGrowth[k] || 0));
    });
  }

  // 5. Investments Update
  let investmentIncome = 0;
  const nextInvestments = { ...state.investments };
  const financeEdge = (skills.finance / 100) * 0.015; // Skill improves return slightly!

  const assetConfigs: Record<AssetClassId, { base: number; vol: number; payout: boolean }> = {
    fixed_income: { base: rate / 4, vol: 0.002, payout: false },
    stocks: {
      base: economy === 'boom' ? 0.055 : economy === 'recession' ? -0.045 : economy === 'inflation' ? 0.01 : 0.028,
      vol: 0.055,
      payout: false,
    },
    reits: {
      base: economy === 'recession' ? 0.015 : 0.026,
      vol: 0.015,
      payout: true, // pays quarterly dividends directly to cash!
    },
    crypto: {
      base: economy === 'boom' ? 0.09 : economy === 'recession' ? -0.09 : 0.03,
      vol: 0.18,
      payout: false,
    },
  };

  (Object.keys(nextInvestments) as AssetClassId[]).forEach((id) => {
    const pos = { ...nextInvestments[id] };
    const cfg = assetConfigs[id];
    const shock = (Math.random() * 2 - 1) * cfg.vol;
    const pct = cfg.base + shock + (id !== 'fixed_income' ? financeEdge : 0);
    pos.lastQuarterReturnPct = Number((pct * 100).toFixed(1));
    if (pos.currentValue > 0) {
      if (cfg.payout) {
        const dividend = Math.max(0, Math.round(pos.currentValue * Math.max(0.01, pct)));
        investmentIncome += dividend;
        pos.currentValue = Math.max(0, Math.round(pos.currentValue * (1 + shock * 0.4)));
      } else {
        pos.currentValue = Math.max(0, Math.round(pos.currentValue * (1 + pct)));
      }
    }
    nextInvestments[id] = pos;
  });

  // 6. Businesses Quarterly P&L
  let businessIncome = 0;
  const nextBusinesses: OwnedBusiness[] = state.businesses.map((biz) => {
    const def = BUSINESSES.find((b) => b.id === biz.defId)!;
    const skillFactor = 0.78 + (skills[biz.sector] + skills.finance) / 220;
    const econFactor =
      economy === 'boom' ? 1.18 : economy === 'recession' ? 0.82 : economy === 'inflation' ? 0.94 : 1.0;
    const stratRevMult = biz.strategy === 'grow' ? 1.12 : biz.strategy === 'lean' ? 0.92 : 1.04;
    const stratCostMult = biz.strategy === 'grow' ? 1.18 : biz.strategy === 'lean' ? 0.84 : 0.98;
    const levelMult = 1 + (biz.level - 1) * 0.55;
    const randomSwing = 0.92 + Math.random() * 0.16;

    const rev = Math.round(def.baseRevenue * levelMult * skillFactor * econFactor * stratRevMult * randomSwing);
    const cost = Math.round(def.baseCost * levelMult * stratCostMult);
    const profit = rev - cost;
    businessIncome += profit;

    const growthFactor = biz.strategy === 'grow' ? 1.06 : profit > 0 ? 1.02 : 0.96;
    const valuation = Math.max(Math.round(def.startupCost * 0.4), Math.round(biz.valuation * growthFactor + Math.max(0, profit) * 0.6));

    return {
      ...biz,
      lastRevenue: rev,
      lastCost: cost,
      lastProfit: profit,
      valuation,
      quartersActive: biz.quartersActive + 1,
    };
  });
  if (nextBusinesses.length > 0) {
    energy = clamp(energy - nextBusinesses.length * 5);
  }

  // 7. Housing, Properties & Vehicles
  let housingCost = 0;
  let rentalIncome = 0;
  let debtPayments = 0;
  const hasPartnerLivingTogether = state.npcs.some((n) => (n.role === 'partner' || n.role === 'spouse') && n.livingTogether);

  if (state.housingStatus !== 'owned') {
    const rentInfo = RENT_OPTIONS[state.housingStatus];
    housingCost += hasPartnerLivingTogether ? Math.round(rentInfo.quarterlyCost * 0.6) : rentInfo.quarterlyCost;
    mind = clamp(mind + rentInfo.mindBonus);
  }

  const propAppreciation = economy === 'boom' ? 1.025 : economy === 'inflation' ? 1.018 : economy === 'recession' ? 0.985 : 1.01;
  const nextProperties: OwnedProperty[] = state.properties.map((p) => {
    housingCost += p.quarterlyMaintenance;
    if (p.isRentedOut && !p.isPrimaryResidence) {
      rentalIncome += p.quarterlyRentalIncome;
    }
    let mortgageRemaining = p.mortgageRemaining;
    if (mortgageRemaining > 0) {
      const payment = Math.min(mortgageRemaining, p.mortgageQuarterlyPayment);
      debtPayments += payment;
      mortgageRemaining = Math.max(0, Math.round(mortgageRemaining * (1 + rate / 4) - payment));
    }
    return {
      ...p,
      currentValue: Math.round(p.currentValue * propAppreciation),
      mortgageRemaining,
    };
  });

  let vehicleCost = 0;
  const nextVehicles: OwnedVehicle[] = state.vehicles.map((v) => {
    vehicleCost += v.quarterlyMaintenance;
    energy = clamp(energy + v.energyBonus);
    return {
      ...v,
      currentValue: Math.max(2000, Math.round(v.currentValue * 0.975)),
    };
  });

  // 8. Living Cost, Debts & Cash Flow
  const inflationMult = economy === 'inflation' ? 1.15 : 1.0;
  const childrenCount = state.npcs.filter((n) => n.role === 'child').length;
  const livingCost = Math.round((nextAge < 18 ? 450 : 1450 + childrenCount * 1100) * inflationMult);

  if (debt > 0) {
    const interest = Math.round(debt * (rate / 4 + 0.035));
    const minPayment = Math.min(debt + interest, Math.max(500, Math.round((debt + interest) * 0.12)));
    debtPayments += minPayment;
    debt = Math.max(0, debt + interest - minPayment);
  }
  if (studentDebt > 0 && !activeDegree) {
    const interest = Math.round(studentDebt * 0.015);
    const payment = Math.min(studentDebt + interest, Math.max(450, Math.round((studentDebt + interest) * 0.06)));
    debtPayments += payment;
    studentDebt = Math.max(0, studentDebt + interest - payment);
  }

  const netCashFlow =
    salaryIncome +
    businessIncome +
    investmentIncome +
    rentalIncome -
    housingCost -
    livingCost -
    vehicleCost -
    educationCost -
    debtPayments;

  cash += netCashFlow;
  if (cash < 0) {
    debt += Math.abs(cash);
    cash = 0;
    mind = clamp(mind - 8);
    pushLog({
      title: 'Saldo Negativo virou Dívida',
      description: 'Suas despesas superaram o caixa disponível e o banco cobriu o rombo com juros.',
      type: 'finance',
    });
  }

  // 9. Relationships, Aging & Secret Affair Suspicion
  const hasAffair = state.npcs.some((n) => n.role === 'affair');
  let nextNpcs: Npc[] = state.npcs.map((n) => {
    let affinity = n.affinity;
    let suspicion = n.suspicion;
    if (f.social > 0) {
      affinity = clamp(affinity + f.social * 3);
    } else if (n.role !== 'family' && n.role !== 'child') {
      affinity = clamp(affinity - 2);
    }
    if (hasAffair && (n.role === 'partner' || n.role === 'spouse')) {
      suspicion = clamp(suspicion + 10 + Math.floor(Math.random() * 10));
    } else if (!hasAffair && suspicion > 0) {
      suspicion = clamp(suspicion - 6);
    }
    return {
      ...n,
      age: agedUp ? n.age + 1 : n.age,
      affinity,
      suspicion,
    };
  });

  // Check if affair is exposed!
  const betrayed = nextNpcs.find((n) => (n.role === 'partner' || n.role === 'spouse') && n.suspicion >= 85 && hasAffair);
  if (betrayed) {
    const wasMarried = betrayed.role === 'spouse';
    const divorcePenalty = wasMarried ? Math.round(cash * 0.35) : 0;
    cash -= divorcePenalty;
    reputation = clamp(reputation - 18);
    mind = clamp(mind - 22);
    nextNpcs = nextNpcs.map((n) =>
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
    pushLog({
      title: wasMarried ? `Escândalo e Divórcio: ${betrayed.name}` : `Traição Descoberta: ${betrayed.name}`,
      description: wasMarried
        ? `${betrayed.name} descobriu seu caso secreto! O divórcio litigioso custou $${divorcePenalty.toLocaleString('pt-BR')} do seu caixa e abalou sua reputação.`
        : `${betrayed.name} descobriu seu caso secreto e terminou o relacionamento imediatamente.`,
      type: 'relationship',
    });
  }

  // 10. Death / End of Life Check
  let isAlive = true;
  let deathReason: string | undefined;
  if (health <= 0) {
    isAlive = false;
    deathReason = 'Sua saúde chegou ao limite crítico por falta de cuidados.';
  } else if (nextAge >= 82 && Math.random() < (nextAge - 80) * 0.08) {
    isAlive = false;
    deathReason = `Você partiu em paz aos ${nextAge} anos, deixando sua história marcada na cidade.`;
  }

  const summary: FinancialSummary = {
    salaryIncome,
    businessIncome,
    investmentIncome,
    rentalIncome,
    housingCost,
    livingCost,
    vehicleCost,
    educationCost,
    debtPayments,
    netCashFlow,
  };

  let nextState: GameState = {
    ...state,
    age: nextAge,
    quarter: nextQuarter as 1 | 2 | 3 | 4,
    turnCount: state.turnCount + 1,
    isAlive,
    deathReason,
    health,
    mind,
    energy,
    reputation,
    cash,
    debt,
    studentDebt,
    economy,
    interestRateAnnual: rate,
    investments: nextInvestments,
    lastFinancialSummary: summary,
    skills,
    highSchoolCompleted,
    completedDegreeIds,
    activeDegree,
    completedCourseIds,
    activeCourse,
    quartersInCurrentJob,
    jobPerformance,
    properties: nextProperties,
    vehicles: nextVehicles,
    businesses: nextBusinesses,
    npcs: nextNpcs,
    timeline,
    pendingEvent: null,
  };

  if (agedUp) {
    const nw = calculateNetWorth(nextState);
    nextState.netWorthHistory = [...state.netWorthHistory, { label: `${nextAge}a`, value: nw }].slice(-25);
  }

  if (isAlive) {
    nextState.pendingEvent = pickNextEvent(nextState);
  } else {
    nextState.timeline = addTimeline(nextState, {
      title: 'Fim da Jornada',
      description: deathReason || 'Sua trajetória chegou ao fim.',
      type: 'milestone',
    });
  }

  return nextState;
}

// ==========================================
// DIRECT PLAYER ACTIONS (TABS)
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
    activeDegree: { degreeId, quartersCompleted: 0, mode },
    timeline: addTimeline(state, {
      title: `Matrícula: ${def.name}`,
      description: `Você ingressou em ${def.name} (${labelMode}, ${def.durationQuarters} trimestres).`,
      type: 'career',
    }),
  };
}

export function enrollCourse(state: GameState, courseId: string): GameState {
  if (state.activeCourse || state.completedCourseIds.includes(courseId)) return state;
  const def = COURSES.find((c) => c.id === courseId);
  if (!def || state.cash < def.cost) return state;

  return {
    ...state,
    cash: state.cash - def.cost,
    activeCourse: { courseId, quartersCompleted: 0 },
    timeline: addTimeline(state, {
      title: `Novo Curso: ${def.name}`,
      description: `Investiu $${def.cost.toLocaleString('pt-BR')} no curso de ${def.name} (${def.durationQuarters}T).`,
      type: 'career',
    }),
  };
}

export function canApplyJob(state: GameState, jobId: string): { ok: boolean; reason?: string } {
  const job = JOBS.find((j) => j.id === jobId);
  if (!job) return { ok: false, reason: 'Vaga inválida' };
  if (state.age < 18 && job.level > 1) return { ok: false, reason: 'Requer 18+ anos' };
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
    quartersInCurrentJob: 0,
    jobPerformance: 55,
    timeline: addTimeline(state, {
      title: `Novo Emprego: ${job.title}`,
      description: `Contratado(a) como ${job.title} (${job.sector}) ganhando $${job.quarterlySalary.toLocaleString('pt-BR')}/trimestre.`,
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
    quartersInCurrentJob: 0,
    timeline: addTimeline(state, {
      title: 'Pedido de Demissão',
      description: `Você deixou o cargo de ${job?.title || 'emprego atual'}.`,
      type: 'career',
    }),
  };
}

export function tradeInvestment(state: GameState, assetId: AssetClassId, amount: number): GameState {
  const pos = state.investments[assetId];
  if (amount > 0) {
    const spend = Math.min(amount, state.cash);
    if (spend <= 0) return state;
    return {
      ...state,
      cash: state.cash - spend,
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
  if (isStudent) {
    const pay = Math.min(Math.abs(amount), state.studentDebt, state.cash);
    if (pay <= 0) return state;
    return { ...state, cash: state.cash - pay, studentDebt: state.studentDebt - pay };
  }
  if (amount > 0) {
    // Take bank loan (capped by reputation/net worth)
    const maxLoan = Math.max(15000, Math.round(calculateNetWorth(state) * 0.4 + state.reputation * 400));
    if (state.debt + amount > maxLoan) return state;
    return {
      ...state,
      cash: state.cash + amount,
      debt: state.debt + amount,
      timeline: addTimeline(state, {
        title: 'Empréstimo Bancário',
        description: `Você contratou $${amount.toLocaleString('pt-BR')} em crédito bancário.`,
        type: 'finance',
      }),
    };
  } else {
    const pay = Math.min(Math.abs(amount), state.debt, state.cash);
    if (pay <= 0) return state;
    return { ...state, cash: state.cash - pay, debt: state.debt - pay };
  }
}

export function setRentHousing(state: GameState, status: Exclude<HousingStatus, 'owned'>): GameState {
  const nextProps = state.properties.map((p) => ({ ...p, isPrimaryResidence: false }));
  return {
    ...state,
    housingStatus: status,
    properties: nextProps,
    timeline: addTimeline(state, {
      title: `Mudança de Moradia: ${RENT_OPTIONS[status].label}`,
      description: `Você passou a morar em: ${RENT_OPTIONS[status].label}.`,
      type: 'milestone',
    }),
  };
}

export function buyProperty(state: GameState, defId: string, financed: boolean): GameState {
  const def = PROPERTIES.find((p) => p.id === defId);
  if (!def) return state;
  const downPayment = financed ? Math.round(def.price * 0.2) : def.price;
  if (state.cash < downPayment) return state;

  const mortgage = financed ? def.price - downPayment : 0;
  const quarterlyPayment = financed ? Math.round((mortgage / 40) * 1.25) : 0;
  const makePrimary = state.housingStatus !== 'owned';

  const prop: OwnedProperty = {
    instanceId: uid('prop'),
    defId: def.id,
    name: def.name,
    currentValue: def.price,
    mortgageRemaining: mortgage,
    mortgageQuarterlyPayment: quarterlyPayment,
    quarterlyMaintenance: def.quarterlyMaintenance,
    quarterlyRentalIncome: def.quarterlyRentalIncome,
    isPrimaryResidence: makePrimary,
    isRentedOut: !makePrimary,
  };

  return {
    ...state,
    cash: state.cash - downPayment,
    housingStatus: makePrimary ? 'owned' : state.housingStatus,
    reputation: clamp(state.reputation + Math.round(def.reputationBonus * 0.5)),
    properties: [...state.properties, prop],
    timeline: addTimeline(state, {
      title: `Imóvel Adquirido: ${def.name}`,
      description: financed
        ? `Comprou ${def.name} financiado com entrada de $${downPayment.toLocaleString('pt-BR')}.`
        : `Comprou ${def.name} à vista por $${def.price.toLocaleString('pt-BR')}!`,
      type: 'milestone',
    }),
  };
}

export function togglePropertyRental(state: GameState, instanceId: string): GameState {
  const target = state.properties.find((p) => p.instanceId === instanceId);
  if (!target) return state;
  const makePrimary = !target.isPrimaryResidence;
  const nextProps = state.properties.map((p) => {
    if (p.instanceId === instanceId) {
      return { ...p, isPrimaryResidence: makePrimary, isRentedOut: !makePrimary };
    }
    if (makePrimary && p.isPrimaryResidence) {
      return { ...p, isPrimaryResidence: false, isRentedOut: true };
    }
    return p;
  });
  return {
    ...state,
    housingStatus: makePrimary ? 'owned' : state.properties.some((p) => p.instanceId !== instanceId && p.isPrimaryResidence) ? 'owned' : 'rent_studio',
    properties: nextProps,
  };
}

export function sellProperty(state: GameState, instanceId: string): GameState {
  const target = state.properties.find((p) => p.instanceId === instanceId);
  if (!target) return state;
  const netProceeds = Math.max(0, target.currentValue - target.mortgageRemaining);
  const remaining = state.properties.filter((p) => p.instanceId !== instanceId);
  const stillOwnsPrimary = remaining.some((p) => p.isPrimaryResidence);
  return {
    ...state,
    cash: state.cash + netProceeds,
    housingStatus: stillOwnsPrimary ? 'owned' : state.housingStatus === 'owned' ? 'rent_studio' : state.housingStatus,
    properties: remaining,
    timeline: addTimeline(state, {
      title: `Imóvel Vendido: ${target.name}`,
      description: `Venda liquidada com $${netProceeds.toLocaleString('pt-BR')} livres em conta.`,
      type: 'finance',
    }),
  };
}

export function buyVehicle(state: GameState, defId: string): GameState {
  const def = VEHICLES.find((v) => v.id === defId);
  if (!def || state.cash < def.price) return state;
  const veh: OwnedVehicle = {
    instanceId: uid('veh'),
    defId: def.id,
    name: def.name,
    currentValue: def.price,
    quarterlyMaintenance: def.quarterlyMaintenance,
    energyBonus: def.energyBonus,
    reputationBonus: def.reputationBonus,
  };
  return {
    ...state,
    cash: state.cash - def.price,
    reputation: clamp(state.reputation + def.reputationBonus),
    vehicles: [...state.vehicles, veh],
    timeline: addTimeline(state, {
      title: `Novo Veículo: ${def.name}`,
      description: `Você comprou um(a) ${def.name} por $${def.price.toLocaleString('pt-BR')}.`,
      type: 'milestone',
    }),
  };
}

export function sellVehicle(state: GameState, instanceId: string): GameState {
  const target = state.vehicles.find((v) => v.instanceId === instanceId);
  if (!target) return state;
  return {
    ...state,
    cash: state.cash + target.currentValue,
    vehicles: state.vehicles.filter((v) => v.instanceId !== instanceId),
    timeline: addTimeline(state, {
      title: `Veículo Vendido: ${target.name}`,
      description: `Vendido por $${target.currentValue.toLocaleString('pt-BR')}.`,
      type: 'finance',
    }),
  };
}

export function openBusiness(state: GameState, defId: string): GameState {
  const def = BUSINESSES.find((b) => b.id === defId);
  if (!def || state.cash < def.startupCost || state.skills[def.sector] < def.minSkill) return state;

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
    morale: 75,
    quartersActive: 0,
  };

  return {
    ...state,
    cash: state.cash - def.startupCost,
    reputation: clamp(state.reputation + 8),
    businesses: [...state.businesses, biz],
    timeline: addTimeline(state, {
      title: `Negócio Inaugurado: ${def.name}`,
      description: `Você investiu $${def.startupCost.toLocaleString('pt-BR')} para abrir seu próprio negócio.`,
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
  return {
    ...state,
    cash: state.cash - cost,
    businesses: state.businesses.map((b) =>
      b.instanceId === instanceId
        ? { ...b, level: b.level + 1, valuation: Math.round(b.valuation + cost * 1.25) }
        : b
    ),
    timeline: addTimeline(state, {
      title: `Expansão: ${biz.name} (Nível ${biz.level + 1})`,
      description: `Reinvestiu $${cost.toLocaleString('pt-BR')} para escalar a operação.`,
      type: 'career',
    }),
  };
}

export function sellBusiness(state: GameState, instanceId: string): GameState {
  const biz = state.businesses.find((b) => b.instanceId === instanceId);
  if (!biz) return state;
  return {
    ...state,
    cash: state.cash + biz.valuation,
    reputation: clamp(state.reputation + 10),
    businesses: state.businesses.filter((b) => b.instanceId !== instanceId),
    timeline: addTimeline(state, {
      title: `Exit Realizado: ${biz.name}`,
      description: `Você vendeu ${biz.name} por $${biz.valuation.toLocaleString('pt-BR')}!`,
      type: 'milestone',
    }),
  };
}

// ==========================================
// RELATIONSHIPS (SINGLE, DATING, MARRIAGE, FLINGS, AFFAIRS, CHILDREN)
// ==========================================

export function meetNewPerson(state: GameState): GameState {
  if (state.energy < 8) return state;
  const existingNames = new Set(state.npcs.map((n) => n.name));
  const available = NPC_POOL.filter((p) => !existingNames.has(p.name));
  if (available.length === 0) return state;
  const pick = available[Math.floor(Math.random() * available.length)];
  const npc: Npc = {
    id: uid('npc'),
    name: pick.name,
    age: Math.max(17, state.age + Math.floor(Math.random() * 5) - 2),
    occupation: pick.occupation,
    role: 'friend',
    affinity: 42 + Math.floor(Math.random() * 18),
    trust: 35 + Math.floor(Math.random() * 15),
    suspicion: 0,
    memories: [`Conheceu você no ${QUARTER_NAMES[state.quarter]} aos ${state.age} anos.`],
    personality: pick.personality,
  };
  return {
    ...state,
    energy: clamp(state.energy - 8),
    npcs: [...state.npcs, npc],
    timeline: addTimeline(state, {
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

  const hasPartnerOrSpouse = state.npcs.some((n) => n.role === 'partner' || n.role === 'spouse');

  if (action === 'hangout') {
    if (state.energy < 6) return state;
    return {
      ...state,
      energy: clamp(state.energy - 6),
      mind: clamp(state.mind + 5),
      npcs: state.npcs.map((n) =>
        n.id === npcId
          ? { ...n, affinity: clamp(n.affinity + 9), trust: clamp(n.trust + 6) }
          : n
      ),
    };
  }

  if (action === 'date') {
    if (state.cash < 350 || state.energy < 8) return state;
    const isSecretAffair = npc.role === 'affair';
    return {
      ...state,
      cash: state.cash - 350,
      energy: clamp(state.energy - 8),
      mind: clamp(state.mind + 8),
      npcs: state.npcs.map((n) => {
        if (n.id === npcId) {
          return { ...n, affinity: clamp(n.affinity + 14), trust: clamp(n.trust + 8) };
        }
        if (isSecretAffair && (n.role === 'partner' || n.role === 'spouse')) {
          return { ...n, suspicion: clamp(n.suspicion + 14) };
        }
        return n;
      }),
    };
  }

  if (action === 'fling') {
    if (state.cash < 300 || state.energy < 8 || hasPartnerOrSpouse) return state;
    return {
      ...state,
      cash: state.cash - 300,
      energy: clamp(state.energy - 8),
      mind: clamp(state.mind + 10),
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
      timeline: addTimeline(state, {
        title: `Caso Casual com ${npc.name}`,
        description: `Você e ${npc.name} curtiram um envolvimento leve, mantendo a vida de solteiro(a).`,
        type: 'relationship',
      }),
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
      timeline: addTimeline(state, {
        title: `Início de Namoro: ${npc.name}`,
        description: `Você e ${npc.name} oficializaram o relacionamento.`,
        type: 'relationship',
      }),
    };
  }

  if (action === 'start_affair') {
    if (!hasPartnerOrSpouse || npc.role === 'partner' || npc.role === 'spouse' || npc.role === 'family') return state;
    return {
      ...state,
      cash: Math.max(0, state.cash - 400),
      mind: clamp(state.mind + 4),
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
      timeline: addTimeline(state, {
        title: `Vida Dupla: Caso com ${npc.name}`,
        description: `Você iniciou um caso secreto com ${npc.name}. Mantenha a discrição — a suspeita em casa começou a subir.`,
        type: 'relationship',
      }),
    };
  }

  if (action === 'propose') {
    if (npc.role !== 'partner' || npc.affinity < 75 || npc.trust < 65 || state.cash < 3000) return state;
    return {
      ...state,
      cash: state.cash - 3000,
      mind: clamp(state.mind + 18),
      reputation: clamp(state.reputation + 8),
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
      timeline: addTimeline(state, {
        title: `Casamento com ${npc.name}`,
        description: `Vocês celebraram o casamento ($ 3.000) e oficializaram a vida a dois!`,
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
      memories: [`Nasceu quando você tinha ${state.age} anos.`],
      personality: 'Curioso(a) e cheio(a) de energia',
    };
    return {
      ...state,
      mind: clamp(state.mind + 15),
      energy: clamp(state.energy - 12),
      npcs: [...state.npcs, child],
      timeline: addTimeline(state, {
        title: `Nascimento de ${childName}`,
        description: `A família cresceu! Você e ${npc.name} deram boas-vindas a ${childName}.`,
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
      timeline: addTimeline(state, {
        title: wasSpouse ? `Divórcio: ${npc.name}` : `Término com ${npc.name}`,
        description: wasSpouse
          ? `Divórcio consensual com ${npc.name} (partilha de $${cost.toLocaleString('pt-BR')}). Você voltou à vida de solteiro(a).`
          : `Você encerrou o envolvimento com ${npc.name}.`,
        type: 'relationship',
      }),
    };
  }

  return state;
}
