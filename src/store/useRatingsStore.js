import { create } from 'zustand'
import { updateProperty } from '../api'

const useRatingsStore = create((set, get) => ({
  ratingsByProperty: {},
  setInitialRatings: (propertyId, ratings) =>
    set((s) => ({ ratingsByProperty: { ...s.ratingsByProperty, [propertyId]: Array.isArray(ratings) ? ratings : [] } })),
  addRating: async (propertyId, rating, property) => {
    // update local state
    set((s) => {
      const existing = s.ratingsByProperty[propertyId] ?? (Array.isArray(property?.ratings) ? property.ratings : [])
      const next = [...existing, Number(rating)]
      return { ratingsByProperty: { ...s.ratingsByProperty, [propertyId]: next } }
    })

    const ratings = get().ratingsByProperty[propertyId]
    console.log('Nouvelle évaluation pour', propertyId, rating)
    // compute average
    const avg = ratings.reduce((a, b) => a + Number(b), 0) / (ratings.length || 1)
    console.log('Moyenne pour la propriété', propertyId, avg)
    if (avg > 4.5) {
      try {
        // show alert
        alert('Propriété excellente !')
      } catch {
        /* ignore */
      }
    }

    // persist to server: try to patch ratings array
    try {
      await updateProperty(propertyId, { ratings })
    } catch (err) {
      console.warn('Failed to persist ratings', err)
    }
    return { avg }
  },
  getAverage: (propertyId) => {
    const ratings = get().ratingsByProperty[propertyId] ?? []
    if (!ratings.length) return null
    const avg = ratings.reduce((a, b) => a + Number(b), 0) / ratings.length
    return avg
  },
}))

export default useRatingsStore
