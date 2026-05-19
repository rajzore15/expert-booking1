const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const Expert = require('../models/Expert');

// POST /api/bookings
const createBooking = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { expertId, userName, email, phone, date, timeSlot, notes } = req.body;

    // Find expert and lock the document within transaction
    const expert = await Expert.findById(expertId).session(session);
    if (!expert) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ success: false, message: 'Expert not found' });
    }

    // Find the slot
    const slot = expert.availableSlots.find(
      s => s.date === date && s.time === timeSlot
    );

    if (!slot) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ success: false, message: 'Time slot not found' });
    }

    if (slot.isBooked) {
      await session.abortTransaction();
      session.endSession();
      return res.status(409).json({ success: false, message: 'This slot is already booked. Please choose another slot.' });
    }

    // Mark slot as booked
    slot.isBooked = true;
    await expert.save({ session });

    // Create booking
    const booking = new Booking({
      expertId,
      expertName: expert.name,
      userName,
      email,
      phone,
      date,
      timeSlot,
      notes: notes || ''
    });

    await booking.save({ session });
    await session.commitTransaction();
    session.endSession();

    // Emit real-time update via Socket.io
    req.io.to(`expert-${expertId}`).emit('slot-booked', {
      expertId,
      date,
      timeSlot,
      isBooked: true
    });

    res.status(201).json({
      success: true,
      message: 'Booking confirmed successfully!',
      data: booking
    });
  } catch (err) {
    await session.abortTransaction();
    session.endSession();

    // Duplicate key error (race condition fallback)
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'This slot was just booked by someone else. Please choose another slot.'
      });
    }

    console.error('createBooking error:', err);
    res.status(500).json({ success: false, message: 'Failed to create booking' });
  }
};

// PATCH /api/bookings/:id/status
const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value' });
    }

    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    res.json({ success: true, data: booking });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ success: false, message: 'Invalid booking ID' });
    }
    res.status(500).json({ success: false, message: 'Failed to update booking status' });
  }
};

// GET /api/bookings?email=
const getBookingsByEmail = async (req, res) => {
  try {
    const { email } = req.query;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email query parameter is required' });
    }

    const bookings = await Booking.find({ email: email.toLowerCase() })
      .sort({ createdAt: -1 });

    res.json({ success: true, data: bookings });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch bookings' });
  }
};

module.exports = { createBooking, updateBookingStatus, getBookingsByEmail };
