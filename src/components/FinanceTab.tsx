import { TrendingUp, Wallet, Landmark, AlertTriangle } from 'lucide-react';
import { ECONOMY_LABELS } from '../game/catalogs';
import type { AssetClassId, GameState } from '../game/types';

interface FinanceTabProps {
  state: GameState;
  onTrade: (assetId: AssetClassId, amount: number) => void;
  onDebtAction: (amount: number, isStudent?: boolean) => void;
}

const ASSET_META: Record<
  AssetClassId,
  { name: string; risk: string; desc: string }
> = {
  fixed_income: {
    name: 'Renda Fixa & Tesouro',
    risk: 'Baixo Risco',
    desc: 'Acompanha a taxa de juros da cidade com liquidez imediata.',
  },
  stocks: {
    name: 'Ações & Índices',
    risk: 'Risco Médio-Alto',
    desc: 'Forte crescimento em ciclos de expansão; cai em recessões.',
  },
  reits: {
    name: 'Fundos Imobiliários',
    risk: 'Renda Passiva',
    desc: 'Deposita dividendos trimestrais diretamente na sua conta.',
  },
  crypto: {
    name: 'Cripto & Startups',
    risk: 'Altíssimo Risco',
    desc: 'Volatilidade extrema: pode multiplicar capital ou cair forte.',
  },
};

