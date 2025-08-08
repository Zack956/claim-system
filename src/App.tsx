import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ClaimProvider } from './contexts/ClaimContext';
import Layout from './components/Layout';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import Claims from './components/Claims';
import Users from './components/Users';
import Settings from './components/Settings';
import ClaimHistory from './components/ClaimHistory';
import { useState } from 'react';

export default function App() {
  return (
    <AuthProvider>
      <ClaimProvider>
        <MainContent />
      </ClaimProvider>
    </AuthProvider>
  );
}

function MainContent() {
  const { user, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState('dashboard');

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'claims':
        return <Claims />;
      case 'history':
        return <ClaimHistory />;
      case 'users':
        return user.role === 'admin' ? <Users /> : <Dashboard />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout currentPage={currentPage} onPageChange={setCurrentPage}>
      {renderCurrentPage()}
    </Layout>
  );
}