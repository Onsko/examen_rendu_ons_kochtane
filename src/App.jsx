import React from 'react'
import './App.css'
import { Routes, Route } from 'react-router-dom'
import Properties from './components/Properties'
import ReservationForm from './components/ReservationForm'

function App() {
  return (
    <div className="App">
      <header>
        <h1>Bienvenu</h1>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Properties />} />
          <Route path="/reserve" element={<ReservationForm />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
