const pool = require('../config/db');
const crypto = require('crypto');

// Helper to generate unique Registration ID like EVT-2026-84A2
function generateRegistrationCode() {
  const randomPart = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `EVT-2026-${randomPart}`;
}

// GET /api/events - List all events
exports.getAllEvents = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM events ORDER BY event_date ASC'
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load events', error: err.message });
  }
};

// GET /api/events/:id - Single event details
exports.getEventById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM events WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Event not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load event details', error: err.message });
  }
};

// POST /api/events/:id/register - Register participant safely
exports.registerForEvent = async (req, res) => {
  const { id } = req.params;
  const { participant_name, participant_email, participant_phone } = req.body;

  if (!participant_name || !participant_email) {
    return res.status(400).json({ message: 'Name and email are required.' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Lock the event row to prevent concurrent overbooking
    const eventRes = await client.query(
      'SELECT id, title, registration_limit, registered_count FROM events WHERE id = $1 FOR UPDATE',
      [id]
    );

    if (eventRes.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ message: 'Event not found.' });
    }

    const event = eventRes.rows[0];
    if (event.registered_count >= event.registration_limit) {
      await client.query('ROLLBACK');
      return res.status(409).json({ message: 'Registration closed: Capacity has been reached.' });
    }

    const registrationCode = generateRegistrationCode();

    const insertRes = await client.query(
      `INSERT INTO registrations (registration_code, event_id, participant_name, participant_email, participant_phone)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [registrationCode, id, participant_name.trim(), participant_email.trim().toLowerCase(), participant_phone || null]
    );

    await client.query(
      'UPDATE events SET registered_count = registered_count + 1 WHERE id = $1',
      [id]
    );

    await client.query('COMMIT');

    res.status(201).json({
      message: 'Registration successful!',
      registration: insertRes.rows[0],
      event_title: event.title,
    });
  } catch (err) {
    await client.query('ROLLBACK');
    // PostgreSQL unique violation error code
    if (err.code === '23505') {
      return res.status(409).json({ message: 'You have already registered for this event with this email.' });
    }
    res.status(500).json({ message: 'Registration failed. Please try again.', error: err.message });
  } finally {
    client.release();
  }
};

// GET /api/events/lookup/:query - Lookup registration by Registration ID or Email
exports.lookupRegistration = async (req, res) => {
  try {
    const { query } = req.params;
    const cleanQuery = query.trim();

    const result = await pool.query(
      `SELECT r.*, e.title AS event_title, e.event_date, e.venue
       FROM registrations r
       JOIN events e ON r.event_id = e.id
       WHERE UPPER(r.registration_code) = UPPER($1) OR LOWER(r.participant_email) = LOWER($1)
       ORDER BY r.registered_at DESC`,
      [cleanQuery]
    );

    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: 'Lookup failed', error: err.message });
  }
};