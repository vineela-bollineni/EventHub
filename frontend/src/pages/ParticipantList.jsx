import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../services/api';
import Spinner from '../components/Spinner';
import Alert from '../components/Alert';
import Badge from '../components/Badge';
import EmptyState from '../components/EmptyState';

export default function ParticipantList() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.getParticipants(id)
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner />;
  if (!data) return <Alert type="error" message={error || 'Unable to load participants'} />;

  const { event, participants } = data;
  const filtered = participants.filter(
    (p) =>
      p.participant_name.toLowerCase().includes(search.toLowerCase()) ||
      p.participant_email.toLowerCase().includes(search.toLowerCase()) ||
      p.registration_code.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <Link to="/admin" className="text-sm text-blue-600 hover:underline inline-block mb-4">
        ← Back to dashboard
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{event.title}</h1>
          <p className="text-sm text-slate-500">
            Registered participants: <span className="font-semibold text-slate-800">{participants.length} / {event.registration_limit}</span>
          </p>
        </div>

        <a
          href={api.getExportCsvUrl(id)}
          className="btn-secondary text-center"
          download
        >
          Export CSV
        </a>
      </div>

      <div className="mb-4">
        <input
          type="text"
          placeholder="Search by Registration ID, name, or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input sm:max-w-md"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No participants found"
          description="No one has registered for this event yet (or no records match your search)."
        />
      ) : (
        <div className="card overflow-x-auto p-0">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">Registration ID</th>
                <th className="py-3 px-4">Participant Name</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Phone</th>
                <th className="py-3 px-4">Registered On</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4">
                    <Badge variant="id">{p.registration_code}</Badge>
                  </td>
                  <td className="py-3 px-4 font-medium text-slate-800">{p.participant_name}</td>
                  <td className="py-3 px-4 text-slate-600">{p.participant_email}</td>
                  <td className="py-3 px-4 text-slate-500">{p.participant_phone || '—'}</td>
                  <td className="py-3 px-4 text-xs text-slate-500">
                    {new Date(p.registered_at).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}