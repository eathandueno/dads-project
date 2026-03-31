import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { LogOut, Users, UserPlus } from 'lucide-react'
import toast from 'react-hot-toast'

export default function Navbar() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    try {
      await signOut()
      navigate('/login')
      toast.success('Signed out successfully')
    } catch {
      toast.error('Error signing out')
    }
  }

  if (!user) return null

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/">
          <Users size={24} />
          <span>Employee Records</span>
        </Link>
      </div>
      <div className="navbar-links">
        <Link to="/" className="nav-link">
          <Users size={18} />
          <span>Employees</span>
        </Link>
        <Link to="/add" className="nav-link">
          <UserPlus size={18} />
          <span>Add Employee</span>
        </Link>
      </div>
      <div className="navbar-actions">
        <span className="user-email">{user.email}</span>
        <button onClick={handleSignOut} className="btn btn-ghost">
          <LogOut size={18} />
          <span>Sign Out</span>
        </button>
      </div>
    </nav>
  )
}
