import { useEffect, useState } from 'react';
import {
  Briefcase,
  Building2,
  Compass,
  FastForward,
  Heart,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react';
import { AssetsTab } from './components/AssetsTab';
import { CareerTab } from './components/CareerTab';
import { FinanceTab } from './components/FinanceTab';
import { PeopleTab } from './components/PeopleTab';
import { DAILY_ACTIONS, SKILL_LABELS } from './game/catalogs';
import {
  advanceDay,
  applyForJob,
  buyProperty,
  buyVehicle,
  calculateNetWorth,
  createInitialState,
  enrollCourse,
  enrollDegree,
  formatDate,
  getMonthlyBalanceBreakdown,
  interactNpc,
  meetNewPerson,
  openBusiness,
  performDailyAction,
  quitJob,
  requestRaise,
  resolveEventChoice,
  sellBusiness,
  sellProperty,
  sellVehicle,
  setRentHousing,
  takeOrPayDebt,
  togglePropertyRental,
  tradeInvestment,
  updateBusinessStrategy,
  upgradeBusiness,
} from './game/engine';
import type { EventChoice, GameSpeed, GameState } from './game/types';

type TabId = 'life' | 'career' | 'finance' | 'assets' | 'people';

const STORAGE_KEY = 'echolife_save_v2';

function canChoose(state: GameState, choice: EventChoice): { ok: boolean; reason?: string } {
  const req = choice.requirements;
  if (!req) return { ok: true };
  if (req.minCash && state.cash < req.minCash) {
    return { ok: false, reason: `Requer $${req.minCash.toLocaleString('pt-BR')}` };
  }
  if (req.minEnergy && state.energy < req.minEnergy) {
    return { ok: false, reason: `Requer Energia ≥ ${req.minEnergy}` };
  }
  if (req.minMind && state.mind < req.minMind) {
    return { ok: false, reason: `Requer Mente ≥ ${req.minMind}` };
  }
  if (req.minSkill && state.skills[req.minSkill.key] < req.minSkill.value) {
    return {
      ok: false,
      reason: `Requer ${SKILL_LABELS[req.minSkill.key]} ≥ ${req.minSkill.value}`,
    };
  }
  return { ok: true };
}

export function App() {
  const [state, setState] = useState<GameState | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as GameState) : null;
    } catch {
      return null;
    }
  });
  const [nameInput, setNameInput] = useState('');
  const [activeTab, setActiveTab] = useState<TabId>('life');
  const [speed, setSpeed] = useState<GameSpeed>(1);
  const [actionFilter, setActionFilter] = useState<'all' | 'wellness' | 'hustle' | 'study' | 'social'>('all');

  useEffect(() => {
    if (state) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {
        // ignore quota errors
      }
    }
  }, [state]);

  // Real-time Day-by-Day Clock Loop!
  useEffect(() => {
    if (!state || !state.isAlive || state.pendingEvent || speed === 0) return;
    const ms = speed === 1 ? 1400 : speed === 2 ? 650 : 220;
    const timer = window.setInterval(() => {
      setState((prev) => {
        if (!prev || !prev.isAlive || prev.pendingEvent) return prev;
        return advanceDay(prev);
      });
    }, ms);
    return () => window.clearInterval(timer);
  }, [speed, state?.isAlive, state?.pendingEvent, !!state]);

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    setState(createInitialState(nameInput || 'Alex'));
    setActiveTab('life');
    setSpeed(1);
  };

  const handleRestart = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(null);
    setNameInput('');
    setSpeed(1);
  };

  if (!state) {
    return (
      <div className="start-screen">
        <div className="start-card">
          <span className="pill pill-accent" style={{ marginBottom: 12 }}>
            <Sparkles size={13} /> EchoLife v2 · Simulação Dia a Dia
          </span>
          <h1>EchoLife</h1>
          <p>
            Viva dia após dia em uma cidade realista a partir dos 16 anos. Controle suas contas,
            estude, trabalhe, invista e tome decisões que ecoam anos depois.
          </p>
          <ul className="feature-bullets">
            <li>
              <Play size={15} color="var(--accent)" /> Tempo correndo dia a dia (Pausar, 1x, 2x, 5x) com pausa automática em dilemas
            </li>
            <li>
              <TrendingUp size={15} color="var(--positive)" /> Salários realistas, contas do mês detalhadas e extrato bancário real
            </li>
            <li>
              <Zap size={15} color="var(--warning)" /> 13+ ações diárias, recuperação natural de energia e Motor de Efeito Borboleta
            </li>
            <li>
              <Heart size={15} color="var(--danger)" /> Faculdades, cursos, negócios, bens, solteirão, casamento e casos secretos
            </li>
          </ul>
          <form onSubmit={handleStart}>
            <input
              id="player-name-input"
              className="text-input"
              type="text"
              placeholder="Nome do seu personagem (ex: Alex)"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              maxLength={28}
            />
            <button id="start-game-btn" type="submit" className="btn btn-primary btn-full">
              Começar aos 16 Anos
            </button>
          </form>
        </div>
      </div>
    );
  }

  const netWorth = calculateNetWorth(state);
  const balance = getMonthlyBalanceBreakdown(state);
  const dateStr = formatDate(state.day, state.month, state.year);
  const echoBanner = state.pendingEvent?.echoOriginBanner
    ? state.pendingEvent.echoOriginBanner(state)
    : undefined;
  const eventDesc = state.pendingEvent
    ? typeof state.pendingEvent.description === 'function'
      ? state.pendingEvent.description(state)
      : state.pendingEvent.description
    : '';

  const filteredActions = DAILY_ACTIONS.filter(
    (a) => actionFilter === 'all' || a.category === actionFilter
  );

  return (
    <div className="app-shell">
      {/* Sticky Top Header with Live Clock & Speed Controls */}
      <header className="top-header">
        <div className="header-row-1">
          <div className="identity-block">
            <div className="age-badge">{state.age}a</div>
            <div className="identity-meta">
              <h1>{state.playerName}</h1>
              <span>{dateStr}</span>
            </div>
          </div>

          <div className="money-block">
            <div className="money-cash">${state.cash.toLocaleString('pt-BR')}</div>
            <div className="money-nw">
              Mês:{' '}
              <strong style={{ color: balance.netMonthly >= 0 ? 'var(--positive)' : 'var(--danger)' }}>
                {balance.netMonthly >= 0 ? '+' : ''}${balance.netMonthly.toLocaleString('pt-BR')}
              </strong>{' '}
              · Patr.: ${netWorth.toLocaleString('pt-BR')}
            </div>
          </div>
        </div>

        {/* Live Time Controls Bar */}
        <div className="clock-bar">
          <div className="clock-info">
            {state.pendingEvent ? (
              <span className="pill pill-warning">⏸ Pausado — Dilema aguardando escolha</span>
            ) : speed === 0 ? (
              <span className="pill">⏸ Tempo Pausado</span>
            ) : (
              <span className="pill pill-positive">● Dia {state.day}/30 · Pagto dia 05 · Contas dia 10</span>
            )}
          </div>
          <div className="speed-controls">
            <button
              className={`speed-btn ${speed === 0 ? 'active' : ''}`}
              onClick={() => setSpeed(0)}
              title="Pausar tempo"
            >
              <Pause size={13} />
            </button>
            <button
              className={`speed-btn ${speed === 1 ? 'active' : ''}`}
              onClick={() => setSpeed(1)}
              title="Velocidade normal (1x)"
            >
              <Play size={13} /> 1x
            </button>
            <button
              className={`speed-btn ${speed === 2 ? 'active' : ''}`}
              onClick={() => setSpeed(2)}
              title="Rápido (2x)"
            >
              2x
            </button>
            <button
              className={`speed-btn ${speed === 5 ? 'active' : ''}`}
              onClick={() => setSpeed(5)}
              title="Muito rápido (5x)"
            >
              <FastForward size={13} /> 5x
            </button>
          </div>
        </div>

        {/* Transparent Vital Bars */}
        <div className="vitals-grid">
          <div className="vital-item">
            <div className="vital-head">
              <span>Saúde</span>
              <span className="vital-val">{state.health}</span>
            </div>
            <div className="bar-track">
              <div
                className={`bar-fill ${state.health < 30 ? 'bar-danger' : 'bar-health'}`}
                style={{ width: `${state.health}%` }}
              />
            </div>
          </div>
          <div className="vital-item">
            <div className="vital-head">
              <span>Mente</span>
              <span className="vital-val">{state.mind}</span>
            </div>
            <div className="bar-track">
              <div
                className={`bar-fill ${state.mind < 30 ? 'bar-danger' : 'bar-mind'}`}
                style={{ width: `${state.mind}%` }}
              />
            </div>
          </div>
          <div className="vital-item">
            <div className="vital-head">
              <span>Energia</span>
              <span className="vital-val">{state.energy}</span>
            </div>
            <div className="bar-track">
              <div
                className={`bar-fill ${state.energy < 25 ? 'bar-danger' : 'bar-energy'}`}
                style={{ width: `${state.energy}%` }}
              />
            </div>
          </div>
          <div className="vital-item">
            <div className="vital-head">
              <span>Reputação</span>
              <span className="vital-val">{state.reputation}</span>
            </div>
            <div className="bar-track">
              <div className="bar-fill bar-rep" style={{ width: `${state.reputation}%` }} />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="main-content">
        {/* Global Pending Dilemma Alert if player is on another tab */}
        {state.pendingEvent && activeTab !== 'life' && (
          <button
            className="echo-banner"
            style={{ width: '100%', justifyContent: 'space-between', cursor: 'pointer', border: '1px solid var(--warning)' }}
            onClick={() => setActiveTab('life')}
          >
            <span>⚡ Novo dilema: <strong>{state.pendingEvent.title}</strong></span>
            <span>Responder →</span>
          </button>
        )}

        {/* End of Life */}
        {!state.isAlive && (
          <div className="event-card">
            <span className="pill pill-accent" style={{ marginBottom: 8 }}>
              Biografia Final · {state.age} anos
            </span>
            <h2>O Legado de {state.playerName}</h2>
            <p className="event-desc">{state.deathReason}</p>
            <div className="kv-grid" style={{ marginBottom: 16 }}>
              <div className="kv-box">
                <div className="kv-label">Patrimônio Final</div>
                <div className="kv-val">${netWorth.toLocaleString('pt-BR')}</div>
              </div>
              <div className="kv-box">
                <div className="kv-label">Ecos do Efeito Borboleta</div>
                <div className="kv-val">{state.echoes.length}</div>
              </div>
            </div>
            <button className="btn btn-primary btn-full" onClick={handleRestart}>
              <RotateCcw size={16} /> Viver Uma Nova História
            </button>
          </div>
        )}

        {/* TAB 1: VIDA */}
        {activeTab === 'life' && state.isAlive && (
          <>
            {/* Active Dilemma */}
            {state.pendingEvent && (
              <section className="event-card" aria-label="Dilema Atual">
                {echoBanner && (
                  <div className="echo-banner">
                    <Sparkles size={15} /> {echoBanner}
                  </div>
                )}
                <div className="card-header" style={{ marginBottom: 4 }}>
                  <h2 className="card-title">{state.pendingEvent.title}</h2>
                  <span className="pill pill-warning">Decisão Necessária</span>
                </div>
                <p className="event-desc">{eventDesc}</p>
                <div className="choices-list">
                  {state.pendingEvent.choices.map((choice) => {
                    const check = canChoose(state, choice);
                    return (
                      <button
                        key={choice.id}
                        className="choice-btn"
                        disabled={!check.ok}
                        onClick={() => setState((s) => (s ? resolveEventChoice(s, choice) : s))}
                      >
                        <span className="choice-label">{choice.label}</span>
                        <span className="choice-hint">
                          {check.ok ? choice.hint : `🔒 ${check.reason} · ${choice.hint}`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Central de Ações do Dia */}
            <section className="card">
              <div className="card-header">
                <div>
                  <h2 className="card-title">
                    <Zap size={18} /> Ações do Dia
                  </h2>
                  <div className="card-subtitle">Clique livremente enquanto os dias passam</div>
                </div>
              </div>

              <div className="subtabs" style={{ marginBottom: 12 }}>
                {(
                  [
                    ['all', 'Todas'],
                    ['wellness', 'Bem-Estar'],
                    ['hustle', 'Dinheiro'],
                    ['study', 'Estudo'],
                    ['social', 'Lazer'],
                  ] as const
                ).map(([k, label]) => (
                  <button
                    key={k}
                    className={`subtab ${actionFilter === k ? 'active' : ''}`}
                    onClick={() => setActionFilter(k)}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="actions-grid">
                {filteredActions.map((act) => {
                  const cdUntil = state.actionCooldowns[act.id] || 0;
                  const daysLeft = Math.max(0, cdUntil - state.totalDays);
                  const ageLocked = !!act.minAge && state.age < act.minAge;
                  const jobLocked = act.id === 'act_overtime' && !state.currentJobId;
                  const cantAfford = state.cash < act.cost || state.energy < act.energyCost;
                  const disabled = daysLeft > 0 || ageLocked || jobLocked || cantAfford || !!state.pendingEvent;

                  return (
                    <button
                      key={act.id}
                      className="action-card-btn"
                      disabled={disabled}
                      onClick={() => setState((s) => (s ? performDailyAction(s, act.id) : s))}
                    >
                      <div className="action-card-top">
                        <strong>{act.label}</strong>
                        {daysLeft > 0 ? (
                          <span className="pill">{daysLeft}d</span>
                        ) : ageLocked ? (
                          <span className="pill pill-warning">18+</span>
                        ) : jobLocked ? (
                          <span className="pill">Sem emprego</span>
                        ) : act.cost > 0 ? (
                          <span className="pill pill-danger">-${act.cost}</span>
                        ) : (
                          <span className="pill pill-positive">Grátis</span>
                        )}
                      </div>
                      <div className="action-card-hint">{act.effectsHint}</div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Timeline Feed */}
            <section className="card">
              <div className="card-header">
                <h2 className="card-title">Linha do Tempo</h2>
                <button className="btn btn-secondary btn-sm" onClick={handleRestart}>
                  <RotateCcw size={13} /> Nova Vida
                </button>
              </div>
              <div className="timeline-list">
                {state.timeline.map((item) => (
                  <div key={item.id} className={`timeline-item type-${item.type}`}>
                    <div className="timeline-meta">
                      {item.dateLabel} · {item.age} anos
                      {item.echoOriginText ? ` · ✨ ${item.echoOriginText}` : ''}
                    </div>
                    <div className="timeline-title">{item.title}</div>
                    <div className="timeline-desc">{item.description}</div>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {/* TAB 2: CARREIRA & ESTUDOS */}
        {activeTab === 'career' && (
          <CareerTab
            state={state}
            onEnrollDegree={(id, mode) => setState((s) => (s ? enrollDegree(s, id, mode) : s))}
            onEnrollCourse={(id) => setState((s) => (s ? enrollCourse(s, id) : s))}
            onApplyJob={(id) => setState((s) => (s ? applyForJob(s, id) : s))}
            onRequestRaise={() => setState((s) => (s ? requestRaise(s) : s))}
            onQuitJob={() => setState((s) => (s ? quitJob(s) : s))}
          />
        )}

        {/* TAB 3: FINANÇAS & CONTAS */}
        {activeTab === 'finance' && (
          <FinanceTab
            state={state}
            onTrade={(id, amt) => setState((s) => (s ? tradeInvestment(s, id, amt) : s))}
            onDebtAction={(amt, isStudent) =>
              setState((s) => (s ? takeOrPayDebt(s, amt, isStudent) : s))
            }
          />
        )}

        {/* TAB 4: PATRIMÔNIO & NEGÓCIOS */}
        {activeTab === 'assets' && (
          <AssetsTab
            state={state}
            onSetRent={(status) => setState((s) => (s ? setRentHousing(s, status) : s))}
            onBuyProperty={(id, fin) => setState((s) => (s ? buyProperty(s, id, fin) : s))}
            onToggleRental={(id) => setState((s) => (s ? togglePropertyRental(s, id) : s))}
            onSellProperty={(id) => setState((s) => (s ? sellProperty(s, id) : s))}
            onBuyVehicle={(id) => setState((s) => (s ? buyVehicle(s, id) : s))}
            onSellVehicle={(id) => setState((s) => (s ? sellVehicle(s, id) : s))}
            onOpenBusiness={(id) => setState((s) => (s ? openBusiness(s, id) : s))}
            onBusinessStrategy={(id, strat) =>
              setState((s) => (s ? updateBusinessStrategy(s, id, strat) : s))
            }
            onUpgradeBusiness={(id) => setState((s) => (s ? upgradeBusiness(s, id) : s))}
            onSellBusiness={(id) => setState((s) => (s ? sellBusiness(s, id) : s))}
          />
        )}

        {/* TAB 5: PESSOAS & ECOS */}
        {activeTab === 'people' && (
          <PeopleTab
            state={state}
            onMeetNew={() => setState((s) => (s ? meetNewPerson(s) : s))}
            onInteract={(npcId, action) =>
              setState((s) => (s ? interactNpc(s, npcId, action) : s))
            }
          />
        )}
      </main>

      {/* Bottom 5-Tab Navigation */}
      <nav className="bottom-nav" aria-label="Navegação Principal">
        <button
          id="nav-life"
          className={`nav-btn ${activeTab === 'life' ? 'active' : ''}`}
          onClick={() => setActiveTab('life')}
        >
          <Compass size={19} />
          <span>{state.pendingEvent ? 'Vida ●' : 'Vida'}</span>
        </button>
        <button
          id="nav-career"
          className={`nav-btn ${activeTab === 'career' ? 'active' : ''}`}
          onClick={() => setActiveTab('career')}
        >
          <Briefcase size={19} />
          <span>Carreira</span>
        </button>
        <button
          id="nav-finance"
          className={`nav-btn ${activeTab === 'finance' ? 'active' : ''}`}
          onClick={() => setActiveTab('finance')}
        >
          <TrendingUp size={19} />
          <span>Finanças</span>
        </button>
        <button
          id="nav-assets"
          className={`nav-btn ${activeTab === 'assets' ? 'active' : ''}`}
          onClick={() => setActiveTab('assets')}
        >
          <Building2 size={19} />
          <span>Patrimônio</span>
        </button>
        <button
          id="nav-people"
          className={`nav-btn ${activeTab === 'people' ? 'active' : ''}`}
          onClick={() => setActiveTab('people')}
        >
          <Users size={19} />
          <span>Pessoas</span>
        </button>
      </nav>
    </div>
  );
}

export default App;
