import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import Spinner from '../components/Spinner';
import Alert from '../components/Alert';
import Badge from '../components/Badge';
import CapacityBar from '../components/CapacityBar';
import EmptyState from '../components/EmptyState';

export default function BrowseEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [filterOpenOnly, setFilterOpenOnly] = useState(false);

  useEffect(() => {
    api.getEvents()
      .then(setEvents)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const filteredEvents = events.filter((ev) => {
    const matchesSearch =
      ev.title.toLowerCase().includes(search.toLowerCase()) ||
      ev.venue.toLowerCase().includes(search.toLowerCase());
    const isFull = ev.registered_count >= ev.registration_limit;
    if (filterOpenOnly && isFull) return false;
    return matchesSearch;
  });

  if (loading) return <Spinner />;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Upcoming Events</h1>
        <p className="text-sm text-slate-500 mt-1">Browse available events and reserve your spot online.</p>
      </div>

      <Alert type="error" message={error} onClose={() => setError('')} />

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <input
          type="text"
          placeholder="Search by event title or venue..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input sm:max-w-md"
          aria-label="Search events"
        />
        <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={filterOpenOnly}
            onChange={(e) => setFilterOpenOnly(e.target.checked)}
            className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
          />
          Show open events only
        </label>
      </div>

      {filteredEvents.length === 0 ? (
        <EmptyState
          title="No upcoming events available"
          description="Try clearing your search filter or check back later."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredEvents.map((ev) => {
            const isFull = ev.registered_count >= ev.registration_limit;
            const ratio = ev.registered_count / ev.registration_limit;

            return (
              <div key={ev.id} className="card flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h2 className="text-lg font-semibold text-slate-800 leading-snug">{ev.title}</h2>
                    {isFull ? (
                      <Badge variant="full">Capacity reached</Badge>
                    ) : ratio >= 0.8 ? (
                      <Badge variant="warning">Filling fast</Badge>
                    ) : (
                      <Badge variant="open">Open</Badge>
                    )}
                  </div>

                  <p className="text-xs text-slate-500 mb-3">
                    {new Date(ev.event_date).toLocaleString([], {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}{' '}
                    · {ev.venue}
                  </p>

                  <p className="text-sm text-slate-600 line-clamp-2 mb-4">{ev.description}</p>
                </div>

                <div className="pt-3 border-t border-slate-100">
                  <div className="mb-4">
                    <CapacityBar registered={ev.registered_count} limit={ev.registration_limit} />
                  </div>
                  <Link
                    to={`/events/${ev.id}`}
                    className={`block text-center w-full ${isFull ? 'btn-secondary' : 'btn-primary'}`}
                  >
                    {isFull ? 'View details (Full)' : 'Register now'}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}