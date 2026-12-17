import { useEffect, useState } from 'react';
import {
  Activity,
  Briefcase,
  Building2,
  Compass,
  FastForward,
  Heart,
  RotateCcw,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import { AssetsTab } from './components/AssetsTab';
import { CareerTab } from './components/CareerTab';
import { FinanceTab } from './components/FinanceTab';
import { PeopleTab } from './components/PeopleTab';
import { QUARTER_NAMES, SKILL_LABELS } from './game/catalogs';
import {
  advanceQuarter,
  applyForJob,
  buyProperty,
  buyVehicle,
  calculateNetWorth,
  createInitialState,
  enrollCourse,
  enrollDegree,
  interactNpc,
  meetNewPerson,
  openBusiness,
  quitJob,
  resolveEventChoice,
  sellBusiness,
  sellProperty,
  sellVehicle,
  setFocusBlock,
  setRentHousing,
  takeOrPayDebt,
  togglePropertyRental,
  tradeInvestment,
  updateBusinessStrategy,
  upgradeBusiness,
} from './game/engine';
import type { EventChoice, FocusKey, GameState } from './game/types';

type TabId = 'life' | 'career' | 'finance' | 'assets' | 'people';

const STORAGE_KEY = 'echolife_save_v1';

const FOCUS_META: Record<FocusKey, { label: string; hint: string }> = {
  study: { label: 'Estudos', hint: '+Habilidades · -Energia' },
  career: { label: 'Carreira', hint: '+Desempenho & Rep · -Energia' },
  health: { label: 'Saúde', hint: '+Saúde, Energia & Mente' },
  social: { label: 'Social', hint: '+Afinidade & Comunicação' },
  rest: { label: 'Descanso', hint: '+Energia & Mente' },
};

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

  useEffect(() => {
    if (state) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {
        // ignore storage quota errors
      }
    }
  }, [state]);

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    const initial = createInitialState(nameInput || 'Alex');
    setState(initial);
    setActiveTab('life');
  };

  const handleRestart = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(null);
    setNameInput('');
  };

  if (!state) {
    return (
      <div className="start-screen">
        <div className="start-card">
          <span className="pill pill-accent" style={{ marginBottom: 12 }}>
            <Sparkles size={13} /> Protótipo MVP v1 · Ritmo Trimestral
          </span>
          <h1>EchoLife</h1>
          <p>
            Um simulador de vida realista onde você começa aos 16 anos e cada escolha — nos estudos,
            no dinheiro, nos negócios ou no amor — ecoa anos depois.
          </p>
          <ul className="feature-bullets">
            <li>
              <Sparkles size={15} color="var(--warning)" /> Motor de Efeito Borboleta com memórias de longo prazo
            </li>
            <li>
              <Briefcase size={15} color="var(--accent)" /> 9 Faculdades/MBA, 13 Cursos Livres e 21 Profissões
            </li>
            <li>
              <TrendingUp size={15} color="var(--positive)" /> Investimentos, Ciclos Econômicos, Negócios, Casas e Carros
            </li>
            <li>
              <Heart size={15} color="var(--danger)" /> Solteirão, Namoro, Casamento, Filhos e Casos Secretos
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
  const focusUsed = Object.values(state.focus).reduce((a, b) => a + b, 0);
  const echoBanner = state.pendingEvent?.echoOriginBanner
    ? state.pendingEvent.echoOriginBanner(state)
    : undefined;
  const eventDesc = state.pendingEvent
    ? typeof state.pendingEvent.description === 'function'
      ? state.pendingEvent.description(state)
      : state.pendingEvent.description
    : '';

  return (
    <div className="app-shell">
      {/* Sticky Transparent Top Vital Header */}
      <header className="top-header">
        <div className="header-row-1">
          <div className="identity-block">
            <div className="age-badge">{state.age} anos</div>
            <div className="identity-meta">
              <h1>{state.playerName}</h1>
              <span>{QUARTER_NAMES[state.quarter]}</span>
            </div>
          </div>
          <div className="money-block">
            <div className="money-cash">${state.cash.toLocaleString('pt-BR')}</div>
            <div className="money-nw">Patrimônio: ${netWorth.toLocaleString('pt-BR')}</div>
          </div>
        </div>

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

      {/* Main Active Tab Content */}
      <main className="main-content">
        {/* End of Life Summary */}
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
              <div className="kv-box">
                <div className="kv-label">Formações Concluídas</div>
                <div className="kv-val">
                  {state.completedDegreeIds.length} Faculdades · {state.completedCourseIds.length} Cursos
                </div>
              </div>
              <div className="kv-box">
                <div className="kv-label">Traços de Identidade</div>
                <div className="kv-val">{state.traits.join(', ') || 'Equilibrado'}</div>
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
            {/* Active Dilemma / Echo Card */}
            {state.pendingEvent ? (
              <section className="event-card" aria-label="Dilema do Trimestre">
                {echoBanner && (
                  <div className="echo-banner">
                    <Sparkles size={15} /> {echoBanner}
                  </div>
                )}
                <div className="card-header" style={{ marginBottom: 4 }}>
                  <h2 className="card-title">{state.pendingEvent.title}</h2>
                  <span className="pill pill-info">Decisão de Peso</span>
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
            ) : (
              <>
                {/* Quarterly Focus Allocator */}
                <section className="card">
                  <div className="card-header">
                    <h2 className="card-title">
                      <Activity size={18} /> Foco da Rotina
                    </h2>
                    <span className="pill pill-accent">{focusUsed}/3 blocos alocados</span>
                  </div>
                  <div className="focus-grid">
                    {(Object.keys(FOCUS_META) as FocusKey[]).map((key) => (
                      <div key={key} className="focus-item">
                        <div>
                          <div style={{ fontSize: '0.84rem', fontWeight: 700 }}>{FOCUS_META[key].label}</div>
                          <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
                            {FOCUS_META[key].hint}
                          </div>
                        </div>
                        <div className="focus-controls">
                          <button
                            className="stepper-btn"
                            disabled={state.focus[key] <= 0}
                            onClick={() => setState((s) => (s ? setFocusBlock(s, key, -1) : s))}
                            aria-label={`Diminuir foco em ${FOCUS_META[key].label}`}
                          >
                            −
                          </button>
                          <strong>{state.focus[key]}</strong>
                          <button
                            className="stepper-btn"
                            disabled={focusUsed >= 3}
                            onClick={() => setState((s) => (s ? setFocusBlock(s, key, 1) : s))}
                            aria-label={`Aumentar foco em ${FOCUS_META[key].label}`}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Primary CTA: Advance Quarter */}
                <button
                  id="advance-quarter-btn"
                  className="btn btn-primary btn-full"
                  onClick={() => setState((s) => (s ? advanceQuarter(s) : s))}
                >
                  <FastForward size={18} /> Avançar para o Próximo Trimestre
                </button>
              </>
            )}

            {/* Timeline Feed */}
            <section className="card">
              <div className="card-header">
                <h2 className="card-title">Linha do Tempo</h2>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={handleRestart}
                  title="Reiniciar nova vida"
                >
                  <RotateCcw size={13} /> Nova Vida
                </button>
              </div>
              <div className="timeline-list">
                {state.timeline.map((item) => (
                  <div key={item.id} className={`timeline-item type-${item.type}`}>
                    <div className="timeline-meta">
                      {item.age} anos · T{item.quarter}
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
            onQuitJob={() => setState((s) => (s ? quitJob(s) : s))}
          />
        )}

        {/* TAB 3: FINANÇAS & INVESTIMENTOS */}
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

      {/* Mobile-First 5-Tab Bottom Navigation */}
      <nav className="bottom-nav" aria-label="Navegação Principal">
        <button
          id="nav-life"
          className={`nav-btn ${activeTab === 'life' ? 'active' : ''}`}
          onClick={() => setActiveTab('life')}
        >
          <Compass size={19} />
          <span>Vida</span>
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
