const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { createBooking, updateBookingStatus, getBookingsByEmail } = require('../controllers/bookingController');

// Validation middleware
const validateBooking = [
  body('expertId').notEmpty().withMessage('Expert ID is required'),
  body('userName').trim().notEmpty().withMessage('Name is required')
    .isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('phone').trim().notEmpty().withMessage('Phone number is required')
    .matches(/^[\d\s\+\-\(\)]{7,15}$/).withMessage('Please enter a valid phone number'),
  body('date').notEmpty().withMessage('Date is required'),
  body('timeSlot').notEmpty().withMessage('Time slot is required'),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array().map(e => ({ field: e.path, message: e.msg }))
      });
    }
    next();
  }
];

router.get('/', getBookingsByEmail);
router.post('/', validateBooking, createBooking);
router.patch('/:id/status', updateBookingStatus);

module.exports = router;
