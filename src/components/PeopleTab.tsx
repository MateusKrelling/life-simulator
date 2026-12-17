import { Heart, Sparkles, UserPlus, AlertTriangle, Users } from 'lucide-react';
import type { GameState, NpcRole } from '../game/types';

interface PeopleTabProps {
  state: GameState;
  onMeetNew: () => void;
  onInteract: (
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
  ) => void;
}

const ROLE_LABELS: Record<NpcRole, { label: string; style: string }> = {
  family: { label: 'Família', style: 'pill-info' },
  friend: { label: 'Amigo(a)', style: '' },
  partner: { label: 'Namorado(a)', style: 'pill-accent' },
  spouse: { label: 'Cônjuge', style: 'pill-positive' },
  affair: { label: 'Amante (Secreto)', style: 'pill-danger' },
  fling: { label: 'Caso Casual', style: 'pill-warning' },
  mentor: { label: 'Mentor', style: 'pill-info' },
  rival: { label: 'Ex / Rival', style: 'pill-danger' },
  child: { label: 'Filho(a)', style: 'pill-positive' },
};

export function PeopleTab({ state, onMeetNew, onInteract }: PeopleTabProps) {
  const partner = state.npcs.find((n) => n.role === 'partner' || n.role === 'spouse');
  const hasAffair = state.npcs.some((n) => n.role === 'affair');

  const statusText = partner
    ? hasAffair
      ? `${partner.role === 'spouse' ? 'Casado(a)' : 'Namorando'} · Vida Dupla`
      : partner.role === 'spouse'
        ? `Casado(a) com ${partner.name}`
        : `Namorando ${partner.name}`
    : 'Solteirão / Livre';

  return (
    <>
      {/* Relationship Status & Meet People */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <Heart size={18} /> Vida Social & Amorosa
            </h2>
            <div className="card-subtitle" style={{ marginTop: 3 }}>
              Estado atual: <strong>{statusText}</strong>
            </div>
          </div>
          <button
            className="btn btn-primary btn-sm"
            disabled={state.energy < 8}
            onClick={onMeetNew}
          >
            <UserPlus size={14} /> Conhecer Alguém (-8 Energia)
          </button>
        </div>

        <div className="item-list">
          {state.npcs.map((npc) => {
            const roleMeta = ROLE_LABELS[npc.role];
            const isRomantic = npc.role === 'partner' || npc.role === 'spouse';
            const canDate = npc.role !== 'family' && npc.role !== 'child' && npc.role !== 'rival';
            return (
              <div key={npc.id} className="list-row">
                <div className="list-row-info">
                  <div className="list-row-title">
                    {npc.name} ({npc.age}a)
                    <span className={`pill ${roleMeta.style}`}>{roleMeta.label}</span>
                    {isRomantic && npc.suspicion > 15 && (
                      <span className="pill pill-danger">
                        <AlertTriangle size={11} /> Suspeita: {npc.suspicion}%
                      </span>
                    )}
                  </div>
                  <div className="list-row-desc">
                    {npc.occupation} · {npc.personality}
                    <br />
                    Afinidade: <strong>{npc.affinity}%</strong> · Confiança: <strong>{npc.trust}%</strong>
                    {npc.memories[0] && (
                      <>
                        <br />
                        <em>“{npc.memories[0]}”</em>
                      </>
                    )}
                  </div>
                </div>
                <div className="list-row-actions">
                  <button
                    className="btn btn-secondary btn-sm"
                    disabled={state.energy < 6}
                    onClick={() => onInteract(npc.id, 'hangout')}
                  >
                    Conversar
                  </button>

                  {canDate && (
                    <button
                      className="btn btn-secondary btn-sm"
                      disabled={state.cash < 180 || state.energy < 8}
                      onClick={() => onInteract(npc.id, 'date')}
                    >
                      Encontro ($180)
                    </button>
                  )}

                  {!partner && (npc.role === 'friend' || npc.role === 'fling') && state.age >= 17 && (
                    <>
                      <button
                        className="btn btn-secondary btn-sm"
                        disabled={state.cash < 150 || state.energy < 8}
                        onClick={() => onInteract(npc.id, 'fling')}
                      >
                        Caso Casual
                      </button>
                      <button
                        className="btn btn-primary btn-sm"
                        disabled={npc.affinity < 58}
                        onClick={() => onInteract(npc.id, 'start_relationship')}
                        title="Exige Afinidade ≥ 58"
                      >
                        Pedir em Namoro
                      </button>
                    </>
                  )}

                  {partner && (npc.role === 'friend' || npc.role === 'fling') && state.age >= 18 && (
                    <button
                      className="btn btn-danger btn-sm"
                      disabled={npc.affinity < 45}
                      onClick={() => onInteract(npc.id, 'start_affair')}
                      title="Inicia caso secreto (aumenta risco de descoberta!)"
                    >
                      Caso Secreto
                    </button>
                  )}

                  {npc.role === 'partner' && state.age >= 20 && (
                    <button
                      className="btn btn-primary btn-sm"
                      disabled={npc.affinity < 75 || npc.trust < 65 || state.cash < 2500}
                      onClick={() => onInteract(npc.id, 'propose')}
                      title="Exige Afinidade ≥ 75, Confiança ≥ 65 e $2.500"
                    >
                      Casar ($2.5k)
                    </button>
                  )}

                  {npc.role === 'spouse' && state.age >= 20 && (
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => onInteract(npc.id, 'have_child')}
                    >
                      Ter Filho(a)
                    </button>
                  )}

                  {(npc.role === 'partner' || npc.role === 'spouse' || npc.role === 'affair' || npc.role === 'fling') && (
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => onInteract(npc.id, 'breakup')}
                    >
                      {npc.role === 'spouse' ? 'Divorciar' : 'Encerrar'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Identity Traits */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">
            <Users size={18} /> Traços de Identidade
          </h2>
        </div>
        {state.traits.length === 0 ? (
          <p className="card-subtitle">Suas escolhas nos dilemas vão moldar quem você se torna.</p>
        ) : (
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {state.traits.map((t) => (
              <span key={t} className="pill pill-accent">
                {t}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Butterfly Effect Echoes Map */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">
            <Sparkles size={18} /> Mapa de Ecos (Efeito Borboleta)
          </h2>
          <span className="pill pill-warning">{state.echoes.length} registrados</span>
        </div>
        {state.echoes.length === 0 ? (
          <p className="card-subtitle">
            Nenhuma semente de Efeito Borboleta plantada ainda. Decisões importantes aparecerão aqui e voltarão anos depois.
          </p>
        ) : (
          <div className="item-list">
            {state.echoes.map((e) => (
              <div key={e.id} className="list-row">
                <div className="list-row-info">
                  <div className="list-row-title">
                    {e.title}
                    <span className={`pill ${e.triggered ? 'pill-positive' : 'pill-warning'}`}>
                      {e.triggered ? `Ecoou aos ${e.triggeredAge}a` : `Plantado aos ${e.originAge}a`}
                    </span>
                  </div>
                  <div className="list-row-desc">
                    {e.summary}
                    {e.resolutionNote && (
                      <>
                        <br />
                        <strong>Desfecho:</strong> {e.resolutionNote}
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
