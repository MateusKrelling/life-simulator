export type SkillKey = 'tech' | 'communication' | 'finance' | 'creativity' | 'craft';

export type EconomyPhase = 'boom' | 'stable' | 'inflation' | 'recession';

export type AssetClassId = 'fixed_income' | 'stocks' | 'reits' | 'crypto';

export type GameSpeed = 0 | 1 | 2 | 5;

export type BusinessStrategy = 'grow' | 'profit' | 'lean';

export type NpcRole =
  | 'family'
  | 'friend'
  | 'partner'
  | 'spouse'
  | 'affair'
  | 'fling'
  | 'mentor'
  | 'rival'
  | 'child';

export type HousingStatus = 'parents' | 'shared' | 'rent_studio' | 'rent_apt' | 'owned';

export interface Skills {
  tech: number;
  communication: number;
  finance: number;
  creativity: number;
  craft: number;
}

export interface DailyActionDef {
  id: string;
  label: string;
  category: 'wellness' | 'hustle' | 'study' | 'social';
  description: string;
  cooldownDays: number;
  cost: number;
  energyCost: number;
  minAge?: number;
  skillKey?: SkillKey;
  effectsHint: string;
}

export interface DegreeDef {
  id: string;
  name: string;
  area: SkillKey;
  secondaryArea?: SkillKey;
  durationMonths: number;
  tuitionPerMonth: number;
  publicMinSkill: number;
  isPostGrad?: boolean;
  description: string;
}

export interface ActiveDegree {
  degreeId: string;
  daysCompleted: number;
  totalDays: number;
  mode: 'public' | 'private' | 'financed';
}

export interface CourseDef {
  id: string;
  name: string;
  skill: SkillKey;
  secondarySkill?: SkillKey;
  durationDays: number;
  cost: number;
  skillGain: number;
  description: string;
}

export interface ActiveCourse {
  courseId: string;
  daysCompleted: number;
  totalDays: number;
}

export interface JobDef {
  id: string;
  title: string;
  sector: string;
  level: 1 | 2 | 3 | 4;
  minAge: number;
  monthlySalary: number;
  requiredDegreeIds?: string[];
  requiredSkills: Partial<Skills>;
  dailyEnergyDrain: number;
  dailyMindDrain: number;
  monthlySkillGrowth: Partial<Skills>;
  nextJobId?: string;
}

export interface InvestmentPosition {
  id: AssetClassId;
  invested: number;
  currentValue: number;
  lastMonthReturnPct: number;
}

export interface PropertyDef {
  id: string;
  name: string;
  price: number;
  monthlyMaintenance: number;
  monthlyRentalIncome: number;
  mindBonus: number;
  reputationBonus: number;
  description: string;
}

export interface OwnedProperty {
  instanceId: string;
  defId: string;
  name: string;
  currentValue: number;
  mortgageRemaining: number;
  mortgageMonthlyPayment: number;
  monthlyMaintenance: number;
  monthlyRentalIncome: number;
  isPrimaryResidence: boolean;
  isRentedOut: boolean;
}

export interface VehicleDef {
  id: string;
  name: string;
  price: number;
  monthlyMaintenance: number;
  dailyEnergyBonus: number;
  reputationBonus: number;
  description: string;
}

export interface OwnedVehicle {
  instanceId: string;
  defId: string;
  name: string;
  currentValue: number;
  monthlyMaintenance: number;
  dailyEnergyBonus: number;
  reputationBonus: number;
}

export interface BusinessDef {
  id: string;
  name: string;
  sector: SkillKey;
  startupCost: number;
  baseMonthlyRevenue: number;
  baseMonthlyCost: number;
  minSkill: number;
  description: string;
}

export interface OwnedBusiness {
  instanceId: string;
  defId: string;
  name: string;
  sector: SkillKey;
  level: number;
  capitalInvested: number;
  valuation: number;
  lastRevenue: number;
  lastCost: number;
  lastProfit: number;
  strategy: BusinessStrategy;
  monthsActive: number;
}

