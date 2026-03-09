import axios from 'axios'

const api = axios.create({
	baseURL: 'http://localhost:3001',
	headers: { 'Content-Type': 'application/json' },
})

export async function fetchProperties() {
	const { data } = await api.get('/properties')
	return data
}

export async function createReservation(payload) {
	const { data } = await api.post('/reservations', payload)
	return data
}

export async function updateProperty(id, patch) {
	try {
		const { data } = await api.patch(`/properties/${id}`, patch)
		return data
	} catch (err) {
		// If resource not found in /properties, try /newProperties (fallback)
		if (err.response && err.response.status === 404) {
			const { data } = await api.patch(`/newProperties/${id}`, patch)
			return data
		}
		throw err
	}
}

export async function fetchProperty(id) {
	try {
		const { data } = await api.get(`/properties/${id}`)
		return data
	} catch (err) {
		if (err.response && err.response.status === 404) {
			const { data } = await api.get(`/newProperties/${id}`)
			return data
		}
		throw err
	}
}

export default api

