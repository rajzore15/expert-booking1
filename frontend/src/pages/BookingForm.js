import { useState } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { createBooking } from '../utils/api';

const validate = (form) => {
  const errs = {};
  if (!form.userName.trim() || form.userName.trim().length < 2) errs.userName = 'Name must be at least 2 characters';
  if (!form.email.trim() || !/^\S+@\S+\.\S+$/.test(form.email)) errs.email = 'Valid email is required';
  if (!form.phone.trim() || !/^[\d\s\+\-\(\)]{7,15}$/.test(form.phone)) errs.phone = 'Valid phone number is required';
  return errs;
};

export default function BookingForm() {
  const { expertId } = useParams();
  const { state } = useLocation();
  const { date, time, expertName } = state || {};

  const [form, setForm] = useState({ userName: '', email: '', phone: '', notes: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(null);
  const [serverError, setServerError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    const errs = validate(form);
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setSubmitting(true);
    try {
      const res = await createBooking({
        expertId,
        userName: form.userName.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        date,
        timeSlot: time,
        notes: form.notes.trim()
      });
      setSuccess(res.data);
    } catch (err) {
      setServerError(err.message || 'Booking failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!date || !time) {
    return (
      <div className="page">
        <div className="error-box">Invalid booking request. Please select a slot first.</div>
        <Link to="/" className="btn btn-outline" style={{ marginTop: '1rem' }}>← Back to Experts</Link>
      </div>
    );
  }

  if (success) {
    return (
      <div className="page">
        <div className="success-box">
          <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>✅</div>
          <h2 style={{ fontFamily: 'DM Serif Display, serif', fontSize: '1.6rem', marginBottom: '0.5rem' }}>
            Booking Confirmed!
          </h2>
          <p style={{ color: 'var(--success)', marginBottom: '1.5rem' }}>
            Your session with <strong>{expertName}</strong> on {date} at {time} is booked.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/" className="btn btn-outline">Book Another</Link>
            <Link to="/my-bookings" className="btn btn-primary">View My Bookings</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <Link to={`/experts/${expertId}`} className="back-link">← Back to Expert</Link>

      <div style={{ maxWidth: '560px' }}>
        <h1 className="page-title">Book Session</h1>

        <div className="card" style={{ marginBottom: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div>
            <div style={{ fontWeight: 600 }}>{expertName}</div>
            <div style={{ color: 'var(--text2)', fontSize: '0.85rem', marginTop: '0.25rem' }}>
              📅 {new Date(date + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
              &nbsp;&nbsp;⏰ {time}
            </div>
          </div>
        </div>

        {serverError && <div className="error-box" style={{ marginBottom: '1rem' }}>⚠ {serverError}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input
                className={`form-input${errors.userName ? ' error' : ''}`}
                name="userName"
                placeholder="Your full name"
                value={form.userName}
                onChange={handleChange}
              />
              {errors.userName && <div className="form-error">{errors.userName}</div>}
            </div>
            <div className="form-group">
              <label className="form-label">Phone *</label>
              <input
                className={`form-input${errors.phone ? ' error' : ''}`}
                name="phone"
                placeholder="+1 234 567 8900"
                value={form.phone}
                onChange={handleChange}
              />
              {errors.phone && <div className="form-error">{errors.phone}</div>}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Email Address *</label>
            <input
              className={`form-input${errors.email ? ' error' : ''}`}
              name="email"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
            />
            {errors.email && <div className="form-error">{errors.email}</div>}
          </div>

          <div className="form-group">
            <label className="form-label">Notes / Agenda (optional)</label>
            <textarea
              className="form-input"
              name="notes"
              rows={4}
              placeholder="What would you like to discuss in this session?"
              value={form.notes}
              onChange={handleChange}
              style={{ resize: 'vertical' }}
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting} style={{ width: '100%', justifyContent: 'center', padding: '0.85rem' }}>
            {submitting ? 'Confirming Booking...' : 'Confirm Booking →'}
          </button>
        </form>
      </div>
    </div>
  );
}