export function FinanceTab({ state, onTrade, onDebtAction }: FinanceTabProps) {
  const econ = ECONOMY_LABELS[state.economy];
  const s = state.lastFinancialSummary;
  const totalInvested = Object.values(state.investments).reduce((sum, p) => sum + p.currentValue, 0);

  return (
    <>
      {/* Macro Economy Banner */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">
            <TrendingUp size={18} /> Cenário Econômico da Cidade
          </h2>
          <span
            className={`pill ${
              econ.color === 'positive'
                ? 'pill-positive'
                : econ.color === 'danger'
                  ? 'pill-danger'
                  : econ.color === 'warning'
                    ? 'pill-warning'
                    : 'pill-info'
            }`}
          >
            {econ.label}
          </span>
        </div>
        <p className="card-subtitle">
          {econ.desc} · Taxa de juros base: <strong>{(state.interestRateAnnual * 100).toFixed(1)}% ao ano</strong>
        </p>
      </div>

      {/* Quarterly Cash Flow */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">
            <Wallet size={18} /> Último Fechamento Trimestral
          </h2>
          <span className={`pill ${s.netCashFlow >= 0 ? 'pill-positive' : 'pill-danger'}`}>
            Saldo: {s.netCashFlow >= 0 ? '+' : ''}${s.netCashFlow.toLocaleString('pt-BR')}
          </span>
        </div>
        <div className="kv-grid">
          <div className="kv-box">
            <div className="kv-label">Salário + Negócios</div>
            <div className="kv-val" style={{ color: 'var(--positive)' }}>
              +${(s.salaryIncome + s.businessIncome).toLocaleString('pt-BR')}
            </div>
          </div>
          <div className="kv-box">
            <div className="kv-label">Dividendos + Aluguéis</div>
            <div className="kv-val" style={{ color: 'var(--positive)' }}>
              +${(s.investmentIncome + s.rentalIncome).toLocaleString('pt-BR')}
            </div>
          </div>
          <div className="kv-box">
            <div className="kv-label">Moradia + Custo de Vida</div>
            <div className="kv-val" style={{ color: 'var(--danger)' }}>
              -${(s.housingCost + s.livingCost + s.vehicleCost).toLocaleString('pt-BR')}
            </div>
          </div>
          <div className="kv-box">
            <div className="kv-label">Estudos + Dívidas</div>
            <div className="kv-val" style={{ color: 'var(--danger)' }}>
              -${(s.educationCost + s.debtPayments).toLocaleString('pt-BR')}
            </div>
          </div>
        </div>
      </div>

      {/* Investment Portfolio */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Carteira de Investimentos</h2>
          <span className="pill pill-accent">Total: ${totalInvested.toLocaleString('pt-BR')}</span>
        </div>
        <div className="item-list">
          {(Object.keys(ASSET_META) as AssetClassId[]).map((id) => {
            const pos = state.investments[id];
            const meta = ASSET_META[id];
            const pnl = pos.currentValue - pos.invested;
            return (
              <div key={id} className="list-row">
                <div className="list-row-info">
                  <div className="list-row-title">
                    {meta.name}
                    <span className="pill">{meta.risk}</span>
                    {pos.lastQuarterReturnPct !== 0 && (
                      <span
                        className={`pill ${
                          pos.lastQuarterReturnPct >= 0 ? 'pill-positive' : 'pill-danger'
                        }`}
                      >
                        {pos.lastQuarterReturnPct >= 0 ? '+' : ''}
                        {pos.lastQuarterReturnPct}% no trim.
                      </span>
                    )}
                  </div>
                  <div className="list-row-desc">
                    {meta.desc}
                    <br />
                    <strong>Posição: ${pos.currentValue.toLocaleString('pt-BR')}</strong>
                    {pos.invested > 0 && (
                      <span>
                        {' '}
                        ({pnl >= 0 ? '+' : ''}${pnl.toLocaleString('pt-BR')})
                      </span>
                    )}
                  </div>
                </div>
                <div className="list-row-actions">
                  <button
                    className="btn btn-primary btn-sm"
                    disabled={state.cash < 1000}
                    onClick={() => onTrade(id, 1000)}
                  >
                    +$1k
                  </button>
                  <button
                    className="btn btn-primary btn-sm"
                    disabled={state.cash < 5000}
                    onClick={() => onTrade(id, 5000)}
                  >
                    +$5k
                  </button>
                  <button
                    className="btn btn-secondary btn-sm"
                    disabled={pos.currentValue <= 0}
                    onClick={() => onTrade(id, -Math.min(5000, pos.currentValue))}
                  >
                    Resgatar
                  </button>
                  <button
                    className="btn btn-secondary btn-sm"
                    disabled={pos.currentValue <= 0}
                    onClick={() => onTrade(id, -pos.currentValue)}
                  >
                    Zerar
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Credit & Debts */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">
            <Landmark size={18} /> Crédito & Dívidas
          </h2>
          {(state.debt > 0 || state.studentDebt > 0) && (
            <span className="pill pill-danger">
              <AlertTriangle size={12} /> Total: ${(state.debt + state.studentDebt).toLocaleString('pt-BR')}
            </span>
          )}
        </div>
        <div className="item-list">
          <div className="list-row">
            <div className="list-row-info">
              <div className="list-row-title">Empréstimo Bancário</div>
              <div className="list-row-desc">
                Saldo devedor: <strong>${state.debt.toLocaleString('pt-BR')}</strong> · Juros acompanham o ciclo econômico.
              </div>
            </div>
            <div className="list-row-actions">
              <button className="btn btn-secondary btn-sm" onClick={() => onDebtAction(10000)}>
                Pegar +$10k
              </button>
              <button
                className="btn btn-primary btn-sm"
                disabled={state.debt <= 0 || state.cash <= 0}
                onClick={() => onDebtAction(-Math.min(5000, state.debt))}
              >
                Pagar $5k
              </button>
              <button
                className="btn btn-primary btn-sm"
                disabled={state.debt <= 0 || state.cash < state.debt}
                onClick={() => onDebtAction(-state.debt)}
              >
                Quitar
              </button>
            </div>
          </div>

          {state.studentDebt > 0 && (
            <div className="list-row">
              <div className="list-row-info">
                <div className="list-row-title">Financiamento Estudantil</div>
                <div className="list-row-desc">
                  Saldo devedor: <strong>${state.studentDebt.toLocaleString('pt-BR')}</strong> · Juros reduzidos.
                </div>
              </div>
              <div className="list-row-actions">
                <button
                  className="btn btn-primary btn-sm"
                  disabled={state.cash <= 0}
                  onClick={() => onDebtAction(-Math.min(3000, state.studentDebt), true)}
                >
                  Amortizar $3k
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
