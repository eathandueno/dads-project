import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import Login from './pages/Login'
import Register from './pages/Register'
import EmployeeList from './pages/EmployeeList'
import AddEmployee from './pages/AddEmployee'
import EmployeeDetail from './pages/EmployeeDetail'

function App() {
  return (
    <>
      <Navbar />
      <main className="main-content">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={
            <ProtectedRoute><EmployeeList /></ProtectedRoute>
          } />
          <Route path="/add" element={
            <ProtectedRoute><AddEmployee /></ProtectedRoute>
          } />
          <Route path="/employee/:id" element={
            <ProtectedRoute><EmployeeDetail /></ProtectedRoute>
          } />
        </Routes>
      </main>
    </>
  )
}

export default App
