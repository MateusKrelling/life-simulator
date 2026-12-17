import { useState } from 'react';
import { Briefcase, GraduationCap, BookOpen, Award, LogOut, TrendingUp } from 'lucide-react';
import { COURSES, DEGREES, JOBS, SKILL_LABELS } from '../game/catalogs';
import { canApplyJob } from '../game/engine';
import type { GameState, SkillKey } from '../game/types';

interface CareerTabProps {
  state: GameState;
  onEnrollDegree: (degreeId: string, mode: 'public' | 'private' | 'financed') => void;
  onEnrollCourse: (courseId: string) => void;
  onApplyJob: (jobId: string) => void;
  onRequestRaise: () => void;
  onQuitJob: () => void;
}

export function CareerTab({
  state,
  onEnrollDegree,
  onEnrollCourse,
  onApplyJob,
  onRequestRaise,
  onQuitJob,
}: CareerTabProps) {
  const [section, setSection] = useState<'jobs' | 'degrees' | 'courses'>('jobs');

  const currentJob = JOBS.find((j) => j.id === state.currentJobId);
  const currentSalary = currentJob
    ? Math.round(currentJob.monthlySalary * (1 + state.salaryBonusPct / 100))
    : 0;
  const activeDegreeDef = state.activeDegree
    ? DEGREES.find((d) => d.id === state.activeDegree!.degreeId)
    : null;
  const activeCourseDef = state.activeCourse
    ? COURSES.find((c) => c.id === state.activeCourse!.courseId)
    : null;

  const canAskRaise =
    !!currentJob &&
    state.jobPerformance >= 75 &&
    state.monthsInCurrentJob >= 3 &&
    (state.actionCooldowns['req_raise'] || 0) <= state.totalDays &&
    state.salaryBonusPct < 40;

  return (
    <>
      {/* 5 Skills Overview */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">
            <Award size={18} /> Habilidades Práticas
          </h2>
          <span className="pill">
            {state.completedDegreeIds.length} Faculdades · {state.completedCourseIds.length} Cursos
          </span>
        </div>
        <div className="kv-grid">
          {(Object.keys(SKILL_LABELS) as SkillKey[]).map((key) => (
            <div key={key} className="kv-box">
              <div className="vital-head">
                <span>{SKILL_LABELS[key]}</span>
                <span className="vital-val">{Math.round(state.skills[key])}/100</span>
              </div>
              <div className="bar-track">
                <div className="bar-fill bar-rep" style={{ width: `${state.skills[key]}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Active Career & Study Status */}
      {(currentJob || activeDegreeDef || activeCourseDef) && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Em Andamento</h2>
          </div>
          <div className="item-list">
            {currentJob && (
              <div className="list-row">
                <div className="list-row-info">
                  <div className="list-row-title">
                    {currentJob.title}
                    <span className="pill pill-positive">
                      ${currentSalary.toLocaleString('pt-BR')}/mês
                    </span>
                  </div>
                  <div className="list-row-desc">
                    {currentJob.sector} · {state.monthsInCurrentJob} meses no cargo · Desempenho {state.jobPerformance}%
                    {state.salaryBonusPct > 0 ? ` · Bônus +${state.salaryBonusPct}%` : ''}
                  </div>
                </div>
                <div className="list-row-actions">
                  <button
                    className="btn btn-primary btn-sm"
                    disabled={!canAskRaise}
                    onClick={onRequestRaise}
                    title="Requer Desempenho ≥ 75% e 3+ meses no cargo"
                  >
                    <TrendingUp size={14} /> Pedir Aumento
                  </button>
                  <button className="btn btn-danger btn-sm" onClick={onQuitJob}>
                    <LogOut size={14} /> Sair
                  </button>
                </div>
              </div>
            )}
            {activeDegreeDef && state.activeDegree && (
              <div className="list-row">
                <div className="list-row-info">
                  <div className="list-row-title">
                    {activeDegreeDef.name}
                    <span className="pill pill-info">
                      {Math.round((state.activeDegree.daysCompleted / state.activeDegree.totalDays) * 100)}% concluído
                    </span>
                  </div>
                  <div className="list-row-desc">
                    {Math.floor(state.activeDegree.daysCompleted / 30)}/{activeDegreeDef.durationMonths} meses ·{' '}
                    {state.activeDegree.mode === 'public'
                      ? 'Pública/Bolsa ($0)'
                      : state.activeDegree.mode === 'private'
                        ? `Privada ($${activeDegreeDef.tuitionPerMonth.toLocaleString('pt-BR')}/mês)`
                        : 'Financiamento Estudantil'}
                  </div>
                </div>
              </div>
            )}
            {activeCourseDef && state.activeCourse && (
              <div className="list-row">
                <div className="list-row-info">
                  <div className="list-row-title">
                    Curso: {activeCourseDef.name}
                    <span className="pill pill-accent">
                      {state.activeCourse.daysCompleted}/{state.activeCourse.totalDays} dias
                    </span>
                  </div>
                  <div className="list-row-desc">
                    +{activeCourseDef.skillGain} em {SKILL_LABELS[activeCourseDef.skill]} ao concluir
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Sub-navigation */}
      <div className="subtabs">
        <button className={`subtab ${section === 'jobs' ? 'active' : ''}`} onClick={() => setSection('jobs')}>
          <Briefcase size={13} style={{ marginRight: 5, verticalAlign: -2 }} />
          Profissões ({JOBS.length})
        </button>
        <button className={`subtab ${section === 'degrees' ? 'active' : ''}`} onClick={() => setSection('degrees')}>
          <GraduationCap size={13} style={{ marginRight: 5, verticalAlign: -2 }} />
          Faculdades ({DEGREES.length})
        </button>
        <button className={`subtab ${section === 'courses' ? 'active' : ''}`} onClick={() => setSection('courses')}>
          <BookOpen size={13} style={{ marginRight: 5, verticalAlign: -2 }} />
          Cursos Livres ({COURSES.length})
        </button>
      </div>

      {/* Section: Jobs */}
      {section === 'jobs' && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Mercado de Trabalho</h2>
            <span className="card-subtitle">Salário mensal cai todo dia 05</span>
          </div>
          <div className="item-list">
            {JOBS.map((job) => {
              const isCurrent = state.currentJobId === job.id;
              const check = canApplyJob(state, job.id);
              return (
                <div key={job.id} className="list-row">
                  <div className="list-row-info">
                    <div className="list-row-title">
                      {job.title}
                      <span className="pill">{job.sector}</span>
                      <span className="pill pill-positive">${job.monthlySalary.toLocaleString('pt-BR')}/mês</span>
                    </div>
                    <div className="list-row-desc">
                      Idade mín.: {job.minAge}a{!check.ok && !isCurrent ? ` · 🔒 ${check.reason}` : ''}
                    </div>
                  </div>
                  <div className="list-row-actions">
                    {isCurrent ? (
                      <span className="pill pill-accent">Cargo Atual</span>
                    ) : (
                      <button
                        className="btn btn-primary btn-sm"
                        disabled={!check.ok}
                        onClick={() => onApplyJob(job.id)}
                      >
                        Candidatar
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Section: Degrees */}
      {section === 'degrees' && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Faculdades & Pós-Graduação</h2>
            {!state.highSchoolCompleted && (
              <span className="pill pill-warning">Disponível aos 18 anos</span>
            )}
          </div>
          <div className="item-list">
            {DEGREES.map((deg) => {
              const completed = state.completedDegreeIds.includes(deg.id);
              const isActive = state.activeDegree?.degreeId === deg.id;
              const canPublic = state.skills[deg.area] >= deg.publicMinSkill;
              const postGradLocked = deg.isPostGrad && state.completedDegreeIds.length === 0;
              const disabledAll = !state.highSchoolCompleted || !!state.activeDegree || completed || postGradLocked;

              return (
                <div key={deg.id} className="list-row">
                  <div className="list-row-info">
                    <div className="list-row-title">
                      {deg.name}
                      <span className="pill">{deg.durationMonths} meses</span>
                      {completed && <span className="pill pill-positive">Concluído</span>}
                      {isActive && <span className="pill pill-info">Cursando</span>}
                    </div>
                    <div className="list-row-desc">
                      {deg.description} · Mensalidade: ${deg.tuitionPerMonth.toLocaleString('pt-BR')}/mês · Pública exige{' '}
                      {SKILL_LABELS[deg.area]} ≥ {deg.publicMinSkill}
                    </div>
                  </div>
                  {!completed && !isActive && (
                    <div className="list-row-actions">
                      <button
                        className="btn btn-primary btn-sm"
                        disabled={disabledAll || !canPublic}
                        onClick={() => onEnrollDegree(deg.id, 'public')}
                      >
                        Pública ($0)
                      </button>
                      <button
                        className="btn btn-secondary btn-sm"
                        disabled={disabledAll}
                        onClick={() => onEnrollDegree(deg.id, 'private')}
                      >
                        Privada
                      </button>
                      <button
                        className="btn btn-secondary btn-sm"
                        disabled={disabledAll}
                        onClick={() => onEnrollDegree(deg.id, 'financed')}
                      >
                        Financiar
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Section: Short Courses */}
      {section === 'courses' && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Cursos Livres, Técnicos & Idiomas</h2>
            <span className="card-subtitle">Avançam todos os dias automaticamente</span>
          </div>
          <div className="item-list">
            {COURSES.map((crs) => {
              const completed = state.completedCourseIds.includes(crs.id);
              const isActive = state.activeCourse?.courseId === crs.id;
              return (
                <div key={crs.id} className="list-row">
                  <div className="list-row-info">
                    <div className="list-row-title">
                      {crs.name}
                      <span className="pill pill-accent">+{crs.skillGain} {SKILL_LABELS[crs.skill]}</span>
                      <span className="pill">{crs.durationDays} dias</span>
                    </div>
                    <div className="list-row-desc">{crs.description}</div>
                  </div>
                  <div className="list-row-actions">
                    {completed ? (
                      <span className="pill pill-positive">Concluído</span>
                    ) : isActive ? (
                      <span className="pill pill-info">Cursando</span>
                    ) : (
                      <button
                        className="btn btn-primary btn-sm"
                        disabled={!!state.activeCourse || state.cash < crs.cost}
                        onClick={() => onEnrollCourse(crs.id)}
                      >
                        ${crs.cost.toLocaleString('pt-BR')}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}
