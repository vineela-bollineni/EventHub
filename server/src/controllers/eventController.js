const pool = require('../config/db');
const generateRegCode = require('../utils/generateRegCode');

// GET /api/events
exports.getAllEvents = async (req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM events ORDER BY event_date ASC');
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
};

// GET /api/events/:id
exports.getEventById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM events WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Event not found.' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};

// POST /api/events/:id/register
exports.registerForEvent = async (req, res, next) => {
  const { id } = req.params;
  const { participant_name, participant_email, participant_phone } = req.body;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Lock the row to prevent concurrent overbooking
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
      return res
        .status(409)
        .json({ message: 'Registration closed: all seats have been filled.' });
    }

    const registrationCode = generateRegCode();

    const insertRes = await client.query(
      `INSERT INTO registrations
         (registration_code, event_id, participant_name, participant_email, participant_phone)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [
        registrationCode,
        id,
        participant_name.trim(),
        participant_email.trim().toLowerCase(),
        participant_phone ? participant_phone.trim() : null,
      ]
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
    // 23505 = unique_violation (duplicate email for this event)
    if (err.code === '23505') {
      return res
        .status(409)
        .json({ message: 'You are already registered for this event with this email.' });
    }
    next(err);
  } finally {
    client.release();
  }
};

// GET /api/events/lookup/:query
exports.lookupRegistration = async (req, res, next) => {
  try {
    const { query } = req.params;
    const clean = query.trim();

    const result = await pool.query(
      `SELECT r.*, e.title AS event_title, e.event_date, e.venue
       FROM registrations r
       JOIN events e ON r.event_id = e.id
       WHERE UPPER(r.registration_code) = UPPER($1)
          OR LOWER(r.participant_email) = LOWER($1)
       ORDER BY r.registered_at DESC`,
      [clean]
    );

    res.json(result.rows);
  } catch (err) {
    next(err);
  }
};
