import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { api } from '../services/api';
import Alert from '../components/Alert';
import Spinner from '../components/Spinner';

export default function EventForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    title: '',
    description: '',
    event_date: '',
    venue: '',
    registration_limit: 50,
  });

  useEffect(() => {
    if (isEdit) {
      api.getEvent(id)
        .then((ev) => {
          const localDate = new Date(ev.event_date).toISOString().slice(0, 16);
          setForm({
            title: ev.title,
            description: ev.description,
            event_date: localDate,
            venue: ev.venue,
            registration_limit: ev.registration_limit,
          });
        })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));
    }
  }, [id, isEdit]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      if (isEdit) {
        await api.updateEvent(id, form);
      } else {
        await api.createEvent(form);
      }
      navigate('/admin');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="max-w-2xl mx-auto">
      <Link to="/admin" className="text-sm text-blue-600 hover:underline inline-block mb-4">
        ← Back to dashboard
      </Link>

      <div className="card">
        <h1 className="text-2xl font-bold text-slate-800 mb-6">
          {isEdit ? 'Edit Event' : 'Create New Event'}
        </h1>

        <Alert type="error" message={error} onClose={() => setError('')} />

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-slate-700 mb-1">
              Event title *
            </label>
            <input
              id="title"
              type="text"
              required
              className="input"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>

          <div>
            <label htmlFor="desc" className="block text-sm font-medium text-slate-700 mb-1">
              Description *
            </label>
            <textarea
              id="desc"
              rows="4"
              required
              className="input"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="date" className="block text-sm font-medium text-slate-700 mb-1">
                Date & time *
              </label>
              <input
                id="date"
                type="datetime-local"
                required
                className="input"
                value={form.event_date}
                onChange={(e) => setForm({ ...form, event_date: e.target.value })}
              />
            </div>

            <div>
              <label htmlFor="limit" className="block text-sm font-medium text-slate-700 mb-1">
                Registration limit *
              </label>
              <input
                id="limit"
                type="number"
                min="1"
                required
                className="input"
                value={form.registration_limit}
                onChange={(e) => setForm({ ...form, registration_limit: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label htmlFor="venue" className="block text-sm font-medium text-slate-700 mb-1">
              Venue *
            </label>
            <input
              id="venue"
              type="text"
              required
              className="input"
              value={form.venue}
              onChange={(e) => setForm({ ...form, venue: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Link to="/admin" className="btn-secondary">
              Cancel
            </Link>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : isEdit ? 'Update event' : 'Create event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}