import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { Save, Upload, UserPlus } from 'lucide-react'
import toast from 'react-hot-toast'

export default function AddEmployee() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [ssnCard, setSsnCard] = useState(null)
  const [driversLicense, setDriversLicense] = useState(null)

  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zip: '',
    date_of_birth: '',
    ssn: '',
    // W2 fields
    employer_ein: '',
    wages_tips: '',
    federal_tax_withheld: '',
    social_security_wages: '',
    social_security_tax: '',
    medicare_wages: '',
    medicare_tax: '',
    state_wages: '',
    state_tax: '',
    filing_status: '',
  })

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const uploadFile = async (file, employeeId, docType) => {
    const ext = file.name.split('.').pop()
    const path = `${employeeId}/${docType}.${ext}`
    const { error } = await supabase.storage
      .from('employee-documents')
      .upload(path, file, { upsert: true })
    if (error) throw error
    return path
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.first_name || !form.last_name) {
      toast.error('First and last name are required')
      return
    }
    setLoading(true)

    try {
      const { data, error } = await supabase
        .from('employees')
        .insert({
          ...form,
          wages_tips: form.wages_tips ? parseFloat(form.wages_tips) : null,
          federal_tax_withheld: form.federal_tax_withheld ? parseFloat(form.federal_tax_withheld) : null,
          social_security_wages: form.social_security_wages ? parseFloat(form.social_security_wages) : null,
          social_security_tax: form.social_security_tax ? parseFloat(form.social_security_tax) : null,
          medicare_wages: form.medicare_wages ? parseFloat(form.medicare_wages) : null,
          medicare_tax: form.medicare_tax ? parseFloat(form.medicare_tax) : null,
          state_wages: form.state_wages ? parseFloat(form.state_wages) : null,
          state_tax: form.state_tax ? parseFloat(form.state_tax) : null,
          created_by: user.id,
        })
        .select()
        .single()

      if (error) throw error

      // Upload documents
      if (ssnCard) {
        const path = await uploadFile(ssnCard, data.id, 'ssn-card')
        await supabase.from('employees')
          .update({ ssn_card_path: path })
          .eq('id', data.id)
      }
      if (driversLicense) {
        const path = await uploadFile(driversLicense, data.id, 'drivers-license')
        await supabase.from('employees')
          .update({ drivers_license_path: path })
          .eq('id', data.id)
      }

      toast.success('Employee added successfully')
      navigate(`/employee/${data.id}`)
    } catch (error) {
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>
          <UserPlus size={28} />
          Add Employee
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="employee-form">
        {/* Personal Information */}
        <section className="form-section">
          <h2>Personal Information</h2>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="first_name">First Name *</label>
              <input id="first_name" name="first_name" value={form.first_name} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label htmlFor="last_name">Last Name *</label>
              <input id="last_name" name="last_name" value={form.last_name} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input id="email" name="email" type="email" value={form.email} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label htmlFor="phone">Phone</label>
              <input id="phone" name="phone" type="tel" value={form.phone} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label htmlFor="date_of_birth">Date of Birth</label>
              <input id="date_of_birth" name="date_of_birth" type="date" value={form.date_of_birth} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label htmlFor="ssn">Social Security Number</label>
              <input id="ssn" name="ssn" value={form.ssn} onChange={handleChange} placeholder="XXX-XX-XXXX" />
            </div>
          </div>
        </section>

        {/* Address */}
        <section className="form-section">
          <h2>Address</h2>
          <div className="form-grid">
            <div className="form-group full-width">
              <label htmlFor="address">Street Address</label>
              <input id="address" name="address" value={form.address} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label htmlFor="city">City</label>
              <input id="city" name="city" value={form.city} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label htmlFor="state">State</label>
              <input id="state" name="state" value={form.state} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label htmlFor="zip">ZIP Code</label>
              <input id="zip" name="zip" value={form.zip} onChange={handleChange} />
            </div>
          </div>
        </section>

        {/* Document Uploads */}
        <section className="form-section">
          <h2>Documents</h2>
          <div className="form-grid">
            <div className="form-group">
              <label>
                <Upload size={16} />
                Social Security Card
              </label>
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => setSsnCard(e.target.files[0])}
              />
              {ssnCard && <span className="file-name">{ssnCard.name}</span>}
            </div>
            <div className="form-group">
              <label>
                <Upload size={16} />
                Driver's License
              </label>
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => setDriversLicense(e.target.files[0])}
              />
              {driversLicense && <span className="file-name">{driversLicense.name}</span>}
            </div>
          </div>
        </section>

        {/* W2 Information */}
        <section className="form-section">
          <h2>W-2 Information</h2>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="employer_ein">Employer EIN</label>
              <input id="employer_ein" name="employer_ein" value={form.employer_ein} onChange={handleChange} placeholder="XX-XXXXXXX" />
            </div>
            <div className="form-group">
              <label htmlFor="filing_status">Filing Status</label>
              <select id="filing_status" name="filing_status" value={form.filing_status} onChange={handleChange}>
                <option value="">Select...</option>
                <option value="single">Single</option>
                <option value="married_joint">Married Filing Jointly</option>
                <option value="married_separate">Married Filing Separately</option>
                <option value="head_of_household">Head of Household</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="wages_tips">Wages, Tips, Other Compensation</label>
              <input id="wages_tips" name="wages_tips" type="number" step="0.01" value={form.wages_tips} onChange={handleChange} placeholder="0.00" />
            </div>
            <div className="form-group">
              <label htmlFor="federal_tax_withheld">Federal Income Tax Withheld</label>
              <input id="federal_tax_withheld" name="federal_tax_withheld" type="number" step="0.01" value={form.federal_tax_withheld} onChange={handleChange} placeholder="0.00" />
            </div>
            <div className="form-group">
              <label htmlFor="social_security_wages">Social Security Wages</label>
              <input id="social_security_wages" name="social_security_wages" type="number" step="0.01" value={form.social_security_wages} onChange={handleChange} placeholder="0.00" />
            </div>
            <div className="form-group">
              <label htmlFor="social_security_tax">Social Security Tax Withheld</label>
              <input id="social_security_tax" name="social_security_tax" type="number" step="0.01" value={form.social_security_tax} onChange={handleChange} placeholder="0.00" />
            </div>
            <div className="form-group">
              <label htmlFor="medicare_wages">Medicare Wages</label>
              <input id="medicare_wages" name="medicare_wages" type="number" step="0.01" value={form.medicare_wages} onChange={handleChange} placeholder="0.00" />
            </div>
            <div className="form-group">
              <label htmlFor="medicare_tax">Medicare Tax Withheld</label>
              <input id="medicare_tax" name="medicare_tax" type="number" step="0.01" value={form.medicare_tax} onChange={handleChange} placeholder="0.00" />
            </div>
            <div className="form-group">
              <label htmlFor="state_wages">State Wages</label>
              <input id="state_wages" name="state_wages" type="number" step="0.01" value={form.state_wages} onChange={handleChange} placeholder="0.00" />
            </div>
            <div className="form-group">
              <label htmlFor="state_tax">State Income Tax</label>
              <input id="state_tax" name="state_tax" type="number" step="0.01" value={form.state_tax} onChange={handleChange} placeholder="0.00" />
            </div>
          </div>
        </section>

        <div className="form-actions">
          <button type="button" className="btn btn-ghost" onClick={() => navigate('/')}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            <Save size={18} />
            {loading ? 'Saving...' : 'Save Employee'}
          </button>
        </div>
      </form>
    </div>
  )
}
