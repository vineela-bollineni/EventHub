import { useState } from 'react';
import { api } from '../services/api';
import Alert from '../components/Alert';
import Badge from '../components/Badge';
import EmptyState from '../components/EmptyState';

export default function LookupRegistration() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setError('');
    try {
      const data = await api.lookupRegistration(query);
      setResults(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-slate-800 mb-1">Check Registration</h1>
      <p className="text-sm text-slate-500 mb-6">
        Enter your Registration ID (e.g., EVT-2026-84A2) or registered email address.
      </p>

      <Alert type="error" message={error} onClose={() => setError('')} />

      <form onSubmit={handleSearch} className="flex gap-2 mb-6">
        <input
          type="text"
          required
          placeholder="Registration ID or email..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="input"
          aria-label="Registration ID or email"
        />
        <button type="submit" disabled={loading} className="btn-primary shrink-0">
          {loading ? 'Searching...' : 'Find pass'}
        </button>
      </form>

      {results && results.length === 0 && (
        <EmptyState
          title="No registrations found"
          description="Double-check your Registration ID or email address and try again."
        />
      )}

      {results && results.length > 0 && (
        <div className="space-y-4">
          {results.map((reg) => (
            <div key={reg.id} className="card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Badge variant="id">{reg.registration_code}</Badge>
                  <Badge variant="open">Confirmed</Badge>
                </div>
                <h2 className="text-lg font-semibold text-slate-800">{reg.event_title}</h2>
                <p className="text-xs text-slate-500">
                  {new Date(reg.event_date).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })} · {reg.venue}
                </p>
                <p className="text-sm text-slate-700 mt-2">
                  Participant: <span className="font-medium">{reg.participant_name}</span> ({reg.participant_email})
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}