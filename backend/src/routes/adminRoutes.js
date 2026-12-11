const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');

router.post('/login', adminController.loginAdmin);
router.post('/events', adminController.createEvent);
router.put('/events/:id', adminController.updateEvent);
router.delete('/events/:id', adminController.deleteEvent);
router.get('/events/:id/participants', adminController.getEventParticipants);
router.get('/events/:id/export', adminController.exportParticipantsCSV);

module.exports = router;