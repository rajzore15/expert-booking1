import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { fetchExperts } from '../utils/api';

const CATEGORIES = ['All', 'Technology', 'Business', 'Design', 'Marketing', 'Finance', 'Health', 'Education', 'Legal'];

function StarRating({ rating }) {
  return (
    <span className="rating">
      ★ {rating.toFixed(1)}
    </span>
  );
}

function ExpertCard({ expert }) {
  return (
    <Link to={`/experts/${expert._id}`} className="expert-card">
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
        <div className="expert-avatar">{expert.avatar || expert.name.slice(0, 2).toUpperCase()}</div>
        <div style={{ flex: 1 }}>
          <div className="expert-name">{expert.name}</div>
          <div className="expert-spec">{expert.specialization}</div>
          <div className="expert-meta">
            <span className="badge badge-category">{expert.category}</span>
            <span className="badge badge-exp">{expert.experience} yrs</span>
            <StarRating rating={expert.rating} />
          </div>
          <div style={{ marginTop: '0.75rem', color: 'var(--text2)', fontSize: '0.8rem' }}>
            ${expert.hourlyRate}/hr
          </div>
        </div>
      </div>
    </Link>
  );
}

export default function ExpertListing() {
  const [experts, setExperts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [searchInput, setSearchInput] = useState('');

  const loadExperts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 6 };
      if (search) params.search = search;
      if (category !== 'All') params.category = category;
      const res = await fetchExperts(params);
      setExperts(res.data);
      setPagination(res.pagination);
    } catch (err) {
      setError(err.message || 'Failed to load experts');
    } finally {
      setLoading(false);
    }
  }, [search, category, page]);

  useEffect(() => { loadExperts(); }, [loadExperts]);

  const handleSearch = (e) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  };

  const handleCategory = (cat) => {
    setCategory(cat);
    setPage(1);
  };

  return (
    <div className="page">
      <div className="hero" style={{ padding: '2rem 0 1.5rem' }}>
        <h1>Find Your <span>Expert</span></h1>
        <p>Book 1-on-1 sessions with verified professionals across every domain.</p>
      </div>

      <div className="search-filters">
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.5rem', flex: 1 }}>
          <input
            className="search-input"
            type="text"
            placeholder="Search by name..."
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">Search</button>
        </form>
        <select
          className="filter-select"
          value={category}
          onChange={e => handleCategory(e.target.value)}
        >
          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {error && <div className="error-box">⚠ {error}</div>}

      {loading ? (
        <div className="loading">
          <div className="spinner" />
          <div>Loading experts...</div>
        </div>
      ) : experts.length === 0 ? (
        <div className="loading">
          <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🔍</div>
          <div>No experts found. Try a different search.</div>
        </div>
      ) : (
        <>
          <div style={{ color: 'var(--text2)', fontSize: '0.85rem', marginBottom: '1rem' }}>
            Showing {experts.length} of {pagination.total} experts
          </div>
          <div className="experts-grid">
            {experts.map(expert => <ExpertCard key={expert._id} expert={expert} />)}
          </div>

          {pagination.totalPages > 1 && (
            <div className="pagination">
              <button
                className="page-btn"
                onClick={() => setPage(p => p - 1)}
                disabled={page === 1}
              >←</button>
              {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(p => (
                <button
                  key={p}
                  className={`page-btn${page === p ? ' active' : ''}`}
                  onClick={() => setPage(p)}
                >{p}</button>
              ))}
              <button
                className="page-btn"
                onClick={() => setPage(p => p + 1)}
                disabled={page === pagination.totalPages}
              >→</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
