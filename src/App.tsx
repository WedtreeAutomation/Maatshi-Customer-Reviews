import React, { createContext, useContext, useState, ReactNode } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import './App.css';

// ✅ Layout Components
import { MainLayout } from './components/Layout/MainLayout';

// ✅ Dashboard Components
import SuperAdminDashboard from './components/Dashboard/SuperAdminDashboard';
import QuestionnaireManager from './components/Dashboard/QuestionnaireManager';
import ReviewsPage from './components/Dashboard/ReviewsPage';
import LoginPage from './components/Pages/LoginPage';
import { CustomerFeedbackSurvey } from './components/CustomerFeedback/SurveyWrapper';
import StoreManagement from './components/Dashboard/StoreManagement';

// ✅ User Context
interface AdminUser {
  email: string;
  role: "Super Admin" | "Admin";
  name: string;
  user_id: string;
  store: string;
  userphone?: string;
  profilePic?: string;
}

interface AppContextType {
  user: AdminUser | null;
  setUser: (user: AdminUser | null) => void;
  logout: () => void;
  updateUser: (updatedUser: AdminUser) => void;
}

const AppContext = createContext<AppContextType | null>(null);

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppContext must be used within AppProvider');
  return context;
};

const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AdminUser | null>(() => {
    const savedUser = localStorage.getItem('adminUser');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const logout = () => {
    setUser(null);
    localStorage.removeItem('adminUser');
    document.cookie = 'user_id=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    window.location.href = '/';
  };

  const updateUser = (updatedUser: AdminUser) => {
    setUser(updatedUser);
    localStorage.setItem('adminUser', JSON.stringify(updatedUser));
  };

  React.useEffect(() => {
    if (user) {
      localStorage.setItem('adminUser', JSON.stringify(user));
    } else {
      localStorage.removeItem('adminUser');
    }
  }, [user]);

  return (
    <AppContext.Provider value={{ user, setUser, logout, updateUser }}>
      {children}
    </AppContext.Provider>
  );
};

// ✅ Page Components
const DashboardPage = () => {
  const { user } = useAppContext();
  if (!user) return null;
  return user.role === 'Super Admin' ? <SuperAdminDashboard /> : <div>Store Admin Dashboard</div>;
};

const QuestionnairePage = () => <QuestionnaireManager />;
const StoresPage = () => <StoreManagement />;

const CustomerFeedbackPage = () => {
  const navigate = useNavigate();

  const handleBack = () => navigate('/reviews');

  return (
    <div
      className="fixed inset-0 w-full overflow-y-auto background-container"
      style={{
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
        backgroundRepeat: 'no-repeat'
      }}
    >
      <style>{`
        .background-container {
          background-image: url('/maatshi_25.jpeg') !important;
        }
      `}</style>

      {/* Back button */}
      <div style={{ position: 'absolute', top: '1.5rem', left: '1.5rem', zIndex: 20 }}>
        <button
          onClick={handleBack}
          style={{
            padding: '0.5rem 1rem',
            backgroundColor: 'rgba(255, 255, 255, 0.2)',
            borderRadius: '0.5rem',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontWeight: '500',
            border: 'none',
            cursor: 'pointer',
            color: 'black',
            backdropFilter: 'blur(4px)'
          }}
          onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.1)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.2)'; }}
        >
          <svg fill="none" stroke="white" viewBox="0 0 24 24" width="20" height="20">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </button>
      </div>

      {/* Main content */}
      <div
        className="relative z-0 w-full"
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '2rem 1.5rem'
        }}
      >
        <div className="w-full max-w-2xl mx-auto">
          {/* Logo */}
          <div className="text-center mb-6">
            <a href="https://www.maatshi.com/" target="_blank" rel="noopener noreferrer" className="inline-block">
              <img
                src="/maatshi_logo.png"
                alt="Maatshi"
                className="h-16 w-auto object-contain mx-auto mb-4"
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
              />
            </a>
          </div>

          {/* Pass onBack so child components (OrderLookup, CustomerDetails, CustomerForm)
              can also navigate back to /reviews via the prop instead of their own useNavigate */}
          <CustomerFeedbackSurvey onBack={handleBack} />

          {/* Scrolling logos banner */}
          <div className="w-full mt-8 overflow-hidden bg-black/30 backdrop-blur-sm py-3 border-y border-white/20">
            <div className="overflow-hidden w-full">
              <div className="animate-scroll whitespace-nowrap">
                {[1, 2, 3].map((i) => (
                  <img
                    key={i}
                    src="/alllogos.png"
                    alt="Brand Logos"
                    style={{
                      width: '800px',
                      height: 'auto',
                      filter: 'brightness(0) invert(1)',
                      objectFit: 'contain',
                      display: 'inline-block'
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes scroll {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-33.333%); }
        }
        .animate-scroll {
          animation: scroll 20s linear infinite;
          display: inline-block;
        }
        .animate-scroll:hover {
          animation-play-state: paused;
        }
      `}</style>
    </div>
  );
};

// ✅ Protected Route Wrapper
const ProtectedRoute: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user } = useAppContext();
  if (!user) return <Navigate to="/" replace />;
  return <>{children}</>;
};

// ✅ Main App Component
const App = () => {
  return (
    <Router>
      <AppProvider>
        <AppRoutes />
      </AppProvider>
    </Router>
  );
};

// ✅ AppRoutes
const AppRoutes = () => {
  const { user, logout, updateUser, setUser } = useAppContext();

  const ReviewsPageWrapper = () => {
    if (!user) return null;
    return (
      <ReviewsPage
        userRole={user.role}
        userStore={user.store}
        currentAdminName={user.name}
        currentAdminPhone={user.userphone}
      />
    );
  };

  const handleUserUpdate = (updatedUserData: any) => {
    if (user) {
      const updatedUser: AdminUser = {
        ...user,
        name: updatedUserData.name,
        email: updatedUserData.email,
        userphone: updatedUserData.phone,
      };
      updateUser(updatedUser);
    }
  };

  return (
    <Routes>
      {/* Public Routes */}
      <Route
        path="/"
        element={
          user ? (
            user.role === 'Super Admin'
              ? <Navigate to="/dashboard" replace />
              : <Navigate to="/reviews" replace />
          ) : (
            <LoginPage onLogin={(userData) => setUser(userData)} />
          )
        }
      />

      {/* Protected Admin Routes */}
      <Route
        element={
          <ProtectedRoute>
            <MainLayout user={user!} onLogout={logout} onUserUpdate={handleUserUpdate} />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/reviews" element={<ReviewsPageWrapper />} />
        <Route path="/customerfeedback/*" element={<CustomerFeedbackPage />} />
        <Route path="/stores" element={<StoresPage />} />
        <Route path="/questionnaire" element={<QuestionnairePage />} />
      </Route>

      {/* Catch all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;