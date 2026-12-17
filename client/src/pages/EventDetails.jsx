import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../services/api';
import Spinner from '../components/Spinner';
import Alert from '../components/Alert';
import Badge from '../components/Badge';
import CapacityBar from '../components/CapacityBar';

export default function EventDetails() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState(null);
  const [copied, setCopied] = useState(false);

  const [form, setForm] = useState({
    participant_name: '',
    participant_email: '',
    participant_phone: '',
  });

  // Accepts: 10-digit numbers, optionally prefixed with + and 1–3 digit country code
  // e.g.  9876543210  |  +919876543210  |  +1 800 555 0100
  const PHONE_RE = /^\+?[0-9\s\-]{7,15}$/;

  const validatePhone = (value) => {
    if (!value.trim()) return 'Phone number is required.';
    const digits = value.replace(/\D/g, '');
    if (!PHONE_RE.test(value.trim())) return 'Enter a valid phone number.';
    if (digits.length < 7 || digits.length > 15) return 'Phone number must be 7–15 digits.';
    return null;
  };

  const [phoneError, setPhoneError] = useState('');

  useEffect(() => {
    api.getEvent(id)
      .then(setEvent)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const pErr = validatePhone(form.participant_phone);
    if (pErr) { setPhoneError(pErr); return; }

    setSubmitting(true);
    try {
      const data = await api.registerForEvent(id, form);
      setConfirmation(data);
      setEvent((prev) => ({ ...prev, registered_count: prev.registered_count + 1 }));
      setPhoneError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const copyCode = () => {
    navigator.clipboard.writeText(confirmation.registration.registration_code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) return <Spinner />;
  if (!event) return <Alert type="error" message={error || 'Event not found'} />;

  const isFull = event.registered_count >= event.registration_limit;

  return (
    <div>
      <Link to="/" className="text-sm text-blue-600 hover:underline inline-block mb-4">
        ← Back to all events
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Event Info */}
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h1 className="text-2xl font-bold text-slate-800">{event.title}</h1>
            <Badge variant={isFull ? 'full' : 'open'}>
              {isFull ? 'Capacity reached' : 'Open'}
            </Badge>
          </div>

          <div className="text-sm text-slate-600 space-y-1 mb-5 pb-5 border-b border-slate-200">
            <p>
              <span className="font-medium text-slate-800">Date & Time:</span>{' '}
              {new Date(event.event_date).toLocaleString([], { dateStyle: 'full', timeStyle: 'short' })}
            </p>
            <p>
              <span className="font-medium text-slate-800">Venue:</span> {event.venue}
            </p>
          </div>

          <h2 className="text-lg font-semibold text-slate-800 mb-2">About this event</h2>
          <p className="text-sm text-slate-600 whitespace-pre-line leading-relaxed mb-6">
            {event.description}
          </p>

          <CapacityBar registered={event.registered_count} limit={event.registration_limit} />
        </div>

        {/* Right: Registration Form or Confirmation Card */}
        <div className="card h-fit">
          {confirmation ? (
            <div className="text-center py-2">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-green-100 text-green-700 text-xl font-bold mb-3">
                ✓
              </div>
              <h2 className="text-lg font-bold text-slate-800 mb-1">Registration Confirmed!</h2>
              <p className="text-xs text-slate-500 mb-4">
                Save your unique Registration ID below for check-in.
              </p>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                <span className="block text-xs text-blue-700 mb-1">Your Registration ID</span>
                <span className="font-mono text-lg font-bold text-blue-900">
                  {confirmation.registration.registration_code}
                </span>
              </div>

              <button onClick={copyCode} className="btn-primary w-full mb-2">
                {copied ? 'Copied!' : 'Copy Registration ID'}
              </button>
              <Link to="/" className="btn-secondary block w-full text-center">
                Browse more events
              </Link>
            </div>
          ) : (
            <>
              <h2 className="text-lg font-semibold text-slate-800 mb-4">Register for this event</h2>
              <Alert type="error" message={error} onClose={() => setError('')} />

              {isFull ? (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-700">
                  All {event.registration_limit} spots for this event have been filled. Registrations are closed.
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-1">
                      Full name *
                    </label>
                    <input
                      id="name"
                      type="text"
                      required
                      className="input"
                      placeholder="Enter your full name"
                      value={form.participant_name}
                      onChange={(e) => setForm({ ...form, participant_name: e.target.value })}
                    />
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">
                      Email address *
                    </label>
                    <input
                      id="email"
                      type="email"
                      required
                      className="input"
                      placeholder="you@example.com"
                      value={form.participant_email}
                      onChange={(e) => setForm({ ...form, participant_email: e.target.value })}
                    />
                  </div>

                  <div>
                    <label htmlFor="phone" className="block text-sm font-medium text-slate-700 mb-1">
                      Phone number *
                    </label>
                    <input
                      id="phone"
                      type="tel"
                      required
                      className={`input ${phoneError ? 'border-red-400 focus:border-red-500 focus:ring-red-100' : ''}`}
                      placeholder="+91 98765 43210"
                      value={form.participant_phone}
                      onChange={(e) => {
                        setForm({ ...form, participant_phone: e.target.value });
                        if (phoneError) setPhoneError(validatePhone(e.target.value) || '');
                      }}
                      onBlur={(e) => setPhoneError(validatePhone(e.target.value) || '')}
                    />
                    {phoneError && (
                      <p className="mt-1 text-xs text-red-600">{phoneError}</p>
                    )}
                    <p className="mt-1 text-xs text-slate-400">e.g. +91 98765 43210</p>
                  </div>

                  <button type="submit" disabled={submitting} className="btn-primary w-full">
                    {submitting ? 'Registering...' : 'Complete registration'}
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}