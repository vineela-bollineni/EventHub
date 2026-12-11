import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import BrowseEvents from './pages/BrowseEvents';
import EventDetails from './pages/EventDetails';
import LookupRegistration from './pages/LookupRegistration';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import EventForm from './pages/EventForm';
import ParticipantList from './pages/ParticipantList';

export default function App() {
  const [adminSession, setAdminSession] = useState(() => {
    const saved = localStorage.getItem('eventhub_admin');
    return saved ? JSON.parse(saved) : null;
  });

  const handleLogin = (data) => {
    localStorage.setItem('eventhub_admin', JSON.stringify(data));
    setAdminSession(data);
  };

  const handleLogout = () => {
    localStorage.removeItem('eventhub_admin');
    setAdminSession(null);
  };

  const isAdmin = Boolean(adminSession);

  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col">
        <Navbar isAdmin={isAdmin} onLogout={handleLogout} />

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8">
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<BrowseEvents />} />
            <Route path="/events/:id" element={<EventDetails />} />
            <Route path="/lookup" element={<LookupRegistration />} />
            <Route
              path="/admin/login"
              element={isAdmin ? <Navigate to="/admin" /> : <AdminLogin onLogin={handleLogin} />}
            />

            {/* Protected Admin Routes */}
            <Route
              path="/admin"
              element={isAdmin ? <AdminDashboard /> : <Navigate to="/admin/login" />}
            />
            <Route
              path="/admin/events/new"
              element={isAdmin ? <EventForm /> : <Navigate to="/admin/login" />}
            />
            <Route
              path="/admin/events/:id/edit"
              element={isAdmin ? <EventForm /> : <Navigate to="/admin/login" />}
            />
            <Route
              path="/admin/events/:id/participants"
              element={isAdmin ? <ParticipantList /> : <Navigate to="/admin/login" />}
            />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}