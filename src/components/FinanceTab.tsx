import { TrendingUp, Wallet, Landmark, AlertTriangle, Receipt, Lock } from 'lucide-react';
import { ECONOMY_LABELS } from '../game/catalogs';
import { getMonthlyBalanceBreakdown } from '../game/engine';
import type { AssetClassId, GameState } from '../game/types';

interface FinanceTabProps {
  state: GameState;
  onTrade: (assetId: AssetClassId, amount: number) => void;
  onDebtAction: (amount: number, isStudent?: boolean) => void;
}

const ASSET_META: Record<AssetClassId, { name: string; risk: string; desc: string; minAge: number }> = {
  fixed_income: {
    name: 'Renda Fixa & Poupança',
    risk: 'Baixo Risco',
    desc: 'Seguro e com liquidez imediata. Liberado para todas as idades.',
    minAge: 16,
  },
  stocks: {
    name: 'Ações & Bolsa de Valores',
    risk: 'Risco Médio-Alto',
    desc: 'Oscila todo mês conforme a economia; maior potencial no longo prazo.',
    minAge: 18,
  },
  reits: {
    name: 'Fundos Imobiliários (FIIs)',
    risk: 'Renda Passiva',
    desc: 'Deposita dividendos mensais diretamente na sua conta.',
    minAge: 18,
  },
  crypto: {
    name: 'Cripto & Startups',
    risk: 'Altíssimo Risco',
    desc: 'Volatilidade extrema: pode multiplicar capital ou cair forte.',
    minAge: 18,
  },
};

