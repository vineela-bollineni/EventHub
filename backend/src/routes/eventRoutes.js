const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');

router.get('/', eventController.getAllEvents);
router.get('/lookup/:query', eventController.lookupRegistration);
router.get('/:id', eventController.getEventById);
router.post('/:id/register', eventController.registerForEvent);

module.exports = router;