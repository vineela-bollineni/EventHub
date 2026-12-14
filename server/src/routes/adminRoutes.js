const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const requireAdmin = require('../middleware/auth');
const validate = require('../middleware/validate');

const eventSchema = {
  title:              { required: true,  type: 'string', label: 'Event title' },
  description:        { required: true,  type: 'string', label: 'Description' },
  event_date:         { required: true,  type: 'string', label: 'Event date' },
  venue:              { required: true,  type: 'string', label: 'Venue' },
  registration_limit: { required: true,  type: 'number', min: 1, label: 'Registration limit' },
};

// Public
router.post(
  '/login',
  validate({
    email:    { required: true, type: 'email',  label: 'Email' },
    password: { required: true, type: 'string', label: 'Password' },
  }),
  adminController.loginAdmin
);

// Protected
router.post('/events',           requireAdmin, validate(eventSchema), adminController.createEvent);
router.put('/events/:id',        requireAdmin, validate(eventSchema), adminController.updateEvent);
router.delete('/events/:id',     requireAdmin,                        adminController.deleteEvent);
router.get('/events/:id/participants', requireAdmin,                  adminController.getEventParticipants);
router.get('/events/:id/export',      requireAdmin,                  adminController.exportParticipantsCSV);

module.exports = router;