export function FinanceTab({ state, onTrade, onDebtAction }: FinanceTabProps) {
  const econ = ECONOMY_LABELS[state.economy];
  const balance = getMonthlyBalanceBreakdown(state);
  const totalInvested = Object.values(state.investments).reduce((sum, p) => sum + p.currentValue, 0);

  return (
    <>
      {/* Detailed Monthly Balance & Bills */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <Wallet size={18} /> Balanço Mensal & Contas
            </h2>
            <div className="card-subtitle">Entradas caem dia 05 · Contas vencem dia 10</div>
          </div>
          <span className={`pill ${balance.netMonthly >= 0 ? 'pill-positive' : 'pill-danger'}`}>
            Resultado: {balance.netMonthly >= 0 ? '+' : ''}${balance.netMonthly.toLocaleString('pt-BR')}/mês
          </span>
        </div>

        <div className="kv-grid" style={{ marginBottom: 12 }}>
          <div className="kv-box">
            <div className="kv-label">Total de Entradas / mês</div>
            <div className="kv-val" style={{ color: 'var(--positive)' }}>
              +${balance.totalIncome.toLocaleString('pt-BR')}
            </div>
          </div>
          <div className="kv-box">
            <div className="kv-label">Total de Contas / mês</div>
            <div className="kv-val" style={{ color: 'var(--danger)' }}>
              -${balance.totalBills.toLocaleString('pt-BR')}
            </div>
          </div>
        </div>

        <div className="balance-columns">
          <div className="balance-col">
            <div className="balance-col-title">Entradas Previstas</div>
            {balance.incomes.length === 0 ? (
              <div className="card-subtitle">Nenhuma renda fixa ainda. Procure um emprego ou faça bicos!</div>
            ) : (
              balance.incomes.map((inc, idx) => (
                <div key={idx} className="bill-row">
                  <span>{inc.label}</span>
                  <strong style={{ color: 'var(--positive)' }}>+${inc.amount.toLocaleString('pt-BR')}</strong>
                </div>
              ))
            )}
          </div>

          <div className="balance-col">
            <div className="balance-col-title">Contas a Pagar (Dia 10)</div>
            {balance.bills.map((bill, idx) => (
              <div key={idx} className="bill-row">
                <span>{bill.label}</span>
                <strong style={{ color: 'var(--danger)' }}>-${bill.amount.toLocaleString('pt-BR')}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Macro Economy */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">
            <TrendingUp size={18} /> Cenário Econômico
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
          {econ.desc} · Juros base: <strong>{(state.interestRateAnnual * 100).toFixed(1)}% ao ano</strong>
        </p>
      </div>

      {/* Investment Portfolio with Under-18 Rule */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Carteira de Investimentos</h2>
            {state.age < 18 && (
              <div className="card-subtitle">
                <Lock size={11} style={{ verticalAlign: -1, marginRight: 4 }} />
                Menor de 18 anos: apenas Renda Fixa liberada.
              </div>
            )}
          </div>
          <span className="pill pill-accent">Total: ${totalInvested.toLocaleString('pt-BR')}</span>
        </div>
        <div className="item-list">
          {(Object.keys(ASSET_META) as AssetClassId[]).map((id) => {
            const pos = state.investments[id];
            const meta = ASSET_META[id];
            const locked = state.age < meta.minAge;
            const pnl = pos.currentValue - pos.invested;
            return (
              <div key={id} className="list-row">
                <div className="list-row-info">
                  <div className="list-row-title">
                    {meta.name}
                    <span className="pill">{meta.risk}</span>
                    {locked && (
                      <span className="pill pill-warning">
                        <Lock size={11} /> 18+ anos
                      </span>
                    )}
                    {!locked && pos.lastMonthReturnPct !== 0 && (
                      <span className={`pill ${pos.lastMonthReturnPct >= 0 ? 'pill-positive' : 'pill-danger'}`}>
                        {pos.lastMonthReturnPct >= 0 ? '+' : ''}
                        {pos.lastMonthReturnPct}% mês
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
                    disabled={locked || state.cash < 100}
                    onClick={() => onTrade(id, 100)}
                  >
                    +$100
                  </button>
                  <button
                    className="btn btn-primary btn-sm"
                    disabled={locked || state.cash < 500}
                    onClick={() => onTrade(id, 500)}
                  >
                    +$500
                  </button>
                  <button
                    className="btn btn-primary btn-sm"
                    disabled={locked || state.cash < 2000}
                    onClick={() => onTrade(id, 2000)}
                  >
                    +$2k
                  </button>
                  <button
                    className="btn btn-secondary btn-sm"
                    disabled={pos.currentValue <= 0}
                    onClick={() => onTrade(id, -Math.min(500, pos.currentValue))}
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
              <div className="list-row-title">
                Empréstimo Bancário
                {state.age < 18 && (
                  <span className="pill pill-warning">
                    <Lock size={11} /> 18+ anos
                  </span>
                )}
              </div>
              <div className="list-row-desc">
                Saldo devedor: <strong>${state.debt.toLocaleString('pt-BR')}</strong>
              </div>
            </div>
            <div className="list-row-actions">
              <button
                className="btn btn-secondary btn-sm"
                disabled={state.age < 18}
                onClick={() => onDebtAction(3000)}
              >
                Pegar +$3k
              </button>
              <button
                className="btn btn-primary btn-sm"
                disabled={state.debt <= 0 || state.cash <= 0}
                onClick={() => onDebtAction(-Math.min(1000, state.debt))}
              >
                Pagar $1k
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
                  Saldo devedor: <strong>${state.studentDebt.toLocaleString('pt-BR')}</strong>
                </div>
              </div>
              <div className="list-row-actions">
                <button
                  className="btn btn-primary btn-sm"
                  disabled={state.cash <= 0}
                  onClick={() => onDebtAction(-Math.min(1000, state.studentDebt), true)}
                >
                  Amortizar $1k
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bank Statement */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">
            <Receipt size={18} /> Extrato da Conta
          </h2>
          <span className="card-subtitle">Últimos lançamentos</span>
        </div>
        <div className="statement-list">
          {state.transactions.slice(0, 18).map((tx) => (
            <div key={tx.id} className="bill-row">
              <div>
                <div style={{ fontSize: '0.83rem', fontWeight: 600 }}>{tx.label}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{tx.dateLabel}</div>
              </div>
              <strong style={{ color: tx.amount >= 0 ? 'var(--positive)' : 'var(--danger)' }}>
                {tx.amount >= 0 ? '+' : ''}${tx.amount.toLocaleString('pt-BR')}
              </strong>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
