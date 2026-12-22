import { useState } from 'react'
import type { Activity } from '../types/activity'
import { calculateScore } from './scoring'
import type { CheckResult } from './verifyActivity'

interface VerificationPanelProps {
  activity: Activity
  results: CheckResult[] | null
  resultSource: 'preview' | 'official' | null
  verificationState: 'idle' | 'verifying' | 'verified' | 'verification-error'
  hasUnverifiedChanges: boolean
  onVerify: () => void
  onHintOpened: (requirementId: string) => void
  onHintChanged?: (requirementId: string | null) => void
  readOnly?: boolean
}

export function VerificationPanel({ activity, results, resultSource, verificationState, hasUnverifiedChanges, onVerify, onHintOpened, onHintChanged, readOnly = false }: VerificationPanelProps) {
  const [isOpen, setIsOpen] = useState(true)
  const [openHintId, setOpenHintId] = useState<string | null>(null)
  const completed = results?.filter((result) => result.passed).length ?? 0
  const score = results ? calculateScore(activity, results) : null

  const toggleHint = (requirementId: string) => {
    const willOpen = openHintId !== requirementId
    setOpenHintId(willOpen ? requirementId : null)
    onHintChanged?.(willOpen ? requirementId : null)
    if (willOpen) onHintOpened(requirementId)
  }

  return (
    <section className="verification-panel" aria-labelledby="verification-title">
      <h2 id="verification-title">
        <button
          className="verification-toggle"
          type="button"
          aria-expanded={isOpen}
          aria-controls="verification-content"
          onClick={() => setIsOpen((current) => !current)}
        >
          Verificação
          <span aria-hidden="true">{isOpen ? '▾' : '▸'}</span>
        </button>
      </h2>
      <div className="verification-content" id="verification-content" hidden={!isOpen}>
        <p className="verification-intro">Leia, execute e verifique quando estiver pronto.</p>
        <button className="verify-button" type="button" onClick={onVerify} disabled={readOnly || verificationState === 'verifying'}>
          {verificationState === 'verifying' ? 'Confirmando…' : 'Verificar atividade'}
        </button>
        {verificationState === 'verification-error' && (
          <p className="verification-pending" role="alert">
            Não foi possível confirmar a verificação. Tente novamente. A prévia abaixo não é oficial.
          </p>
        )}
        {hasUnverifiedChanges && results && <p className="verification-pending" role="status">O documento foi alterado. Verifique novamente.</p>}
        {results && results.length > 0 && (
          <div className="check-results" aria-live="polite">
            <p className="verification-pending">
              {resultSource === 'preview'
                ? verificationState === 'verification-error'
                  ? 'Prévia local não oficial deste documento.'
                  : 'Prévia local deste documento. O resultado oficial está sendo confirmado.'
                : 'Resultado oficial deste documento.'}
            </p>
            <p className="check-summary">{completed} de {results.length} requisitos concluídos</p>
            {score && <p className="score-summary">{score.earnedPoints} / {score.totalPoints} pontos</p>}
            <ul>
              {results.map((result) => {
                const hint = activity.hints.find((item) => item.requirementId === result.id)
                const isHintOpen = openHintId === result.id
                return (
                  <li className={result.passed ? 'passed' : 'pending'} key={result.id}>
                    <span aria-hidden="true">{result.passed ? '✓' : '×'}</span>
                    <div>
                      <span>{result.label} <small>({result.points} pontos)</small>{result.detail && <small>{result.detail}</small>}{!result.passed && result.feedback && <small>{result.feedback}</small>}</span>
                      {!result.passed && hint && (
                        <>
                          <button className="hint-button" type="button" aria-expanded={isHintOpen} onClick={() => toggleHint(result.id)}>
                            {isHintOpen ? 'Ocultar dica' : 'Como fazer?'}
                          </button>
                          {isHintOpen && (
                            <div className="requirement-hint">
                              <strong>{hint.title}</strong>
                              <ol>{hint.steps.map((step) => <li key={step}>{step}</li>)}</ol>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>
        )}
      </div>
    </section>
  )
}
