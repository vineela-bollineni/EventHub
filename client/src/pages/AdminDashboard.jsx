import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import Spinner from '../components/Spinner';
import Alert from '../components/Alert';
import Badge from '../components/Badge';

export default function AdminDashboard() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadEvents = () => {
    setLoading(true);
    api.getEvents()
      .then(setEvents)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}" and all its registrations?`)) return;
    try {
      await api.deleteEvent(id);
      setEvents((prev) => prev.filter((e) => e.id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <Spinner />;

  const totalRegistrations = events.reduce((sum, e) => sum + e.registered_count, 0);
  const totalCapacity = events.reduce((sum, e) => sum + e.registration_limit, 0);

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Admin Dashboard</h1>
          <p className="text-sm text-slate-500">Overview of events, capacities, and participant records.</p>
        </div>
        <Link to="/admin/events/new" className="btn-primary text-center">
          + Create event
        </Link>
      </div>

      <Alert type="error" message={error} onClose={() => setError('')} />

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="card">
          <span className="text-xs font-medium text-slate-500">Total Events</span>
          <p className="text-2xl font-bold text-slate-800 mt-1">{events.length}</p>
        </div>
        <div className="card">
          <span className="text-xs font-medium text-slate-500">Total Registered Participants</span>
          <p className="text-2xl font-bold text-blue-600 mt-1">{totalRegistrations}</p>
        </div>
        <div className="card">
          <span className="text-xs font-medium text-slate-500">Total Seat Capacity</span>
          <p className="text-2xl font-bold text-slate-800 mt-1">{totalCapacity}</p>
        </div>
      </div>

      {/* Events Management Table */}
      <div className="card overflow-x-auto p-0">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
              <th className="py-3 px-4">Event</th>
              <th className="py-3 px-4">Date & Venue</th>
              <th className="py-3 px-4">Registrations</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-sm">
            {events.map((ev) => {
              const isFull = ev.registered_count >= ev.registration_limit;
              return (
                <tr key={ev.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4 font-medium text-slate-800">{ev.title}</td>
                  <td className="py-3 px-4 text-xs text-slate-600">
                    <div>{new Date(ev.event_date).toLocaleDateString()}</div>
                    <div className="text-slate-400">{ev.venue}</div>
                  </td>
                  <td className="py-3 px-4 font-medium">
                    {ev.registered_count} / {ev.registration_limit}
                  </td>
                  <td className="py-3 px-4">
                    <Badge variant={isFull ? 'full' : 'open'}>
                      {isFull ? 'Full' : 'Open'}
                    </Badge>
                  </td>
                  <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                    <Link to={`/admin/events/${ev.id}/participants`} className="btn-secondary text-xs px-2.5 py-1.5">
                      Participants
                    </Link>
                    <Link to={`/admin/events/${ev.id}/edit`} className="btn-secondary text-xs px-2.5 py-1.5">
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(ev.id, ev.title)}
                      className="btn-danger text-xs px-2.5 py-1.5"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}