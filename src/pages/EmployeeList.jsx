import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { Search, UserPlus, Eye, Trash2, Users } from 'lucide-react'
import toast from 'react-hot-toast'

export default function EmployeeList() {
  const [employees, setEmployees] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchEmployees()
  }, [])

  const fetchEmployees = async () => {
    const { data, error } = await supabase
      .from('employees')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      toast.error('Failed to load employees')
    } else {
      setEmployees(data || [])
    }
    setLoading(false)
  }

  const deleteEmployee = async (id, firstName, lastName) => {
    if (!window.confirm(`Are you sure you want to delete ${firstName} ${lastName}? This will also delete all uploaded documents.`)) {
      return
    }

    // Delete files from storage
    const { data: files } = await supabase.storage
      .from('employee-documents')
      .list(id)

    if (files?.length) {
      const filePaths = files.map(f => `${id}/${f.name}`)
      await supabase.storage.from('employee-documents').remove(filePaths)
    }

    const { error } = await supabase.from('employees').delete().eq('id', id)
    if (error) {
      toast.error('Failed to delete employee')
    } else {
      toast.success('Employee deleted')
      setEmployees(prev => prev.filter(e => e.id !== id))
    }
  }

  const filtered = employees.filter(e => {
    const term = search.toLowerCase()
    return (
      e.first_name?.toLowerCase().includes(term) ||
      e.last_name?.toLowerCase().includes(term) ||
      e.email?.toLowerCase().includes(term)
    )
  })

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p>Loading employees...</p>
      </div>
    )
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>
          <Users size={28} />
          Employees
        </h1>
        <Link to="/add" className="btn btn-primary">
          <UserPlus size={18} />
          Add Employee
        </Link>
      </div>

      <div className="search-bar">
        <Search size={18} />
        <input
          type="text"
          placeholder="Search employees..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <Users size={64} />
          <h2>{search ? 'No employees found' : 'No employees yet'}</h2>
          <p>{search ? 'Try a different search term' : 'Add your first employee to get started'}</p>
          {!search && (
            <Link to="/add" className="btn btn-primary">
              <UserPlus size={18} />
              Add Employee
            </Link>
          )}
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>SSN (last 4)</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(emp => (
                <tr key={emp.id}>
                  <td className="name-cell">
                    <strong>{emp.first_name} {emp.last_name}</strong>
                  </td>
                  <td>{emp.email || '—'}</td>
                  <td>
                    {emp.ssn ? `•••-••-${emp.ssn.slice(-4)}` : '—'}
                  </td>
                  <td>
                    <span className={`badge ${emp.filing_status ? 'badge-green' : 'badge-yellow'}`}>
                      {emp.filing_status ? 'W2 Info Complete' : 'Incomplete'}
                    </span>
                  </td>
                  <td className="actions-cell">
                    <Link to={`/employee/${emp.id}`} className="btn btn-sm btn-ghost">
                      <Eye size={16} />
                      View
                    </Link>
                    <button
                      onClick={() => deleteEmployee(emp.id, emp.first_name, emp.last_name)}
                      className="btn btn-sm btn-danger"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
