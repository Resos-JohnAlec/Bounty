
import { Routes, Route, Link } from 'react-router'
import ProtectedRoute from './components/ProtectedRoute'
import Register from './pages/Register'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'

function Home() {
  return (
    <div>
      <h1>Bounty</h1>
      <p>Your personal budget tracker</p>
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

function NotFound() {
  return <h1>Page not found</h1>
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<Dashboard />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default App