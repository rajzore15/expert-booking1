import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import ExpertListing from './pages/ExpertListing';
import ExpertDetail from './pages/ExpertDetail';
import BookingForm from './pages/BookingForm';
import MyBookings from './pages/MyBookings';

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<ExpertListing />} />
        <Route path="/experts/:id" element={<ExpertDetail />} />
        <Route path="/book/:expertId" element={<BookingForm />} />
        <Route path="/my-bookings" element={<MyBookings />} />
        <Route path="*" element={
          <div className="page" style={{ textAlign: 'center', padding: '4rem' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>404</div>
            <a href="/" style={{ color: 'var(--accent)' }}>Go Home</a>
          </div>
        } />
      </Routes>
    </BrowserRouter>
  );
}
