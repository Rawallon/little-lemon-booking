import React, { useEffect, useMemo, useState } from 'react'

const OCCASIONS = ['None', 'Birthday', 'Anniversary', 'Business', 'Other']

function todayISO() {
  const d = new Date()
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

function isEmail(value) {
  if (!value) return false
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

function isPhone(value) {
  if (!value) return false
  // Permissive: digits, spaces, +, parentheses, hyphen
  return /^[0-9+()\s-]{8,}$/.test(value)
}

function validateStep(step, data) {
  const errors = {}

  if (step === 1) {
    if (!data.date) errors.date = 'Required'
    if (!data.time) errors.time = 'Required'
    if (!data.guests) errors.guests = 'Required'
    if (data.guests && (Number(data.guests) < 1 || Number(data.guests) > 10)) {
      errors.guests = 'Guests must be 1 to 10'
    }
  }

  if (step === 2) {
    if (!data.firstName) errors.firstName = 'Required'
    if (!data.lastName) errors.lastName = 'Required'
    if (!data.email) errors.email = 'Required'
    if (data.email && !isEmail(data.email)) errors.email = 'Invalid email address'
    if (data.phone && !isPhone(data.phone)) errors.phone = 'Invalid phone number'
  }

  return errors
}

export default function BookingForm({ getAvailableTimes, onConfirmed, onCancel }) {
  const [step, setStep] = useState(1)

  const [data, setData] = useState({
    date: todayISO(),
    time: '',
    guests: 2,
    occasion: 'None',
    seating: 'Indoor',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    notes: '',
  })

  const [touched, setTouched] = useState({})
  const [errors, setErrors] = useState({})

  const timeOptions = useMemo(() => getAvailableTimes(data.date), [getAvailableTimes, data.date])

  useEffect(() => {
    // If date changes, clear time if it becomes unavailable.
    if (data.time && !timeOptions.includes(data.time)) {
      setData(prev => ({ ...prev, time: '' }))
    }
  }, [data.time, timeOptions])

  function update(field, value) {
    setData(prev => ({ ...prev, [field]: value }))
  }

  function markTouched(field) {
    setTouched(prev => ({ ...prev, [field]: true }))
  }

  function next() {
    const stepErrors = validateStep(step, data)
    setErrors(stepErrors)
    if (Object.keys(stepErrors).length > 0) {
      // mark all fields in this step as touched so errors show
      if (step === 1) setTouched(prev => ({ ...prev, date: true, time: true, guests: true }))
      if (step === 2) setTouched(prev => ({ ...prev, firstName: true, lastName: true, email: true, phone: true }))
      return
    }
    setStep(s => Math.min(3, s + 1))
  }

  function back() {
    setStep(s => Math.max(1, s - 1))
  }

  function confirm() {
    const step2Errors = validateStep(2, data)
    setErrors(step2Errors)
    if (Object.keys(step2Errors).length > 0) {
      setTouched(prev => ({ ...prev, firstName: true, lastName: true, email: true, phone: true }))
      setStep(2)
      return
    }
    onConfirmed({
      ...data,
      createdAt: new Date().toISOString(),
      id: Math.random().toString(16).slice(2, 10).toUpperCase(),
    })
  }

  const stepTitle = step === 1 ? 'Reservation details' : step === 2 ? 'Your details' : 'Review and confirm'

  const showError = (field) => touched[field] && errors[field]

  return (
    <section className="card">
      <div className="cardHeader">
        <div>
          <h1>Reserve a table</h1>
          <p className="muted">Step {step} of 3 · {stepTitle}</p>
        </div>
        <button className="ghost" onClick={onCancel} aria-label="Cancel booking">
          Cancel
        </button>
      </div>

      <div className="stepper" role="list" aria-label="Booking steps">
        <div className={step === 1 ? 'step active' : 'step'} role="listitem">1</div>
        <div className={step === 2 ? 'step active' : 'step'} role="listitem">2</div>
        <div className={step === 3 ? 'step active' : 'step'} role="listitem">3</div>
      </div>

      {step === 1 && (
        <form className="form" onSubmit={(e) => { e.preventDefault(); next() }}>
          <div className="grid2">
            <div className="field">
              <label htmlFor="date">Date <span className="req">*</span></label>
              <input
                id="date"
                type="date"
                value={data.date}
                min={todayISO()}
                onChange={(e) => update('date', e.target.value)}
                onBlur={() => markTouched('date')}
                aria-invalid={Boolean(showError('date'))}
              />
              {showError('date') && <div className="error">{errors.date}</div>}
            </div>

            <div className="field">
              <label htmlFor="time">Time <span className="req">*</span></label>
              <select
                id="time"
                value={data.time}
                onChange={(e) => update('time', e.target.value)}
                onBlur={() => markTouched('time')}
                aria-invalid={Boolean(showError('time'))}
              >
                <option value="">Select a time</option>
                {timeOptions.map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
              {showError('time') && <div className="error">{errors.time}</div>}
            </div>

            <div className="field">
              <label htmlFor="guests">Number of diners <span className="req">*</span></label>
              <input
                id="guests"
                type="number"
                min="1"
                max="10"
                value={data.guests}
                onChange={(e) => update('guests', e.target.value)}
                onBlur={() => markTouched('guests')}
                aria-invalid={Boolean(showError('guests'))}
              />
              {showError('guests') && <div className="error">{errors.guests}</div>}
              <div className="hint">1 to 10 guests</div>
            </div>

            <div className="field">
              <label htmlFor="occasion">Occasion</label>
              <select
                id="occasion"
                value={data.occasion}
                onChange={(e) => update('occasion', e.target.value)}
              >
                {OCCASIONS.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
          </div>

          <div className="field">
            <label>Seating</label>
            <div className="radioRow" role="radiogroup" aria-label="Seating preference">
              <label className={data.seating === 'Indoor' ? 'radioChip selected' : 'radioChip'}>
                <input
                  type="radio"
                  name="seating"
                  value="Indoor"
                  checked={data.seating === 'Indoor'}
                  onChange={(e) => update('seating', e.target.value)}
                />
                Indoor
              </label>
              <label className={data.seating === 'Outdoor' ? 'radioChip selected' : 'radioChip'}>
                <input
                  type="radio"
                  name="seating"
                  value="Outdoor"
                  checked={data.seating === 'Outdoor'}
                  onChange={(e) => update('seating', e.target.value)}
                />
                Outdoor
              </label>
            </div>
          </div>

          <div className="actions">
            <button type="button" className="secondary" onClick={onCancel}>Back</button>
            <button type="submit" className="primary">Continue</button>
          </div>
        </form>
      )}

      {step === 2 && (
        <form className="form" onSubmit={(e) => { e.preventDefault(); next() }}>
          <div className="grid2">
            <div className="field">
              <label htmlFor="firstName">First name <span className="req">*</span></label>
              <input
                id="firstName"
                value={data.firstName}
                onChange={(e) => update('firstName', e.target.value)}
                onBlur={() => markTouched('firstName')}
                aria-invalid={Boolean(showError('firstName'))}
              />
              {showError('firstName') && <div className="error">{errors.firstName}</div>}
            </div>

            <div className="field">
              <label htmlFor="lastName">Last name <span className="req">*</span></label>
              <input
                id="lastName"
                value={data.lastName}
                onChange={(e) => update('lastName', e.target.value)}
                onBlur={() => markTouched('lastName')}
                aria-invalid={Boolean(showError('lastName'))}
              />
              {showError('lastName') && <div className="error">{errors.lastName}</div>}
            </div>

            <div className="field">
              <label htmlFor="email">Email <span className="req">*</span></label>
              <input
                id="email"
                type="email"
                placeholder="name@example.com"
                value={data.email}
                onChange={(e) => update('email', e.target.value)}
                onBlur={() => markTouched('email')}
                aria-invalid={Boolean(showError('email'))}
              />
              {showError('email') && <div className="error">{errors.email}</div>}
            </div>

            <div className="field">
              <label htmlFor="phone">Phone (optional)</label>
              <input
                id="phone"
                type="tel"
                placeholder="+55 41 99999-9999"
                value={data.phone}
                onChange={(e) => update('phone', e.target.value)}
                onBlur={() => markTouched('phone')}
                aria-invalid={Boolean(showError('phone'))}
              />
              {showError('phone') && <div className="error">{errors.phone}</div>}
            </div>
          </div>

          <div className="field">
            <label htmlFor="notes">Notes (optional)</label>
            <textarea
              id="notes"
              rows="3"
              value={data.notes}
              onChange={(e) => update('notes', e.target.value)}
              placeholder="Allergies, accessibility, special requests"
            />
          </div>

          <div className="actions">
            <button type="button" className="secondary" onClick={back}>Back</button>
            <button type="submit" className="primary">Review</button>
          </div>
        </form>
      )}

      {step === 3 && (
        <div className="review">
          <div className="reviewGrid">
            <div className="reviewItem">
              <div className="reviewLabel">Date</div>
              <div className="reviewValue">{data.date}</div>
            </div>
            <div className="reviewItem">
              <div className="reviewLabel">Time</div>
              <div className="reviewValue">{data.time || 'Not selected'}</div>
            </div>
            <div className="reviewItem">
              <div className="reviewLabel">Diners</div>
              <div className="reviewValue">{data.guests}</div>
            </div>
            <div className="reviewItem">
              <div className="reviewLabel">Occasion</div>
              <div className="reviewValue">{data.occasion}</div>
            </div>
            <div className="reviewItem">
              <div className="reviewLabel">Seating</div>
              <div className="reviewValue">{data.seating}</div>
            </div>
            <div className="reviewItem">
              <div className="reviewLabel">Name</div>
              <div className="reviewValue">{data.firstName} {data.lastName}</div>
            </div>
            <div className="reviewItem">
              <div className="reviewLabel">Email</div>
              <div className="reviewValue">{data.email}</div>
            </div>
            <div className="reviewItem">
              <div className="reviewLabel">Phone</div>
              <div className="reviewValue">{data.phone || 'Not provided'}</div>
            </div>
          </div>

          {data.notes && (
            <div className="reviewNotes">
              <div className="reviewLabel">Notes</div>
              <div className="reviewValue">{data.notes}</div>
            </div>
          )}

          <div className="actions">
            <button className="secondary" onClick={back}>Back</button>
            <button className="primary" onClick={confirm}>Confirm booking</button>
          </div>

          <p className="muted small">
            Fields marked with <span className="req">*</span> are required.
          </p>
        </div>
      )}
    </section>
  )
}
