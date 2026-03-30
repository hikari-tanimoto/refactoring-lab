import { Routes, Route, Link } from 'react-router-dom'
import './App.css'
import { ExercisePage } from './components/ExercisePage'
import { exercises } from './exercises'

function Home() {
  return (
    <>
      <header className="app-header">
        <h1>SOLID Refactoring Lab</h1>
        <p>SOLID原則に違反したコードを読み、リファクタリングで改善しよう</p>
      </header>
      <div className="exercise-grid">
        {exercises.map((ex) => (
          <Link key={ex.id} to={`/exercises/${ex.id}`} className="exercise-card">
            <span className="number">{ex.number}</span>
            <h2>{ex.title}</h2>
            <p className="description">{ex.description}</p>
          </Link>
        ))}
      </div>
    </>
  )
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/exercises/:id" element={<ExercisePage />} />
    </Routes>
  )
}

export default App
