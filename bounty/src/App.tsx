
import { Routes, Route, Link } from 'react-router'
import Register from './pages/Register'
import Login from './pages/Login'

function Home() {
  return (
    <div>
      <h1>Bounty</h1>
      <p>Your personal budget tracker.</p>
      <nav>
        <Link to="/login">Sign in</Link>
        {' | '}
        <Link to="/register">Register</Link>
        {' | '}
        <Link to="/dashboard">Dashboard</Link>
      </nav>
    </div>
  )
}

function Dashboard() {
  return <h1>Your Bounty dashboard</h1>
}

function NotFound() {
  return <h1>Page not found</h1>
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default App