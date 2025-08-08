import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  FileText, 
  Users, 
  Settings, 
  LogOut, 
  Menu,
  X,
  Building2,
  Bell,
  Search,
  History
} from 'lucide-react';

// Mock user for demo
const mockUser = {
  id: '1',
  name: 'System Admin',
  role: 'admin',
  email: 'admin@example.com'
};

const cn = (...classes: string[]) => {
  return classes.filter(Boolean).join(' ');
};

export default function Layout({ children, currentPage = 'dashboard', onPageChange = () => {} }) {
  const user = mockUser; // In your real app, get this from useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigation = [
    { name: 'Dashboard', id: 'dashboard', icon: LayoutDashboard },
    { name: 'Claims', id: 'claims', icon: FileText },
    { name: 'History', id: 'history', icon: History },
    ...(user?.role === 'admin' ? [{ name: 'Users', id: 'users', icon: Users }] : []),
    { name: 'Settings', id: 'settings', icon: Settings },
  ];

  const handleLogout = () => {
    console.log('Logout clicked');
  };

  return (
    <div className="h-screen bg-gray-50 flex overflow-hidden">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-gray-600 bg-opacity-75 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-xl transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 lg:flex lg:flex-col",
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200 flex-shrink-0">
          <div className="flex items-center">
            <Building2 className="h-8 w-8 text-blue-600" />
            <span className="ml-2 text-xl font-bold text-gray-900">ClaimFlow</span>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="flex-1 flex flex-col overflow-y-auto">
          <div className="flex-1">
            <nav className="px-3 py-4">
              <div className="space-y-1">
                {navigation.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        onPageChange(item.id);
                        setSidebarOpen(false);
                      }}
                      className={cn(
                        "w-full group flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors",
                        currentPage === item.id
                          ? "bg-blue-50 text-blue-700 border border-blue-200"
                          : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                      )}
                    >
                      <Icon className={cn(
                        "mr-3 h-5 w-5",
                        currentPage === item.id ? "text-blue-500" : "text-gray-400 group-hover:text-gray-500"
                      )} />
                      {item.name}
                    </button>
                  );
                })}
              </div>
            </nav>
          </div>

          {/* User profile section */}
          <div className="p-4 border-t border-gray-200 flex-shrink-0">
            <div className="flex items-center mb-3">
              <div className="flex-shrink-0">
                <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                  <span className="text-blue-600 font-medium text-sm">
                    {user?.name.split(' ').map(n => n[0]).join('')}
                  </span>
                </div>
              </div>
              <div className="ml-3 flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {user?.name}
                </p>
                <p className="text-xs text-gray-500 truncate">
                  {user?.role.replace('_', ' ').toUpperCase()}
                </p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center px-3 py-2 text-sm font-medium text-gray-600 rounded-lg hover:text-gray-900 hover:bg-gray-50 transition-colors"
            >
              <LogOut className="mr-3 h-4 w-4" />
              Sign out
            </button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top navigation */}
        <div className="bg-white shadow-sm border-b border-gray-200 flex-shrink-0">
          <div className="px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center">
                <button
                  onClick={() => setSidebarOpen(true)}
                  className="lg:hidden text-gray-400 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500"
                >
                  <Menu className="h-6 w-6" />
                </button>
                <div className="hidden sm:flex items-center ml-4 lg:ml-0">
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Search className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                      placeholder="Search claims..."
                      type="search"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <button className="text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-lg p-1">
                  <Bell className="h-6 w-6" />
                </button>
                <div className="text-sm text-gray-700">
                  <span className="font-medium">{user?.name}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Page content - Scrollable area */}
        <main className="flex-1 overflow-y-auto">
          {children || (
            <div className="p-6">
              <h1 className="text-2xl font-bold text-gray-900 mb-4">
                Welcome back, {user?.name.split(' ')[0]}
              </h1>
              <p className="text-gray-600">
                Here's what's happening with your claims today.
              </p>
              {/* Demo content cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-6">
                {[1,2,3,4].map(i => (
                  <div key={i} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">Stat {i}</p>
                        <p className="text-2xl font-bold text-gray-900 mt-2">{i * 5}</p>
                      </div>
                      <div className="rounded-lg p-3 bg-blue-500">
                        <FileText className="h-6 w-6 text-white" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}