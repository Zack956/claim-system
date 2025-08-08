import React from 'react';
import { 
  DollarSign, 
  FileText, 
  Clock, 
  CheckCircle, 
  XCircle, 
  TrendingUp,
  Users,
  Calendar
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

// Mock data and functions for demo
const mockUser = {
  id: '1',
  name: 'John Doe',
  role: 'employee',
  email: 'john@example.com'
};

const mockClaims = [
  {
    id: '1',
    title: 'Office Supplies',
    description: 'Purchased stationery and office materials',
    amount: 150,
    status: 'pending',
    userId: '1',
    submittedAt: '2024-01-15T10:00:00Z'
  },
  {
    id: '2',
    title: 'Travel Expenses',
    description: 'Business trip to client meeting',
    amount: 500,
    status: 'approved',
    userId: '1',
    submittedAt: '2024-01-14T09:00:00Z'
  },
  {
    id: '3',
    title: 'Software License',
    description: 'Annual subscription renewal',
    amount: 300,
    status: 'rejected',
    userId: '1',
    submittedAt: '2024-01-13T14:00:00Z'
  },
  {
    id: '4',
    title: 'Training Course',
    description: 'Professional development workshop',
    amount: 750,
    status: 'ceo_approved',
    userId: '1',
    submittedAt: '2024-01-12T11:00:00Z'
  },
  {
    id: '5',
    title: 'Equipment Purchase',
    description: 'New laptop for work',
    amount: 1200,
    status: 'paid',
    userId: '1',
    submittedAt: '2024-01-11T16:00:00Z'
  }
];

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount);
};

const getStatusColor = (status) => {
  const colors = {
    pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    approved: 'bg-green-100 text-green-800 border-green-200',
    rejected: 'bg-red-100 text-red-800 border-red-200',
    ceo_approved: 'bg-green-100 text-green-800 border-green-200',
    paid: 'bg-blue-100 text-blue-800 border-blue-200',
    it_approved: 'bg-blue-100 text-blue-800 border-blue-200'
  };
  return colors[status] || 'bg-gray-100 text-gray-800 border-gray-200';
};

const getStatusLabel = (status) => {
  const labels = {
    pending: 'Pending',
    approved: 'Approved',
    rejected: 'Rejected',
    ceo_approved: 'CEO Approved',
    paid: 'Paid',
    it_approved: 'IT Approved'
  };
  return labels[status] || status;
};

export default function Dashboard() {
  // In your real app, you would get these from your contexts
  const user = mockUser;
  const claims = mockClaims;

  // Filter claims based on user role
  const userClaims = user?.role === 'admin' || user?.role === 'it_manager' || user?.role === 'ceo' || user?.role === 'finance'
    ? claims 
    : claims.filter(claim => claim.userId === user?.id);

  // Calculate statistics
  const totalClaims = userClaims.length;
  const pendingClaims = userClaims.filter(c => c.status === 'pending').length;
  const approvedClaims = userClaims.filter(c => c.status === 'ceo_approved' || c.status === 'paid' || c.status === 'approved').length;
  const rejectedClaims = userClaims.filter(c => c.status === 'rejected').length;
  const totalAmount = userClaims.reduce((sum, claim) => sum + claim.amount, 0);

  // Claims awaiting user's action
  const awaitingAction = userClaims.filter(claim => {
    if (user?.role === 'it_manager' && claim.status === 'pending') return true;
    if (user?.role === 'ceo' && claim.status === 'it_approved') return true;
    if (user?.role === 'finance' && claim.status === 'ceo_approved') return true;
    return false;
  });

  // Chart data
  const monthlyData = [
    { month: 'Jan', amount: 12000 },
    { month: 'Feb', amount: 15000 },
    { month: 'Mar', amount: 8000 },
    { month: 'Apr', amount: 22000 },
    { month: 'May', amount: 18000 },
    { month: 'Jun', amount: 25000 },
  ];

  const statusData = [
    { name: 'Pending', value: pendingClaims, color: '#F59E0B' },
    { name: 'Approved', value: approvedClaims, color: '#10B981' },
    { name: 'Rejected', value: rejectedClaims, color: '#EF4444' },
  ].filter(item => item.value > 0);

  const stats = [
    {
      name: 'Total Claims',
      value: totalClaims,
      icon: FileText,
      color: 'blue',
      change: '+12%',
      changeType: 'increase',
    },
    {
      name: 'Awaiting Action',
      value: awaitingAction.length,
      icon: Clock,
      color: 'yellow',
      change: '-5%',
      changeType: 'decrease',
    },
    {
      name: 'Approved',
      value: approvedClaims,
      icon: CheckCircle,
      color: 'green',
      change: '+18%',
      changeType: 'increase',
    },
    {
      name: 'Total Amount',
      value: formatCurrency(totalAmount),
      icon: DollarSign,
      color: 'indigo',
      change: '+25%',
      changeType: 'increase',
    },
  ];

  const getStatColor = (color) => {
    const colors = {
      blue: 'bg-blue-500',
      yellow: 'bg-yellow-500',
      green: 'bg-green-500',
      indigo: 'bg-indigo-500',
    };
    return colors[color];
  };

  return (
    <div className="p-6 space-y-6">
      {/* Stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.name} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-2">{stat.value}</p>
                </div>
                <div className={`rounded-lg p-3 ${getStatColor(stat.color)}`}>
                  <Icon className="h-6 w-6 text-white" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                <span className={`font-medium ${stat.changeType === 'increase' ? 'text-green-600' : 'text-red-600'}`}>
                  {stat.change}
                </span>
                <span className="text-gray-500 ml-1">from last month</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Claims Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Monthly Claim Amounts</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" stroke="#6b7280" fontSize={12} />
                <YAxis stroke="#6b7280" fontSize={12} />
                <Tooltip 
                  formatter={(value) => [formatCurrency(value), 'Amount']}
                  labelStyle={{ color: '#374151' }}
                  contentStyle={{ 
                    backgroundColor: '#fff',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                  }}
                />
                <Bar dataKey="amount" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Status Distribution */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Claim Status Distribution</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={120}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Claims */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Recent Claims</h3>
          {awaitingAction.length > 0 && (
            <span className="bg-red-100 text-red-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
              {awaitingAction.length} awaiting action
            </span>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Claim
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {userClaims.slice(0, 5).map((claim) => (
                <tr key={claim.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{claim.title}</div>
                      <div className="text-sm text-gray-500 truncate max-w-xs">{claim.description}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {formatCurrency(claim.amount)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full border ${getStatusColor(claim.status)}`}>
                      {getStatusLabel(claim.status)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(claim.submittedAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {userClaims.length === 0 && (
            <div className="text-center py-12">
              <FileText className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No claims yet</h3>
              <p className="mt-1 text-sm text-gray-500">Get started by creating your first claim.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}