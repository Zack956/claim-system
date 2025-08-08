import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  User, 
  Bell, 
  Shield, 
  CreditCard, 
  Database,
  Settings as SettingsIcon,
  Globe,
  Palette
} from 'lucide-react';

export default function Settings() {
  const { user } = useAuth();

  const settingSections = [
    {
      title: 'Profile Settings',
      icon: User,
      items: [
        { name: 'Personal Information', description: 'Update your name, email, and profile picture' },
        { name: 'Password & Security', description: 'Change your password and security preferences' },
      ]
    },
    {
      title: 'Notifications',
      icon: Bell,
      items: [
        { name: 'Email Notifications', description: 'Control which emails you receive' },
        { name: 'Push Notifications', description: 'Manage browser push notifications' },
      ]
    },
    {
      title: 'System Settings',
      icon: SettingsIcon,
      items: [
        { name: 'Language & Region', description: 'Set your preferred language and timezone' },
        { name: 'Theme & Appearance', description: 'Customize the look and feel of the application' },
      ]
    },
  ];

  // Admin-only sections
  if (user?.role === 'admin') {
    settingSections.push(
      {
        title: 'Administration',
        icon: Shield,
        items: [
          { name: 'User Management', description: 'Manage user accounts and permissions' },
          { name: 'System Configuration', description: 'Configure system-wide settings' },
          { name: 'Audit Logs', description: 'View system activity and audit trails' },
        ]
      },
      {
        title: 'Payment Gateway',
        icon: CreditCard,
        items: [
          { name: 'Payment Configuration', description: 'Configure payment gateway settings' },
          { name: 'Transaction History', description: 'View payment transaction logs' },
        ]
      },
      {
        title: 'Database',
        icon: Database,
        items: [
          { name: 'Backup & Restore', description: 'Manage database backups and restoration' },
          { name: 'Data Import/Export', description: 'Import or export application data' },
        ]
      }
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-600 mt-1">
          Manage your account and application preferences
        </p>
      </div>

      <div className="space-y-6">
        {settingSections.map((section) => {
          const Icon = section.icon;
          return (
            <div key={section.title} className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="px-6 py-4 border-b border-gray-200">
                <div className="flex items-center">
                  <Icon className="h-5 w-5 text-gray-400 mr-3" />
                  <h3 className="text-lg font-semibold text-gray-900">{section.title}</h3>
                </div>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  {section.items.map((item) => (
                    <button
                      key={item.name}
                      className="w-full text-left p-4 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-colors group"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium text-gray-900 group-hover:text-blue-900">
                            {item.name}
                          </h4>
                          <p className="text-sm text-gray-500 mt-1">
                            {item.description}
                          </p>
                        </div>
                        <div className="text-gray-400 group-hover:text-blue-500">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Current User Info */}
      <div className="mt-8 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Current Session</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm font-medium text-gray-700">Signed in as</p>
            <p className="text-lg font-semibold text-gray-900">{user?.name}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700">Role</p>
            <p className="text-lg font-semibold text-blue-600">
              {user?.role.replace('_', ' ').toUpperCase()}
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700">Email</p>
            <p className="text-gray-900">{user?.email}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700">Department</p>
            <p className="text-gray-900">{user?.department}</p>
          </div>
        </div>
      </div>
    </div>
  );
}