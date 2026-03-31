import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { ArrowLeft, Download, Edit, FileText, CreditCard, Trash2, Upload, Save } from 'lucide-react'
import toast from 'react-hot-toast'

export default function EmployeeDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [employee, setEmployee] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({})
  const [ssnCard, setSsnCard] = useState(null)
  const [driversLicense, setDriversLicense] = useState(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchEmployee()
  }, [id])

  const fetchEmployee = async () => {
    const { data, error } = await supabase
      .from('employees')
      .select('*')
      .eq('id', id)
      .single()

    if (error) {
      toast.error('Employee not found')
      navigate('/')
      return
    }
    setEmployee(data)
    setForm(data)
    setLoading(false)
  }

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const getDocumentUrl = async (path) => {
    if (!path) return null
    const { data } = await supabase.storage
      .from('employee-documents')
      .createSignedUrl(path, 3600) // 1 hour expiry
    return data?.signedUrl
  }

  const viewDocument = async (path, label) => {
    const url = await getDocumentUrl(path)
    if (url) {
      window.open(url, '_blank')
    } else {
      toast.error(`No ${label} on file`)
    }
  }

  const uploadFile = async (file, docType) => {
    const ext = file.name.split('.').pop()
    const path = `${id}/${docType}.${ext}`
    const { error } = await supabase.storage
      .from('employee-documents')
      .upload(path, file, { upsert: true })
    if (error) throw error
    return path
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const updates = {
        first_name: form.first_name,
        last_name: form.last_name,
        email: form.email,
        phone: form.phone,
        address: form.address,
        city: form.city,
        state: form.state,
        zip: form.zip,
        date_of_birth: form.date_of_birth,
        ssn: form.ssn,
        employer_ein: form.employer_ein,
        filing_status: form.filing_status,
        wages_tips: form.wages_tips ? parseFloat(form.wages_tips) : null,
        federal_tax_withheld: form.federal_tax_withheld ? parseFloat(form.federal_tax_withheld) : null,
        social_security_wages: form.social_security_wages ? parseFloat(form.social_security_wages) : null,
        social_security_tax: form.social_security_tax ? parseFloat(form.social_security_tax) : null,
        medicare_wages: form.medicare_wages ? parseFloat(form.medicare_wages) : null,
        medicare_tax: form.medicare_tax ? parseFloat(form.medicare_tax) : null,
        state_wages: form.state_wages ? parseFloat(form.state_wages) : null,
        state_tax: form.state_tax ? parseFloat(form.state_tax) : null,
      }

      if (ssnCard) {
        updates.ssn_card_path = await uploadFile(ssnCard, 'ssn-card')
      }
      if (driversLicense) {
        updates.drivers_license_path = await uploadFile(driversLicense, 'drivers-license')
      }

      const { error } = await supabase
        .from('employees')
        .update(updates)
        .eq('id', id)

      if (error) throw error

      toast.success('Employee updated')
      setEditing(false)
      setSsnCard(null)
      setDriversLicense(null)
      fetchEmployee()
    } catch (error) {
      toast.error(error.message)
    } finally {
      setSaving(false)
    }
  }

  const deleteEmployee = async () => {
    if (!window.confirm(`Delete ${employee.first_name} ${employee.last_name}? This cannot be undone.`)) return

    const { data: files } = await supabase.storage
      .from('employee-documents')
      .list(id)

    if (files?.length) {
      const filePaths = files.map(f => `${id}/${f.name}`)
      await supabase.storage.from('employee-documents').remove(filePaths)
    }

    const { error } = await supabase.from('employees').delete().eq('id', id)
    if (error) {
      toast.error('Failed to delete')
    } else {
      toast.success('Employee deleted')
      navigate('/')
    }
  }

  const formatCurrency = (val) => {
    if (!val && val !== 0) return '—'
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val)
  }

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p>Loading employee...</p>
      </div>
    )
  }

  return (
    <div className="page">
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Link to="/" className="btn btn-ghost">
            <ArrowLeft size={18} />
          </Link>
          <h1>{employee.first_name} {employee.last_name}</h1>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {!editing ? (
            <>
              <button onClick={() => setEditing(true)} className="btn btn-primary">
                <Edit size={18} />
                Edit
              </button>
              <button onClick={deleteEmployee} className="btn btn-danger">
                <Trash2 size={18} />
                Delete
              </button>
            </>
          ) : (
            <>
              <button onClick={() => { setEditing(false); setForm(employee) }} className="btn btn-ghost">
                Cancel
              </button>
              <button onClick={handleSave} className="btn btn-primary" disabled={saving}>
                <Save size={18} />
                {saving ? 'Saving...' : 'Save'}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Documents */}
      <section className="detail-section">
        <h2>
          <FileText size={20} />
          Documents
        </h2>
        <div className="doc-grid">
          <div className="doc-card">
            <CreditCard size={32} />
            <h3>Social Security Card</h3>
            {employee.ssn_card_path ? (
              <button onClick={() => viewDocument(employee.ssn_card_path, 'SSN Card')} className="btn btn-sm btn-primary">
                <Download size={16} />
                View Document
              </button>
            ) : (
              <span className="text-muted">Not uploaded</span>
            )}
            {editing && (
              <div className="form-group" style={{ marginTop: '0.5rem' }}>
                <input type="file" accept="image/*,.pdf" onChange={(e) => setSsnCard(e.target.files[0])} />
              </div>
            )}
          </div>
          <div className="doc-card">
            <CreditCard size={32} />
            <h3>Driver's License</h3>
            {employee.drivers_license_path ? (
              <button onClick={() => viewDocument(employee.drivers_license_path, "Driver's License")} className="btn btn-sm btn-primary">
                <Download size={16} />
                View Document
              </button>
            ) : (
              <span className="text-muted">Not uploaded</span>
            )}
            {editing && (
              <div className="form-group" style={{ marginTop: '0.5rem' }}>
                <input type="file" accept="image/*,.pdf" onChange={(e) => setDriversLicense(e.target.files[0])} />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Personal Info */}
      <section className="detail-section">
        <h2>Personal Information</h2>
        {editing ? (
          <div className="form-grid">
            <div className="form-group">
              <label>First Name</label>
              <input name="first_name" value={form.first_name || ''} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Last Name</label>
              <input name="last_name" value={form.last_name || ''} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input name="email" type="email" value={form.email || ''} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input name="phone" value={form.phone || ''} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Date of Birth</label>
              <input name="date_of_birth" type="date" value={form.date_of_birth || ''} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>SSN</label>
              <input name="ssn" value={form.ssn || ''} onChange={handleChange} />
            </div>
            <div className="form-group full-width">
              <label>Address</label>
              <input name="address" value={form.address || ''} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>City</label>
              <input name="city" value={form.city || ''} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>State</label>
              <input name="state" value={form.state || ''} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>ZIP</label>
              <input name="zip" value={form.zip || ''} onChange={handleChange} />
            </div>
          </div>
        ) : (
          <div className="detail-grid">
            <div className="detail-item">
              <span className="detail-label">Email</span>
              <span className="detail-value">{employee.email || '—'}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Phone</span>
              <span className="detail-value">{employee.phone || '—'}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Date of Birth</span>
              <span className="detail-value">{employee.date_of_birth || '—'}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">SSN</span>
              <span className="detail-value">{employee.ssn ? `•••-••-${employee.ssn.slice(-4)}` : '—'}</span>
            </div>
            <div className="detail-item full-width">
              <span className="detail-label">Address</span>
              <span className="detail-value">
                {employee.address
                  ? `${employee.address}, ${employee.city || ''} ${employee.state || ''} ${employee.zip || ''}`
                  : '—'}
              </span>
            </div>
          </div>
        )}
      </section>

      {/* W2 Info */}
      <section className="detail-section">
        <h2>W-2 Information</h2>
        {editing ? (
          <div className="form-grid">
            <div className="form-group">
              <label>Employer EIN</label>
              <input name="employer_ein" value={form.employer_ein || ''} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Filing Status</label>
              <select name="filing_status" value={form.filing_status || ''} onChange={handleChange}>
                <option value="">Select...</option>
                <option value="single">Single</option>
                <option value="married_joint">Married Filing Jointly</option>
                <option value="married_separate">Married Filing Separately</option>
                <option value="head_of_household">Head of Household</option>
              </select>
            </div>
            <div className="form-group">
              <label>Wages/Tips</label>
              <input name="wages_tips" type="number" step="0.01" value={form.wages_tips || ''} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Federal Tax Withheld</label>
              <input name="federal_tax_withheld" type="number" step="0.01" value={form.federal_tax_withheld || ''} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>SS Wages</label>
              <input name="social_security_wages" type="number" step="0.01" value={form.social_security_wages || ''} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>SS Tax</label>
              <input name="social_security_tax" type="number" step="0.01" value={form.social_security_tax || ''} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Medicare Wages</label>
              <input name="medicare_wages" type="number" step="0.01" value={form.medicare_wages || ''} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Medicare Tax</label>
              <input name="medicare_tax" type="number" step="0.01" value={form.medicare_tax || ''} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>State Wages</label>
              <input name="state_wages" type="number" step="0.01" value={form.state_wages || ''} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>State Tax</label>
              <input name="state_tax" type="number" step="0.01" value={form.state_tax || ''} onChange={handleChange} />
            </div>
          </div>
        ) : (
          <div className="detail-grid">
            <div className="detail-item">
              <span className="detail-label">Employer EIN</span>
              <span className="detail-value">{employee.employer_ein || '—'}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Filing Status</span>
              <span className="detail-value">{employee.filing_status?.replace(/_/g, ' ') || '—'}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Wages/Tips</span>
              <span className="detail-value">{formatCurrency(employee.wages_tips)}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Federal Tax Withheld</span>
              <span className="detail-value">{formatCurrency(employee.federal_tax_withheld)}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Social Security Wages</span>
              <span className="detail-value">{formatCurrency(employee.social_security_wages)}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Social Security Tax</span>
              <span className="detail-value">{formatCurrency(employee.social_security_tax)}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Medicare Wages</span>
              <span className="detail-value">{formatCurrency(employee.medicare_wages)}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Medicare Tax</span>
              <span className="detail-value">{formatCurrency(employee.medicare_tax)}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">State Wages</span>
              <span className="detail-value">{formatCurrency(employee.state_wages)}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">State Income Tax</span>
              <span className="detail-value">{formatCurrency(employee.state_tax)}</span>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
