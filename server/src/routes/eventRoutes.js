const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');
const validate = require('../middleware/validate');

router.get('/',                eventController.getAllEvents);
router.get('/lookup/:query',   eventController.lookupRegistration);
router.get('/:id',             eventController.getEventById);

router.post(
  '/:id/register',
  validate({
    participant_name:  { required: true,  type: 'string', label: 'Full name' },
    participant_email: { required: true,  type: 'email',  label: 'Email address' },
    participant_phone: { required: true,  type: 'phone',  label: 'Phone number' },
  }),
  eventController.registerForEvent
);

module.exports = router;
