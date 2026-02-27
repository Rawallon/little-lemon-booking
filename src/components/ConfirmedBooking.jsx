import React from 'react'

export default function ConfirmedBooking({ booking, onBookAnother, onGoHome }) {
  if (!booking) {
    return (
      <section className="card">
        <h1>Booking confirmed</h1>
        <p className="muted">Your reservation is confirmed.</p>
        <div className="actions">
          <button className="primary" onClick={onBookAnother}>Book another</button>
          <button className="secondary" onClick={onGoHome}>Home</button>
        </div>
      </section>
    )
  }

  return (
    <section className="card">
      <div className="successHeader">
        <div className="successIcon" aria-hidden="true">✓</div>
        <div>
          <h1>Booking confirmed</h1>
          <p className="muted">Confirmation code: <strong>{booking.id}</strong></p>
        </div>
      </div>

      <div className="reviewGrid">
        <div className="reviewItem">
          <div className="reviewLabel">Date</div>
          <div className="reviewValue">{booking.date}</div>
        </div>
        <div className="reviewItem">
          <div className="reviewLabel">Time</div>
          <div className="reviewValue">{booking.time}</div>
        </div>
        <div className="reviewItem">
          <div className="reviewLabel">Diners</div>
          <div className="reviewValue">{booking.guests}</div>
        </div>
        <div className="reviewItem">
          <div className="reviewLabel">Occasion</div>
          <div className="reviewValue">{booking.occasion}</div>
        </div>
        <div className="reviewItem">
          <div className="reviewLabel">Seating</div>
          <div className="reviewValue">{booking.seating}</div>
        </div>
        <div className="reviewItem">
          <div className="reviewLabel">Name</div>
          <div className="reviewValue">{booking.firstName} {booking.lastName}</div>
        </div>
        <div className="reviewItem">
          <div className="reviewLabel">Email</div>
          <div className="reviewValue">{booking.email}</div>
        </div>
        <div className="reviewItem">
          <div className="reviewLabel">Phone</div>
          <div className="reviewValue">{booking.phone || 'Not provided'}</div>
        </div>
      </div>

      <div className="actions">
        <button className="primary" onClick={onBookAnother}>Book another</button>
        <button className="secondary" onClick={onGoHome}>Home</button>
      </div>

      <p className="muted small">
        A confirmation email would be sent in a production system. This is a prototype.
      </p>
    </section>
  )
}
