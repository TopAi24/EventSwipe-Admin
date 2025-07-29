import React, { useState } from 'react';
import { useAuth } from './hooks/useAuth';
import { LoginForm } from './components/Auth/LoginForm';
import { Sidebar } from './components/Layout/Sidebar';
import { Header } from './components/Layout/Header';
import { EventsPage } from './pages/EventsPage';
import { UsersPage } from './pages/UsersPage';
import { ReviewsPage } from './pages/ReviewsPage';
import { CommentsPage } from './pages/CommentsPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { PaymentsPage } from './pages/PaymentsPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { UserEventsPage } from './pages/UserEventsPage';

function App() {
  const [activeTab, setActiveTab] = useState('events');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!user) {
    return <LoginForm />;
  }

  const getPageTitle = () => {
    if (selectedUserId) {
      return 'User Events';
    }
    switch (activeTab) {
      case 'events':
        return 'Events Management';
      case 'users':
        return 'Users Management';
      case 'reviews':
        return 'Reviews Management';
      case 'comments':
        return 'Comments Management';
      case 'categories':
        return 'Categories Management';
      case 'payments':
        return 'Payment Management';
      case 'analytics':
        return 'Analytics Dashboard';
      case 'settings':
        return 'Settings';
      default:
        return 'Admin Dashboard';
    }
  };

  const handleViewUserEvents = (userId: string) => {
    setSelectedUserId(userId);
  };

  const handleBackToUsers = () => {
    setSelectedUserId(null);
  };

  const renderContent = () => {
    if (selectedUserId) {
      return (
        <UserEventsPage 
          userId={selectedUserId} 
          onBack={handleBackToUsers}
          searchQuery={searchQuery}
        />
      );
    }

    switch (activeTab) {
      case 'events':
        return <EventsPage searchQuery={searchQuery} />;
      case 'users':
        return <UsersPage searchQuery={searchQuery} onViewUserEvents={handleViewUserEvents} />;
      case 'reviews':
        return <ReviewsPage searchQuery={searchQuery} />;
      case 'comments':
        return <CommentsPage searchQuery={searchQuery} />;
      case 'categories':
        return <CategoriesPage searchQuery={searchQuery} />;
      case 'payments':
        return <PaymentsPage searchQuery={searchQuery} />;
      case 'analytics':
        return <AnalyticsPage />;
      case 'settings':
        return (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">Settings</h2>
            <p className="text-gray-600">Settings page coming soon...</p>
          </div>
        );
      default:
        return <EventsPage />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar 
        activeTab={activeTab} 
        onTabChange={setActiveTab} 
        selectedUserId={selectedUserId}
      />
      
      <div className="flex-1 flex flex-col ml-64">
        <Header 
          title={getPageTitle()} 
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />
        
        <main className="flex-1 overflow-y-auto p-6">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}

export default App;