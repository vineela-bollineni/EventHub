const pool = require('../config/db');

// POST /api/admin/login
exports.loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await pool.query('SELECT * FROM admins WHERE email = $1', [email]);

    if (result.rows.length === 0 || result.rows[0].password_hash !== password) {
      return res.status(401).json({ message: 'Invalid admin email or password.' });
    }

    const admin = result.rows[0];
    res.json({
      token: `admin-session-${admin.id}`,
      admin: { id: admin.id, full_name: admin.full_name, email: admin.email },
    });
  } catch (err) {
    res.status(500).json({ message: 'Login failed', error: err.message });
  }
};

// POST /api/admin/events - Create new event
exports.createEvent = async (req, res) => {
  try {
    const { title, description, event_date, venue, registration_limit } = req.body;
    if (!title || !description || !event_date || !venue || !registration_limit) {
      return res.status(400).json({ message: 'All fields are required.' });
    }

    const result = await pool.query(
      `INSERT INTO events (title, description, event_date, venue, registration_limit)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [title, description, event_date, venue, parseInt(registration_limit, 10)]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Failed to create event', error: err.message });
  }
};

// PUT /api/admin/events/:id - Update event
exports.updateEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, event_date, venue, registration_limit } = req.body;

    const result = await pool.query(
      `UPDATE events
       SET title = $1, description = $2, event_date = $3, venue = $4, registration_limit = $5
       WHERE id = $6
       RETURNING *`,
      [title, description, event_date, venue, parseInt(registration_limit, 10), id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Event not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Failed to update event (check that limit is not below registered count).', error: err.message });
  }
};

// DELETE /api/admin/events/:id - Delete event
exports.deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM events WHERE id = $1', [id]);
    res.json({ message: 'Event deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete event', error: err.message });
  }
};

// GET /api/admin/events/:id/participants - View participants for an event
exports.getEventParticipants = async (req, res) => {
  try {
    const { id } = req.params;
    const eventRes = await pool.query('SELECT * FROM events WHERE id = $1', [id]);
    if (eventRes.rows.length === 0) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const participantsRes = await pool.query(
      'SELECT * FROM registrations WHERE event_id = $1 ORDER BY registered_at DESC',
      [id]
    );

    res.json({
      event: eventRes.rows[0],
      participants: participantsRes.rows,
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch participants', error: err.message });
  }
};

// GET /api/admin/events/:id/export - Export participants as CSV
exports.exportParticipantsCSV = async (req, res) => {
  try {
    const { id } = req.params;
    const eventRes = await pool.query('SELECT title FROM events WHERE id = $1', [id]);
    if (eventRes.rows.length === 0) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const participantsRes = await pool.query(
      'SELECT registration_code, participant_name, participant_email, participant_phone, registered_at FROM registrations WHERE event_id = $1 ORDER BY registered_at ASC',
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

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const safeFilename = eventRes.rows[0].title.toLowerCase().replace(/[^a-z0-9]+/g, '-');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}-participants.csv"`);
    res.send(csvContent);
  } catch (err) {
    res.status(500).json({ message: 'Failed to export CSV', error: err.message });
  }
};