const pool = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// POST /api/admin/login
exports.loginAdmin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const result = await pool.query('SELECT * FROM admins WHERE email = $1', [
      email.toLowerCase().trim(),
    ]);

    if (result.rows.length === 0) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const admin = result.rows[0];
    const passwordMatch = await bcrypt.compare(password, admin.password_hash);
    if (!passwordMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = jwt.sign(
      { id: admin.id, email: admin.email, full_name: admin.full_name },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
    );

    res.json({
      token,
      admin: { id: admin.id, full_name: admin.full_name, email: admin.email },
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/admin/events — Create event
exports.createEvent = async (req, res, next) => {
  try {
    const { title, description, event_date, venue, registration_limit } = req.body;

    const result = await pool.query(
      `INSERT INTO events (title, description, event_date, venue, registration_limit)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [title.trim(), description.trim(), event_date, venue.trim(), parseInt(registration_limit, 10)]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};

// PUT /api/admin/events/:id — Update event
exports.updateEvent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, description, event_date, venue, registration_limit } = req.body;

    const result = await pool.query(
      `UPDATE events
       SET title = $1, description = $2, event_date = $3, venue = $4, registration_limit = $5
       WHERE id = $6
       RETURNING *`,
      [title.trim(), description.trim(), event_date, venue.trim(), parseInt(registration_limit, 10), id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Event not found.' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/admin/events/:id — Delete event
exports.deleteEvent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const check = await pool.query('SELECT id FROM events WHERE id = $1', [id]);
    if (check.rows.length === 0) {
      return res.status(404).json({ message: 'Event not found.' });
    }
    await pool.query('DELETE FROM events WHERE id = $1', [id]);
    res.json({ message: 'Event deleted successfully.' });
  } catch (err) {
    next(err);
  }
};

// GET /api/admin/events/:id/participants — Participants for one event
exports.getEventParticipants = async (req, res, next) => {
  try {
    const { id } = req.params;

    const eventRes = await pool.query('SELECT * FROM events WHERE id = $1', [id]);
    if (eventRes.rows.length === 0) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    const participantsRes = await pool.query(
      'SELECT * FROM registrations WHERE event_id = $1 ORDER BY registered_at DESC',
      [id]
    );

    res.json({ event: eventRes.rows[0], participants: participantsRes.rows });
  } catch (err) {
    next(err);
  }
};

// GET /api/admin/events/:id/export — CSV download
exports.exportParticipantsCSV = async (req, res, next) => {
  try {
    const { id } = req.params;

    const eventRes = await pool.query('SELECT title FROM events WHERE id = $1', [id]);
    if (eventRes.rows.length === 0) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    const participantsRes = await pool.query(
      `SELECT registration_code, participant_name, participant_email,
              participant_phone, registered_at
       FROM registrations
       WHERE event_id = $1
       ORDER BY registered_at ASC`,
      [id]
    );

    const headers = ['Registration ID', 'Participant Name', 'Email', 'Phone', 'Registered At'];
    const rows = participantsRes.rows.map((p) => [
      p.registration_code,
      `"${p.participant_name.replace(/"/g, '""')}"`,
      p.participant_email,
      p.participant_phone || 'N/A',
      new Date(p.registered_at).toISOString(),
    ]);

    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const safeFilename = eventRes.rows[0].title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${safeFilename}-participants.csv"`
    );
    res.send(csv);
  } catch (err) {
    next(err);
  }
};
