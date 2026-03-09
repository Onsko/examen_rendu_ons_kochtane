import React, { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { createReservation, updateProperty, fetchProperty } from '../api'

export default function ReservationForm() {
  const { state } = useLocation()
  const navigate = useNavigate()
  const property = state?.property
  const propertyId = state?.propertyId ?? property?.id

  const [form, setForm] = useState({ tenantName: '', phone: '', startDate: '', endDate: '' })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [propData, setPropData] = useState(property ?? null)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((s) => ({ ...s, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    // validate dates: start must be before end
    const start = new Date(form.startDate)
    const end = new Date(form.endDate)
    if (isNaN(start) || isNaN(end) || start >= end) {
      setError('La date de début doit être antérieure à la date de fin')
      return
    }

    setSubmitting(true)
    setError(null)
    try {
      await createReservation({ propertyId, ...form })
      // mark property unavailable on server
      try {
        await updateProperty(propertyId, { available: false })
      } catch (patchErr) {
        // ignore patch error but log
        console.warn('updateProperty failed', patchErr)
      }

      // compute total price
      const sourceProp = propData || property || {}
      const rawPrice = sourceProp.price
      const parsePrice = (p) => {
        if (p == null) return 0
        if (typeof p === 'number') return p
        const n = parseFloat(String(p).replace(/[^0-9.-]/g, '').replace(',', '.'))
        return Number.isFinite(n) ? n : 0
      }

      const pricePerDay = parsePrice(rawPrice)
      const start = new Date(form.startDate)
      const end = new Date(form.endDate)
      const days = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)))
      const total = pricePerDay * days

      const title = sourceProp.title || 'cette propriété'
      setSuccess(`M./Mme ${form.tenantName}, votre réservation pour la propriété ${title} est confirmée pour un prix de ${total}${pricePerDay ? '€' : ''}`)
      // reset form
      setForm({ tenantName: '', phone: '', startDate: '', endDate: '' })
    } catch (err) {
      setError(err?.message || 'Erreur lors de l\u2019envoi')
    } finally {
      setSubmitting(false)
    }
  }

  useEffect(() => {
    if (!propData && propertyId) {
      fetchProperty(propertyId).then((d) => setPropData(d)).catch(() => {})
    }
  }, [propData, propertyId])

  return (
    <div className="reservation-page">
      <header>
        <h2>Réserver </h2>
        {property && (
          <div className="reservation-property">
            <strong>{property.title}</strong>
            {property.address && <div>{property.address}</div>}
          </div>
        )}
      </header>

      <form className="reservation-form" onSubmit={handleSubmit}>
        <input name="tenantName" placeholder="Nom du locataire" value={form.tenantName} onChange={handleChange} required />
        <input name="phone" placeholder="Numéro de téléphone" value={form.phone} onChange={handleChange} required />
        <label style={{ fontSize: '0.85rem', color: '#444' }}>Date début</label>
        <input name="startDate" type="date" value={form.startDate} onChange={handleChange} required />
        <label style={{ fontSize: '0.85rem', color: '#444' }}>Date fin</label>
        <input name="endDate" type="date" value={form.endDate} onChange={handleChange} required />
        <div className="reservation-actions">
          <button type="submit" disabled={submitting} className="reserve-submit">{submitting ? 'Envoi...' : 'Valider'}</button>
          <button type="button" className="reserve-cancel" onClick={() => navigate(-1)}>Annuler</button>
        </div>
        {error && <div className="reservation-error">{error}</div>}
        {success && <div className="reservation-success">{success}</div>}
      </form>
    </div>
  )
}
