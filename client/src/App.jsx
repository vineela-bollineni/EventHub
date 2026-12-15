import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import BrowseEvents from './pages/BrowseEvents';
import EventDetails from './pages/EventDetails';
import LookupRegistration from './pages/LookupRegistration';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import EventForm from './pages/EventForm';
import ParticipantList from './pages/ParticipantList';

function ProtectedRoute({ children }) {
  const { isAdmin } = useAuth();
  return isAdmin ? children : <Navigate to="/admin/login" replace />;
}

export default function App() {
  const { isAdmin, logout } = useAuth();

  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col">
        <Navbar isAdmin={isAdmin} onLogout={logout} />

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8">
          <Routes>
            {/* Public */}
            <Route path="/" element={<BrowseEvents />} />
            <Route path="/events/:id" element={<EventDetails />} />
            <Route path="/lookup" element={<LookupRegistration />} />
            <Route
              path="/admin/login"
              element={isAdmin ? <Navigate to="/admin" replace /> : <AdminLogin />}
            />

            {/* Protected */}
            <Route path="/admin" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
            <Route path="/admin/events/new" element={<ProtectedRoute><EventForm /></ProtectedRoute>} />
            <Route path="/admin/events/:id/edit" element={<ProtectedRoute><EventForm /></ProtectedRoute>} />
            <Route path="/admin/events/:id/participants" element={<ProtectedRoute><ParticipantList /></ProtectedRoute>} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
