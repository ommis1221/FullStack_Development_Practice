import { useState } from 'react'
import CourseMaster from './pages/CourseMaster.jsx'
import StudentDirectory from './pages/StudentDirectory.jsx'
import ApiStatus from './components/ApiStatus.jsx'
import './App.css'

export default function App() {
  const [page, setPage] = useState('students')

  return (
    <main className="workspace">
      <header className="masthead">
        <h1>Student Management System</h1>
        <ApiStatus />
        <nav className="connection" aria-label="Management pages">
          <button type="button" aria-pressed={page === 'students'} onClick={() => setPage('students')}>
            Students
          </button>
          <button type="button" aria-pressed={page === 'courses'} onClick={() => setPage('courses')}>
            Course Master
          </button>
        </nav>
      </header>
      {page === 'courses' ? <CourseMaster /> : <StudentDirectory />}
    </main>
  )
}
