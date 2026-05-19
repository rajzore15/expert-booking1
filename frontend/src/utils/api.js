const BASE = process.env.REACT_APP_API_URL || '/api';

const handleResponse = async (res) => {
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Something went wrong');
  return data;
};

export const fetchExperts = (params = {}) => {
  const qs = new URLSearchParams(params).toString();
  return fetch(`${BASE}/experts?${qs}`).then(handleResponse);
};

export const fetchExpertById = (id) =>
  fetch(`${BASE}/experts/${id}`).then(handleResponse);

export const createBooking = (body) =>
  fetch(`${BASE}/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  }).then(handleResponse);

export const fetchBookingsByEmail = (email) =>
  fetch(`${BASE}/bookings?email=${encodeURIComponent(email)}`).then(handleResponse);

export const updateBookingStatus = (id, status) =>
  fetch(`${BASE}/bookings/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status })
  }).then(handleResponse);
