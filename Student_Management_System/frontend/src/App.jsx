import StudentDirectory from './pages/StudentDirectory.jsx'
import ApiStatus from './components/ApiStatus.jsx'
import './App.css'

export default function App() {
  return (
    <main className="workspace">
      <header className="masthead">
        <h1>Student Management System</h1>
        <ApiStatus />
      </header>
      <StudentDirectory />
    </main>
  )
}
