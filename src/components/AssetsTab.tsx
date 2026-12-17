import { useState } from 'react';
import { Building2, Home, Car, Store, Lock } from 'lucide-react';
import { BUSINESSES, PROPERTIES, RENT_OPTIONS, SKILL_LABELS, VEHICLES } from '../game/catalogs';
import type { BusinessStrategy, GameState, HousingStatus } from '../game/types';

interface AssetsTabProps {
  state: GameState;
  onSetRent: (status: Exclude<HousingStatus, 'owned'>) => void;
  onBuyProperty: (defId: string, financed: boolean) => void;
  onToggleRental: (instanceId: string) => void;
  onSellProperty: (instanceId: string) => void;
  onBuyVehicle: (defId: string) => void;
  onSellVehicle: (instanceId: string) => void;
  onOpenBusiness: (defId: string) => void;
  onBusinessStrategy: (instanceId: string, strategy: BusinessStrategy) => void;
  onUpgradeBusiness: (instanceId: string) => void;
  onSellBusiness: (instanceId: string) => void;
}

export function AssetsTab({
  state,
  onSetRent,
  onBuyProperty,
  onToggleRental,
  onSellProperty,
  onBuyVehicle,
  onSellVehicle,
  onOpenBusiness,
  onBusinessStrategy,
  onUpgradeBusiness,
  onSellBusiness,
}: AssetsTabProps) {
  const [section, setSection] = useState<'businesses' | 'housing' | 'vehicles'>('businesses');
  const under18 = state.age < 18;

  return (
    <>
      {under18 && (
        <div className="echo-banner" style={{ marginBottom: 0 }}>
          <Lock size={14} /> Você tem {state.age} anos. Abrir empresas, comprar imóveis/veículos e alugar sozinho libera aos 18 anos.
        </div>
      )}

      <div className="subtabs">
        <button className={`subtab ${section === 'businesses' ? 'active' : ''}`} onClick={() => setSection('businesses')}>
          <Store size={13} style={{ marginRight: 5, verticalAlign: -2 }} />
          Negócios ({state.businesses.length})
        </button>
        <button className={`subtab ${section === 'housing' ? 'active' : ''}`} onClick={() => setSection('housing')}>
          <Home size={13} style={{ marginRight: 5, verticalAlign: -2 }} />
          Casas & Imóveis ({state.properties.length})
        </button>
        <button className={`subtab ${section === 'vehicles' ? 'active' : ''}`} onClick={() => setSection('vehicles')}>
          <Car size={13} style={{ marginRight: 5, verticalAlign: -2 }} />
          Carros & Veículos ({state.vehicles.length})
        </button>
      </div>

      {section === 'businesses' && (
        <>
          {state.businesses.length > 0 && (
            <div className="card">
              <div className="card-header">
                <h2 className="card-title">
                  <Building2 size={18} /> Suas Empresas
                </h2>
              </div>
              <div className="item-list">
                {state.businesses.map((biz) => {
                  const upgradeCost = Math.round(biz.capitalInvested * 0.75 * biz.level);
                  return (
                    <div key={biz.instanceId} className="list-row">
                      <div className="list-row-info">
                        <div className="list-row-title">
                          {biz.name}
                          <span className="pill pill-info">Nível {biz.level}</span>
                          <span className={`pill ${biz.lastProfit >= 0 ? 'pill-positive' : 'pill-danger'}`}>
                            Último mês: {biz.lastProfit >= 0 ? '+' : ''}${biz.lastProfit.toLocaleString('pt-BR')}
                          </span>
                        </div>
                        <div className="list-row-desc">
                          Valuation: <strong>${biz.valuation.toLocaleString('pt-BR')}</strong> · Receita: $
                          {biz.lastRevenue.toLocaleString('pt-BR')} · Custos: ${biz.lastCost.toLocaleString('pt-BR')}
                        </div>
                      </div>
                      <div className="list-row-actions">
                        {(['grow', 'profit', 'lean'] as BusinessStrategy[]).map((strat) => (
                          <button
                            key={strat}
                            className={`btn btn-sm ${biz.strategy === strat ? 'btn-primary' : 'btn-secondary'}`}
                            onClick={() => onBusinessStrategy(biz.instanceId, strat)}
                          >
                            {strat === 'grow' ? 'Crescer' : strat === 'profit' ? 'Lucro' : 'Enxuto'}
                          </button>
                        ))}
                        {biz.level < 5 && (
                          <button
                            className="btn btn-secondary btn-sm"
                            disabled={state.cash < upgradeCost}
                            onClick={() => onUpgradeBusiness(biz.instanceId)}
                          >
                            Expandir (${upgradeCost.toLocaleString('pt-BR')})
                          </button>
                        )}
                        <button className="btn btn-danger btn-sm" onClick={() => onSellBusiness(biz.instanceId)}>
                          Vender (Exit)
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Abrir Novo Negócio</h2>
              <span className="card-subtitle">Lucros caem todo dia 05</span>
            </div>
            <div className="item-list">
              {BUSINESSES.map((b) => {
                const hasSkill = state.skills[b.sector] >= b.minSkill;
                const hasCash = state.cash >= b.startupCost;
                return (
                  <div key={b.id} className="list-row">
                    <div className="list-row-info">
                      <div className="list-row-title">
                        {b.name}
                        <span className="pill">${b.startupCost.toLocaleString('pt-BR')}</span>
                      </div>
                      <div className="list-row-desc">
                        {b.description} · Exige {SKILL_LABELS[b.sector]} ≥ {b.minSkill}
                      </div>
                    </div>
                    <div className="list-row-actions">
                      <button
                        className="btn btn-primary btn-sm"
                        disabled={under18 || !hasSkill || !hasCash}
                        onClick={() => onOpenBusiness(b.id)}
                      >
                        {under18 ? '18+' : 'Inaugurar'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      {section === 'housing' && (
        <>
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Moradia Atual</h2>
              <span className="pill pill-accent">
                {state.housingStatus === 'owned' ? 'Imóvel Próprio' : RENT_OPTIONS[state.housingStatus].label}
              </span>
            </div>
            <div className="item-list">
              {(Object.keys(RENT_OPTIONS) as Exclude<HousingStatus, 'owned'>[]).map((key) => {
                const opt = RENT_OPTIONS[key];
                const isCurrent = state.housingStatus === key;
                return (
                  <div key={key} className="list-row">
                    <div className="list-row-info">
                      <div className="list-row-title">
                        {opt.label}
                        <span className="pill">${opt.monthlyCost.toLocaleString('pt-BR')}/mês</span>
                      </div>
                      <div className="list-row-desc">{opt.desc}</div>
                    </div>
                    <div className="list-row-actions">
                      {isCurrent ? (
                        <span className="pill pill-positive">Morando Aqui</span>
                      ) : (
                        <button
                          className="btn btn-secondary btn-sm"
                          disabled={under18 && key !== 'parents'}
                          onClick={() => onSetRent(key)}
                        >
                          Mudar
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {state.properties.length > 0 && (
            <div className="card">
              <div className="card-header">
                <h2 className="card-title">Seus Imóveis Próprios</h2>
              </div>
              <div className="item-list">
                {state.properties.map((p) => (
                  <div key={p.instanceId} className="list-row">
                    <div className="list-row-info">
                      <div className="list-row-title">
                        {p.name}
                        <span className={`pill ${p.isPrimaryResidence ? 'pill-accent' : 'pill-positive'}`}>
                          {p.isPrimaryResidence
                            ? 'Residência Principal'
                            : `Alugado (+$${p.monthlyRentalIncome.toLocaleString('pt-BR')}/mês)`}
                        </span>
                      </div>
                      <div className="list-row-desc">
                        Valor: <strong>${p.currentValue.toLocaleString('pt-BR')}</strong> · Financiamento: $
                        {p.mortgageRemaining.toLocaleString('pt-BR')} · Manutenção: ${p.monthlyMaintenance.toLocaleString('pt-BR')}/mês
                      </div>
                    </div>
                    <div className="list-row-actions">
                      <button className="btn btn-secondary btn-sm" onClick={() => onToggleRental(p.instanceId)}>
                        {p.isPrimaryResidence ? 'Colocar p/ Alugar' : 'Morar Aqui'}
                      </button>
                      <button className="btn btn-danger btn-sm" onClick={() => onSellProperty(p.instanceId)}>
                        Vender
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Comprar Imóveis</h2>
              <span className="card-subtitle">Moradia própria ou renda mensal de aluguel</span>
            </div>
            <div className="item-list">
              {PROPERTIES.map((prop) => {
                const downPayment = Math.round(prop.price * 0.2);
                return (
                  <div key={prop.id} className="list-row">
                    <div className="list-row-info">
                      <div className="list-row-title">
                        {prop.name}
                        <span className="pill">${prop.price.toLocaleString('pt-BR')}</span>
                      </div>
                      <div className="list-row-desc">
                        {prop.description} · Aluguel potencial: +${prop.monthlyRentalIncome.toLocaleString('pt-BR')}/mês
                      </div>
                    </div>
                    <div className="list-row-actions">
                      <button
                        className="btn btn-secondary btn-sm"
                        disabled={under18 || state.cash < downPayment}
                        onClick={() => onBuyProperty(prop.id, true)}
                      >
                        Financiar (${downPayment.toLocaleString('pt-BR')})
                      </button>
                      <button
                        className="btn btn-primary btn-sm"
                        disabled={under18 || state.cash < prop.price}
                        onClick={() => onBuyProperty(prop.id, false)}
                      >
                        À Vista
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      {section === 'vehicles' && (
        <>
          {state.vehicles.length > 0 && (
            <div className="card">
              <div className="card-header">
                <h2 className="card-title">Sua Garagem</h2>
              </div>
              <div className="item-list">
                {state.vehicles.map((v) => (
                  <div key={v.instanceId} className="list-row">
                    <div className="list-row-info">
                      <div className="list-row-title">
                        {v.name}
                        <span className="pill pill-accent">+{v.dailyEnergyBonus} Energia/dia</span>
                      </div>
                      <div className="list-row-desc">
                        Valor: ${v.currentValue.toLocaleString('pt-BR')} · Seguro/Manutenção: $
                        {v.monthlyMaintenance.toLocaleString('pt-BR')}/mês
                      </div>
                    </div>
                    <div className="list-row-actions">
                      <button className="btn btn-danger btn-sm" onClick={() => onSellVehicle(v.instanceId)}>
                        Vender
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Concessionária</h2>
              <span className="card-subtitle">Recuperam mais energia todo dia e dão reputação</span>
            </div>
            <div className="item-list">
              {VEHICLES.map((v) => (
                <div key={v.id} className="list-row">
                  <div className="list-row-info">
                    <div className="list-row-title">
                      {v.name}
                      <span className="pill">${v.price.toLocaleString('pt-BR')}</span>
                      <span className="pill pill-positive">+{v.reputationBonus} Rep</span>
                    </div>
                    <div className="list-row-desc">
                      {v.description} · Manutenção: ${v.monthlyMaintenance.toLocaleString('pt-BR')}/mês
                    </div>
                  </div>
                  <div className="list-row-actions">
                    <button
                      className="btn btn-primary btn-sm"
                      disabled={under18 || state.cash < v.price}
                      onClick={() => onBuyVehicle(v.id)}
                    >
                      {under18 ? '18+' : 'Comprar'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </>
  );
}
