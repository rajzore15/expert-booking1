import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { fetchExpertById } from '../utils/api';
import { useSocket } from '../hooks/useSocket';

function groupSlotsByDate(slots) {
  const groups = {};
  slots.forEach(slot => {
    if (!groups[slot.date]) groups[slot.date] = [];
    groups[slot.date].push(slot);
  });
  return groups;
}

function formatDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

export default function ExpertDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [expert, setExpert] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    fetchExpertById(id)
      .then(res => setExpert(res.data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  // Real-time socket updates
  useSocket(id, ({ date, timeSlot, isBooked }) => {
    setExpert(prev => {
      if (!prev) return prev;
      const updatedSlots = prev.availableSlots.map(s =>
        s.date === date && s.time === timeSlot ? { ...s, isBooked } : s
      );
      return { ...prev, availableSlots: updatedSlots };
    });
  });

  const handleBook = (date, time) => {
    navigate(`/book/${id}`, { state: { date, time, expertName: expert.name } });
  };

  if (loading) return <div className="page"><div className="loading"><div className="spinner" /><div>Loading expert details...</div></div></div>;
  if (error) return <div className="page"><div className="error-box">⚠ {error}</div></div>;
  if (!expert) return null;

  const today = new Date().toISOString().split('T')[0];
  const futureSlots = expert.availableSlots.filter(s => s.date >= today);
  const grouped = groupSlotsByDate(futureSlots);
  const dates = Object.keys(grouped).sort().slice(0, 7); // Show next 7 days

  return (
    <div className="page">
      <Link to="/" className="back-link">← Back to Experts</Link>

      <div className="expert-detail-header">
        <div className="expert-detail-avatar">
          {expert.avatar || expert.name.slice(0, 2).toUpperCase()}
        </div>
        <div>
          <div className="expert-detail-name">{expert.name}</div>
          <div style={{ color: 'var(--text2)' }}>{expert.specialization}</div>
          <div className="expert-detail-meta">
            <span className="badge badge-category">{expert.category}</span>
            <span className="badge badge-exp">{expert.experience} years exp</span>
            <span className="rating">★ {expert.rating.toFixed(1)}</span>
            <span style={{ color: 'var(--text2)', fontSize: '0.85rem' }}>${expert.hourlyRate}/hr</span>
          </div>
        </div>
      </div>

      {expert.bio && (
        <div className="card" style={{ marginBottom: '2rem' }}>
          <p style={{ color: 'var(--text2)', lineHeight: 1.8 }}>{expert.bio}</p>
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem' }}>
        <h2 style={{ fontFamily: 'DM Serif Display, serif', fontSize: '1.4rem' }}>Available Slots</h2>
        <span className="live-badge"><span className="live-dot"></span>Live Updates</span>
      </div>

      {dates.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', color: 'var(--text2)', padding: '2rem' }}>
          No available slots at the moment.
        </div>
      ) : (
        dates.map(date => (
          <div key={date} className="slots-section">
            <div className="slots-date">{formatDate(date)}</div>
            <div className="slots-grid">
              {grouped[date].map(slot => (
                <button
                  key={slot.time}
                  className={`slot-btn${slot.isBooked ? ' booked' : ''}`}
                  disabled={slot.isBooked}
                  onClick={() => !slot.isBooked && handleBook(date, slot.time)}
                >
                  {slot.time}{slot.isBooked ? ' ✗' : ''}
                </button>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
