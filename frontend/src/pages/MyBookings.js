import { useState } from 'react';
import { fetchBookingsByEmail } from '../utils/api';

function formatDate(dateStr) {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'
  });
}

export default function MyBookings() {
  const [email, setEmail] = useState('');
  const [inputEmail, setInputEmail] = useState('');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!inputEmail.trim() || !/^\S+@\S+\.\S+$/.test(inputEmail.trim())) {
      setError('Please enter a valid email address');
      return;
    }
    setLoading(true);
    setError('');
    setEmail(inputEmail.trim());
    try {
      const res = await fetchBookingsByEmail(inputEmail.trim());
      setBookings(res.data);
      setSearched(true);
    } catch (err) {
      setError(err.message || 'Failed to fetch bookings');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <h1 className="page-title">My Bookings</h1>
      <p className="page-subtitle">Enter your email to view your session bookings.</p>

      <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.75rem', maxWidth: '500px', marginBottom: '2rem' }}>
        <input
          className="search-input"
          type="email"
          placeholder="your@email.com"
          value={inputEmail}
          onChange={e => setInputEmail(e.target.value)}
          required
        />
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Searching...' : 'Search'}
        </button>
      </form>

      {error && <div className="error-box">⚠ {error}</div>}

      {loading && (
        <div className="loading"><div className="spinner" /><div>Loading your bookings...</div></div>
      )}

      {!loading && searched && (
        <>
          <div style={{ color: 'var(--text2)', fontSize: '0.85rem', marginBottom: '1rem' }}>
            {bookings.length > 0
              ? `Found ${bookings.length} booking${bookings.length !== 1 ? 's' : ''} for ${email}`
              : `No bookings found for ${email}`}
          </div>

          {bookings.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', color: 'var(--text2)', padding: '3rem' }}>
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📅</div>
              <div>No bookings found. <a href="/" style={{ color: 'var(--accent)' }}>Book a session</a></div>
            </div>
          ) : (
            <div className="bookings-list">
              {bookings.map(booking => (
                <div key={booking._id} className="booking-card">
                  <div className="booking-card-header">
                    <div>
                      <div className="booking-expert-name">{booking.expertName}</div>
                      <div className="booking-meta">
                        <span>📅 {formatDate(booking.date)}</span>
                        <span>⏰ {booking.timeSlot}</span>
                        <span>👤 {booking.userName}</span>
                      </div>
                    </div>
                    <span className={`status-badge status-${booking.status}`}>{booking.status}</span>
                  </div>
                  {booking.notes && (
                    <div style={{ marginTop: '0.5rem', padding: '0.75rem', background: 'var(--bg)', borderRadius: '8px', color: 'var(--text2)', fontSize: '0.85rem' }}>
                      💬 {booking.notes}
                    </div>
                  )}
                  <div style={{ marginTop: '0.75rem', color: 'var(--text2)', fontSize: '0.75rem' }}>
                    Booked on {new Date(booking.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
