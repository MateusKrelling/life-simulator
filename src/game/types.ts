export type SkillKey = 'tech' | 'communication' | 'finance' | 'creativity' | 'craft';

export type EconomyPhase = 'boom' | 'stable' | 'inflation' | 'recession';

export type AssetClassId = 'fixed_income' | 'stocks' | 'reits' | 'crypto';

export type FocusKey = 'study' | 'career' | 'health' | 'social' | 'rest';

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

export interface DegreeDef {
  id: string;
  name: string;
  area: SkillKey;
  secondaryArea?: SkillKey;
  durationQuarters: number;
  tuitionPerQuarter: number;
  publicMinSkill: number;
  isPostGrad?: boolean;
  description: string;
}

export interface ActiveDegree {
  degreeId: string;
  quartersCompleted: number;
  mode: 'public' | 'private' | 'financed';
}

export interface CourseDef {
  id: string;
  name: string;
  skill: SkillKey;
  secondarySkill?: SkillKey;
  durationQuarters: number;
  cost: number;
  skillGain: number;
  description: string;
}

export interface ActiveCourse {
  courseId: string;
  quartersCompleted: number;
}

export interface JobDef {
  id: string;
  title: string;
  sector: string;
  level: 1 | 2 | 3 | 4;
  quarterlySalary: number;
  requiredDegreeIds?: string[];
  requiredSkills: Partial<Skills>;
  energyDrain: number;
  mindDrain: number;
  skillGrowth: Partial<Skills>;
  nextJobId?: string;
}

export interface InvestmentPosition {
  id: AssetClassId;
  invested: number;
  currentValue: number;
  lastQuarterReturnPct: number;
}

export interface PropertyDef {
  id: string;
  name: string;
  price: number;
  quarterlyMaintenance: number;
  quarterlyRentalIncome: number;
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
  mortgageQuarterlyPayment: number;
  quarterlyMaintenance: number;
  quarterlyRentalIncome: number;
  isPrimaryResidence: boolean;
  isRentedOut: boolean;
}

export interface VehicleDef {
  id: string;
  name: string;
  price: number;
  quarterlyMaintenance: number;
  energyBonus: number;
  reputationBonus: number;
  description: string;
}

export interface OwnedVehicle {
  instanceId: string;
  defId: string;
  name: string;
  currentValue: number;
  quarterlyMaintenance: number;
  energyBonus: number;
  reputationBonus: number;
}

export interface BusinessDef {
  id: string;
  name: string;
  sector: SkillKey;
  startupCost: number;
  baseRevenue: number;
  baseCost: number;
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
  morale: number;
  quartersActive: number;
}

export interface Npc {
  id: string;
  name: string;
  age: number;
  occupation: string;
  role: NpcRole;
  affinity: number; // 0-100
  trust: number; // 0-100
  suspicion: number; // 0-100 (for partner/spouse)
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
  originQuarter: number;
  category: 'career' | 'finance' | 'relationship' | 'ethics' | 'lifestyle';
  triggered: boolean;
  triggeredAge?: number;
  resolutionNote?: string;
}

export interface TimelineEntry {
  id: string;
  age: number;
  quarter: number;
  title: string;
  description: string;
  type: 'event' | 'echo' | 'finance' | 'career' | 'relationship' | 'milestone';
  echoOriginText?: string;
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
    requiresEcho?: string;
  };
  effects: {
    cash?: number;
    health?: number;
    mind?: number;
    energy?: number;
    reputation?: number;
    skills?: Partial<Skills>;
    npcAffinityDelta?: { roleOrId: string; affinity?: number; trust?: number; suspicion?: number; memory?: string };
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
    businessProfitBonus?: number;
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
  minEchoAgeDiff?: number;
  excludeEchoTag?: string;
  condition?: (state: GameState) => boolean;
  description: string | ((state: GameState) => string);
  echoOriginBanner?: (state: GameState) => string | undefined;
  choices: EventChoice[];
}

export interface FinancialSummary {
  salaryIncome: number;
  businessIncome: number;
  investmentIncome: number;
  rentalIncome: number;
  housingCost: number;
  livingCost: number;
  vehicleCost: number;
  educationCost: number;
  debtPayments: number;
  netCashFlow: number;
}

export interface GameState {
  playerName: string;
  age: number;
  quarter: 1 | 2 | 3 | 4;
  turnCount: number;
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
  lastFinancialSummary: FinancialSummary;

  // Focus allocation (total 3 blocks per quarter)
  focus: Record<FocusKey, number>;

  // Skills & Education
  skills: Skills;
  highSchoolCompleted: boolean;
  completedDegreeIds: string[];
  activeDegree: ActiveDegree | null;
  completedCourseIds: string[];
  activeCourse: ActiveCourse | null;

  // Career
  currentJobId: string | null;
  quartersInCurrentJob: number;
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
  netWorthHistory: { label: string; value: number }[];
}
