import { useState } from 'react'
import type { Activity } from '../types/activity'
import type { CheckResult } from '../verification/verifyActivity'
import { VerificationPanel } from '../verification/VerificationPanel'

interface ActivityPanelProps {
  activity: Activity
  results: CheckResult[] | null
  resultSource: 'preview' | 'official' | null
  verificationState: 'idle' | 'verifying' | 'verified' | 'verification-error'
  hasUnverifiedChanges: boolean
  onVerify: () => void
  onHintOpened: (requirementId: string) => void
  onHintChanged?: (requirementId: string | null) => void
  onComplete: () => void
  isCompleted: boolean
  officialOperationInProgress: boolean
}

export function ActivityPanel({ activity, results, resultSource, verificationState, hasUnverifiedChanges, onVerify, onHintOpened, onHintChanged, onComplete, isCompleted, officialOperationInProgress }: ActivityPanelProps) {
  const [isOpen, setIsOpen] = useState(true)

  return (
    <aside className={`activity-panel ${isOpen ? '' : 'is-collapsed'}`} aria-label="Painel da atividade">
      <button
        className="panel-toggle"
        type="button"
        aria-expanded={isOpen}
        aria-controls="activity-panel-content"
        aria-label={isOpen ? 'Recolher painel da atividade' : 'Mostrar painel da atividade'}
        title={isOpen ? 'Recolher painel' : 'Mostrar painel'}
        onClick={() => setIsOpen((current) => !current)}
      >
        <span className="panel-toggle-icon" aria-hidden="true">{isOpen ? '«' : '»'}</span>
        <span className="panel-toggle-label">{isOpen ? 'Recolher' : 'Atividade'}</span>
      </button>
      <div className="activity-panel-content" id="activity-panel-content" hidden={!isOpen}>
        <div className="activity-scroll">
          <div className="activity-kicker">Atividade em andamento</div>
          <h1 id="activity-title">{activity.title}</h1>
          <p className="activity-description">{activity.description}</p>

          <section className="instruction-section" aria-labelledby="objectives-title">
            <h2 id="objectives-title">Objetivos</h2>
            <ol className="instruction-list">
              {activity.requirements.map((requirement) => <li key={requirement.id}>{requirement.objective}</li>)}
            </ol>
          </section>

          {activity.sourceText ? <section className="source-text" aria-labelledby="source-text-title">
            <h2 id="source-text-title">Texto para digitar</h2>
            <p>{activity.sourceText}</p>
          </section> : null}

          <section className="learning-note" aria-label="Como usar a atividade">
            <strong>Como aprender</strong>
            <p>Leia, entenda, execute, verifique e corrija.</p>
          </section>
        </div>
        <VerificationPanel
          results={results}
          resultSource={resultSource}
          verificationState={verificationState}
          hasUnverifiedChanges={hasUnverifiedChanges}
          onVerify={onVerify}
          activity={activity}
          onHintOpened={onHintOpened}
          onHintChanged={onHintChanged}
          readOnly={isCompleted}
        />
        <button className="complete-button" type="button" onClick={onComplete} disabled={isCompleted || officialOperationInProgress}>
          {isCompleted ? 'Atividade concluída' : 'Concluir atividade'}
        </button>
      </div>
    </aside>
  )
}
