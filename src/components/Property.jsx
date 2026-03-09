import  { useState, useEffect } from 'react'
import {  updateProperty } from '../api'
import useRatingsStore from '../store/useRatingsStore'
import { useNavigate } from 'react-router-dom'

export default function Property({ property }) {
  const navigate = useNavigate()
  const propertyId = property?.id
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [showRating, setShowRating] = useState(false)
  const [ratingValue, setRatingValue] = useState('5')
  const [ratingBusy, setRatingBusy] = useState(false)
  const [ratingSuccess, setRatingSuccess] = useState(null)
  const [ratingError, setRatingError] = useState(null)
  const addRating = useRatingsStore((s) => s.addRating)
  const setInitialRatings = useRatingsStore((s) => s.setInitialRatings)

  useEffect(() => {
    if (propertyId && Array.isArray(property?.ratings)) {
      setInitialRatings(propertyId, property.ratings)
    }
  }, [propertyId, property, setInitialRatings])
  
  if (!property) return null

  const { id, title, address, price, views, image, available } = property

  const handleReserveClick = async () => {
    setError(null)
    setBusy(true)
    try {
      // increment views on server
      await updateProperty(id, { views: (views ?? 0) + 1 })
      // navigate to reservation page, pass property id and basic info
      navigate('/reserve', { state: { propertyId: id, property } })
    } catch (err) {
      setError(err?.message || 'Impossible d\u2019effectuer la réservation')
    } finally {
      setBusy(false)
    }
  }

  return (
    <article className="property" aria-labelledby={`property-${id}`}>
      {image && (
        <img src={image} alt={title || 'property image'} className="property-image" />
      )}
      <div className="property-body">
        <h3 id={`property-${id}`} className="property-title">{title || 'Sans titre'}</h3>
        {address && <p className="property-address">{address}</p>}
        <div className="property-meta">
          <span className="property-price">Prix: <strong>{price ?? '—'}</strong></span>
          <span className="property-views">Vues: <strong>{views ?? 0}</strong></span>
        </div>

        {available ? (
          <div className="property-actions">
            <button className="reserve-btn" onClick={handleReserveClick} disabled={busy}>
              {busy ? 'Patientez...' : 'Réserver la propriété'}
            </button>
            <div style={{ marginLeft: 8 }}>
              <button className="rating-btn" onClick={() => { setShowRating((s) => !s); setRatingSuccess(null); setRatingError(null); }}>
                Ajouter une évaluation
              </button>
              {showRating && (
                <div className="rating-controls">
                  <select value={ratingValue} onChange={(e) => setRatingValue(e.target.value)}>
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4</option>
                    <option value="5">5</option>
                  </select>
                  <button
                    className="rating-submit"
                    onClick={async () => {
                      setRatingBusy(true)
                      setRatingError(null)
                      try {
                        const result = await addRating(id, Number(ratingValue), property)
                        setRatingSuccess('Merci pour votre évaluation.')
                        setShowRating(false)
                        console.log('Average after add:', result?.avg)
                      } catch (err) {
                        setRatingError(err?.message || 'Erreur lors de l\u2019envoi de l\u2019évaluation')
                      } finally {
                        setRatingBusy(false)
                      }
                    }}
                    disabled={ratingBusy}
                  >
                    {ratingBusy ? 'Envoi...' : 'Envoyer'}
                  </button>
                </div>
              )}
              {ratingSuccess && <div className="rating-success">{ratingSuccess}</div>}
              {ratingError && <div className="rating-error">{ratingError}</div>}
            </div>
            {error && <div className="reservation-error">{error}</div>}
          </div>
        ) : (
          <div className="not-available">Non disponible</div>
        )}
      </div>
    </article>
  )
}
