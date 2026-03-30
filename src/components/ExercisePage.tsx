import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { exercises } from '../exercises'

// 各exerciseのproblem/solutionコンポーネントを遅延読み込み
import { Problem as SrpProblem } from '../exercises/01-srp/problem'
import { Solution as SrpSolution } from '../exercises/01-srp/solution'
import { Problem as OcpProblem } from '../exercises/02-ocp/problem'
import { Solution as OcpSolution } from '../exercises/02-ocp/solution'
import { Problem as LspProblem } from '../exercises/03-lsp/problem'
import { Solution as LspSolution } from '../exercises/03-lsp/solution'
import { Problem as IspProblem } from '../exercises/04-isp/problem'
import { Solution as IspSolution } from '../exercises/04-isp/solution'
import { Problem as DipProblem } from '../exercises/05-dip/problem'
import { Solution as DipSolution } from '../exercises/05-dip/solution'

const componentMap: Record<string, { problem: React.FC; solution: React.FC }> = {
  '01-srp': { problem: SrpProblem, solution: SrpSolution },
  '02-ocp': { problem: OcpProblem, solution: OcpSolution },
  '03-lsp': { problem: LspProblem, solution: LspSolution },
  '04-isp': { problem: IspProblem, solution: IspSolution },
  '05-dip': { problem: DipProblem, solution: DipSolution },
}

type Tab = 'problem' | 'solution'

export function ExercisePage() {
  const { id } = useParams<{ id: string }>()
  const exercise = exercises.find((ex) => ex.id === id)
  const [activeTab, setActiveTab] = useState<Tab>('problem')

  if (!exercise || !id) {
    return (
      <div>
        <Link to="/" className="back-link">← 一覧に戻る</Link>
        <p>問題が見つかりませんでした</p>
      </div>
    )
  }

  const components = componentMap[id]
  const ActiveComponent = activeTab === 'problem' ? components.problem : components.solution

  return (
    <div className="exercise-page">
      <Link to="/" className="back-link">← 一覧に戻る</Link>
      <h1>{exercise.number}. {exercise.title}</h1>
      <span className="principle-badge">{exercise.principle}</span>

      <div className="instructions">
        <h2>問題の説明</h2>
        <p style={{ marginBottom: 12 }}>{exercise.description}</p>
        <h2>ヒント</h2>
        <ul>
          {exercise.hints.map((hint, i) => (
            <li key={i}>{hint}</li>
          ))}
        </ul>
      </div>

      <div className="tab-group">
        <div className="tab-buttons">
          <button
            className={activeTab === 'problem' ? 'active' : ''}
            onClick={() => setActiveTab('problem')}
          >
            問題コード
          </button>
          <button
            className={activeTab === 'solution' ? 'active' : ''}
            onClick={() => setActiveTab('solution')}
          >
            解説コード
          </button>
        </div>
        <div className="tab-content">
          <ActiveComponent />
        </div>
      </div>
    </div>
  )
}
