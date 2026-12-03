import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import MainLayout from './layouts/MainLayout';
import ProtectedRoute from './components/ProtectedRoute';

// Public Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import CentresPage from './pages/CentresPage';
import CenterDetailPage from './pages/CenterDetailPage';

// Farmer Pages
import FarmerDashboard from './pages/farmer/FarmerDashboard';
import BookToken from './pages/farmer/BookToken';
import MyTokens from './pages/farmer/MyTokens';
import MyPayments from './pages/farmer/MyPayments';
import FarmerHistory from './pages/farmer/FarmerHistory';

// Staff Pages
import StaffDashboard from './pages/staff/StaffDashboard';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';

function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <Router>
          <Routes>
            {/* Public Routes */}
            <Route element={<MainLayout />}>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/centres" element={<CentresPage />} />
              <Route path="/centres/:id" element={<CenterDetailPage />} />

              {/* Farmer Protected Routes */}
              <Route element={<ProtectedRoute allowedRoles={['FARMER']} />}>
                <Route path="/farmer/dashboard" element={<FarmerDashboard />} />
                <Route path="/farmer/book-token" element={<BookToken />} />
                <Route path="/farmer/tokens" element={<MyTokens />} />
                <Route path="/farmer/payments" element={<MyPayments />} />
                <Route path="/farmer/history" element={<FarmerHistory />} />
              </Route>

              {/* Staff Protected Routes */}
              <Route element={<ProtectedRoute allowedRoles={['CENTRE_STAFF']} />}>
                <Route path="/staff/dashboard" element={<StaffDashboard />} />
              </Route>

              {/* Admin Protected Routes */}
              <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
              </Route>

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </Router>
      </LanguageProvider>
    </AuthProvider>
  );
}

export default App;
