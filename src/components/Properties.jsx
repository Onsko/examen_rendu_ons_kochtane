import  { useEffect, useState } from 'react'
import { fetchProperties } from '../api'
import Property from './Property'

export default function Properties() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [minPriceInput, setMinPriceInput] = useState('')
  const [maxPriceInput, setMaxPriceInput] = useState('')

  useEffect(() => {
    let mounted = true
    setLoading(true)
    fetchProperties()
      .then((data) => {
        if (!mounted) return
        setItems(Array.isArray(data) ? data : [])
      })
      .catch((err) => {
        if (!mounted) return
        setError(err.message || 'Erreur')
      })
      .finally(() => {
        if (!mounted) return
        setLoading(false)
      })

    return () => {
      mounted = false
    }
  }, [])

  if (loading) return <div>Chargement des propriétés...</div>
  if (error) return <div>Erreur: {error}</div>
  if (items.length === 0) return <div>Aucune propriété trouvée.</div>

  const parseNumber = (str) => {
    if (str === '' || str === null || str === undefined) return null
    const n = parseFloat(String(str).replace(/[^0-9.,-]/g, '').replace(',', '.'))
    return Number.isFinite(n) ? n : null
  }

  const min = parseNumber(minPriceInput)
  const max = parseNumber(maxPriceInput)

  const getPriceValue = (p) => {
    if (p == null) return null
    if (typeof p === 'number') return p
    const n = parseNumber(p)
    return n
  }

  const filtered = items.filter((it) => {
    const price = getPriceValue(it.price)
    // if no filter values, include all
    if (min == null && max == null) return true
    if (price == null) return false
    if (min != null && price < min) return false
    if (max != null && price > max) return false
    return true
  })

  return (
    <section className="properties">
      <h2>Propriétés ({filtered.length})</h2>

      <div className="properties-controls">
        <label>
          Prix min
          <input
            className="filter-input"
            type="text"
            placeholder="ex: 200"
            value={minPriceInput}
            onChange={(e) => setMinPriceInput(e.target.value)}
          />
        </label>
        <label>
          Prix max
          <input
            className="filter-input"
            type="text"
            placeholder="ex: 1200"
            value={maxPriceInput}
            onChange={(e) => setMaxPriceInput(e.target.value)}
          />
        </label>
        <button
          type="button"
          className="filter-clear"
          onClick={() => {
            setMinPriceInput('')
            setMaxPriceInput('')
          }}
        >
          Effacer
        </button>
      </div>

      {filtered.length === 0 ? (
        <div>Aucune propriété trouvée pour ces critères.</div>
      ) : (
        <div className="properties-list">
          {filtered.map((p) => (
            <Property key={p.id ?? p._id ?? p.title} property={p} />
          ))}
        </div>
      )}
    </section>
  )
}
