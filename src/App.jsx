import React, { useMemo, useState } from 'react'
import BookingForm from './components/BookingForm.jsx'
import ConfirmedBooking from './components/ConfirmedBooking.jsx'

function generateTimeOptions(dateISO) {
  // Simple deterministic list; in a real app this would come from an API.
  const baseTimes = ['17:00','17:30','18:00','18:30','19:00','19:30','20:00','20:30','21:00']
  if (!dateISO) return baseTimes

  // Add a light variation by date to simulate availability changes.
  const day = Number(dateISO.slice(-2)) || 0
  const removeIndex = day % 3
  return baseTimes.filter((_, i) => i !== removeIndex)
}

export default function App() {
  const [route, setRoute] = useState('home') // home | booking | confirmed
  const [confirmed, setConfirmed] = useState(null)

  const heroSubtitle = 'Reserve a table in seconds, with clear steps and instant confirmation.'

  function goBooking() {
    setRoute('booking')
    setConfirmed(null)
  }

  function onConfirmed(payload) {
    setConfirmed(payload)
    setRoute('confirmed')
  }

  return (
    <div className="page">
      <header className="header">
        <div className="brand">
          <div className="logo" aria-hidden="true">LL</div>
          <div>
            <div className="brandName">Little Lemon</div>
            <div className="brandTag">Mediterranean Kitchen</div>
          </div>
        </div>

        <nav className="nav">
          <button className="linkBtn" onClick={() => setRoute('home')}>Home</button>
          <button className="linkBtn" onClick={goBooking}>Book a table</button>
        </nav>
      </header>

      <main className="main">
        {route === 'home' && (
          <section className="card hero">
            <h1>Book a table</h1>
            <p className="muted">{heroSubtitle}</p>
            <div className="heroActions">
              <button className="primary" onClick={goBooking}>Start booking</button>
              <a className="secondary" href="#details">See how it works</a>
            </div>

            <div id="details" className="heroGrid">
              <div className="miniCard">
                <div className="miniTitle">1. Pick a date</div>
                <div className="miniBody">Choose a date that works for you.</div>
              </div>
              <div className="miniCard">
                <div className="miniTitle">2. Choose a time</div>
                <div className="miniBody">See available time slots instantly.</div>
              </div>
              <div className="miniCard">
                <div className="miniTitle">3. Confirm</div>
                <div className="miniBody">Enter your details and get confirmation.</div>
              </div>
            </div>
          </section>
        )}

        {route === 'booking' && (
          <BookingForm
            getAvailableTimes={generateTimeOptions}
            onConfirmed={onConfirmed}
            onCancel={() => setRoute('home')}
          />
        )}

        {route === 'confirmed' && (
          <ConfirmedBooking
            booking={confirmed}
            onBookAnother={goBooking}
            onGoHome={() => setRoute('home')}
          />
        )}
      </main>

      <footer className="footer">
        <div className="footerInner">
          <span>© {new Date().getFullYear()} Little Lemon</span>
          <span className="muted">Prototype booking experience</span>
        </div>
      </footer>
    </div>
  )
}