export interface Npc {
  id: string;
  name: string;
  age: number;
  occupation: string;
  role: NpcRole;
  affinity: number;
  trust: number;
  suspicion: number;
  isSecret?: boolean;
  livingTogether?: boolean;
  memories: string[];
  personality: string;
}

export interface EchoRecord {
  id: string;
  tag: string;
  title: string;
  summary: string;
  originAge: number;
  originDate: string;
  category: 'career' | 'finance' | 'relationship' | 'ethics' | 'lifestyle';
  triggered: boolean;
  triggeredAge?: number;
  resolutionNote?: string;
}

export interface TimelineEntry {
  id: string;
  dateLabel: string;
  age: number;
  title: string;
  description: string;
  type: 'event' | 'echo' | 'finance' | 'career' | 'relationship' | 'milestone';
  echoOriginText?: string;
}

export interface BankTransaction {
  id: string;
  dateLabel: string;
  label: string;
  category: 'income' | 'bill' | 'investment' | 'asset' | 'lifestyle';
  amount: number; // positive = credit, negative = debit
}

export interface MonthlyBalanceBreakdown {
  incomes: { label: string; amount: number }[];
  bills: { label: string; amount: number }[];
  totalIncome: number;
  totalBills: number;
  netMonthly: number;
}

export interface EventChoice {
  id: string;
  label: string;
  hint: string;
  requirements?: {
    minCash?: number;
    minEnergy?: number;
    minMind?: number;
    minSkill?: { key: SkillKey; value: number };
  };
  effects: {
    cash?: number;
    health?: number;
    mind?: number;
    energy?: number;
    reputation?: number;
    skills?: Partial<Skills>;
    npcAffinityDelta?: {
      roleOrId: string;
      affinity?: number;
      trust?: number;
      suspicion?: number;
      memory?: string;
    };
    plantEcho?: {
      tag: string;
      title: string;
      summary: string;
      category: EchoRecord['category'];
    };
    resolveEchoTag?: {
      tag: string;
      resolutionNote: string;
    };
    addTrait?: string;
  };
  outcomeText: string;
}

export interface GameEvent {
  id: string;
  title: string;
  category: 'dilemma' | 'echo' | 'career' | 'finance' | 'relationship' | 'business' | 'lifestyle';
  minAge?: number;
  maxAge?: number;
  requiredEchoTag?: string;
  minEchoDaysDiff?: number;
  condition?: (state: GameState) => boolean;
  description: string | ((state: GameState) => string);
  echoOriginBanner?: (state: GameState) => string | undefined;
  choices: EventChoice[];
}

export interface GameState {
  playerName: string;
  age: number;
  day: number; // 1..30
  month: number; // 1..12
  year: number; // starts 2026
  totalDays: number;
  isAlive: boolean;
  deathReason?: string;

  // Vital stats (0-100)
  health: number;
  mind: number;
  energy: number;
  reputation: number;

  // Money & Economy
  cash: number;
  debt: number;
  studentDebt: number;
  economy: EconomyPhase;
  interestRateAnnual: number;
  investments: Record<AssetClassId, InvestmentPosition>;
  transactions: BankTransaction[];

  // Daily action cooldowns (stores totalDays when available again)
  actionCooldowns: Record<string, number>;

  // Skills & Education
  skills: Skills;
  highSchoolCompleted: boolean;
  completedDegreeIds: string[];
  activeDegree: ActiveDegree | null;
  completedCourseIds: string[];
  activeCourse: ActiveCourse | null;

  // Career
  currentJobId: string | null;
  salaryBonusPct: number;
  monthsInCurrentJob: number;
  jobPerformance: number;

  // Assets & Businesses
  housingStatus: HousingStatus;
  properties: OwnedProperty[];
  vehicles: OwnedVehicle[];
  businesses: OwnedBusiness[];

  // Relationships & Identity
  npcs: Npc[];
  traits: string[];
  echoes: EchoRecord[];
  seenEventIds: string[];

  // UI & Narrative Flow
  pendingEvent: GameEvent | null;
  timeline: TimelineEntry[];
}
