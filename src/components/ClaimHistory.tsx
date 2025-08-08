import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useClaims } from '../contexts/ClaimContext';
import { 
  Search, 
  Filter, 
  Download, 
  Calendar,
  Eye,
  FileText
} from 'lucide-react';
import { formatCurrency, formatDate, getStatusColor, getStatusLabel, getPriorityColor } from '../utils/helpers';
import ClaimDetail from './ClaimDetail';
import { Claim } from '../types';

export default function ClaimHistory() {
  const { user } = useAuth();
  const { claims } = useClaims();
  const [selectedClaim, setSelectedClaim] = useState<Claim | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [userFilter, setUserFilter] = useState('all');

  // Get all users for admin/manager filters
  const allUsers = JSON.parse(localStorage.getItem('users') || '[]');
  
  // Filter claims based on user role
  const userClaims = user?.role === 'admin' || user?.role === 'it_manager' || user?.role === 'ceo' || user?.role === 'finance'
    ? claims 
    : claims.filter(claim => claim.userId === user?.id);

  // Apply filters
  const filteredClaims = userClaims.filter(claim => {
    const matchesSearch = claim.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         claim.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || claim.status === statusFilter;
    const matchesUser = userFilter === 'all' || claim.userId === userFilter;
    
    let matchesDate = true;
    if (dateFilter !== 'all') {
      const claimDate = new Date(claim.submittedAt);
      const now = new Date();
      
      switch (dateFilter) {
        case 'today':
          matchesDate = claimDate.toDateString() === now.toDateString();
          break;
        case 'week':
          const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          matchesDate = claimDate >= weekAgo;
          break;
        case 'month':
          const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          matchesDate = claimDate >= monthAgo;
          break;
      }
    }
    
    return matchesSearch && matchesStatus && matchesUser && matchesDate;
  });

  const handleExportData = () => {
    const exportData = filteredClaims.map(claim => {
      const claimUser = allUsers.find((u: any) => u.id === claim.userId);
      return {
        id: claim.id,
        title: claim.title,
        description: claim.description,
        amount: claim.amount,
        category: claim.category,
        status: claim.status,
        priority: claim.priority,
        submittedAt: claim.submittedAt,
        submittedBy: claimUser?.name || 'Unknown',
        submittedByEmail: claimUser?.email || 'Unknown',
        department: claimUser?.department || 'Unknown',
        itManagerApproval: claim.itManagerApproval,
        ceoApproval: claim.ceoApproval,
        rejectionReason: claim.rejectionReason,
        paidAt: claim.paidAt,
      };
    });

    // Export as CSV
    const headers = [
      'ID', 'Title', 'Description', 'Amount', 'Category', 'Status', 'Priority',
      'Submitted At', 'Submitted By', 'Email', 'Department', 'IT Approved At',
      'CEO Approved At', 'Rejection Reason', 'Paid At'
    ];

    const csvContent = [
      headers.join(','),
      ...exportData.map(claim => [
        claim.id,
        `"${claim.title}"`,
        `"${claim.description}"`,
        claim.amount,
        claim.category,
        claim.status,
        claim.priority,
        claim.submittedAt,
        `"${claim.submittedBy}"`,
        claim.submittedByEmail,
        `"${claim.department}"`,
        claim.itManagerApproval?.approvedAt || '',
        claim.ceoApproval?.approvedAt || '',
        `"${claim.rejectionReason || ''}"`,
        claim.paidAt || ''
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `claims-export-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const statuses = [
    { value: 'all', label: 'All Status' },
    { value: 'pending', label: 'Pending' },
    { value: 'it_approved', label: 'IT Approved' },
    { value: 'ceo_approved', label: 'CEO Approved' },
    { value: 'rejected', label: 'Rejected' },
    { value: 'paid', label: 'Paid' },
  ];

  const dateFilters = [
    { value: 'all', label: 'All Time' },
    { value: 'today', label: 'Today' },
    { value: 'week', label: 'Last 7 Days' },
    { value: 'month', label: 'Last 30 Days' },
  ];

  const canViewAllUsers = user?.role === 'admin' || user?.role === 'it_manager' || user?.role === 'ceo' || user?.role === 'finance';

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Claim History</h1>
          <p className="text-gray-600 mt-1">
            Track and export claim records
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <button
            onClick={handleExportData}
            className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-green-600 hover:bg-green-700 rounded-lg shadow-sm transition-colors"
          >
            <Download className="h-4 w-4 mr-2" />
            Export Data
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Search claims..."
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {statuses.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Date Range</label>
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {dateFilters.map((filter) => (
                <option key={filter.value} value={filter.value}>
                  {filter.label}
                </option>
              ))}
            </select>
          </div>

          {canViewAllUsers && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">User</label>
              <select
                value={userFilter}
                onChange={(e) => setUserFilter(e.target.value)}
                className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All Users</option>
                {allUsers.map((user: any) => (
                  <option key={user.id} value={user.id}>
                    {user.name} ({user.department})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Claims table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            Claims History ({filteredClaims.length} records)
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Claim Details
                </th>
                {canViewAllUsers && (
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Submitted By
                  </th>
                )}
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredClaims.map((claim) => {
                const claimUser = allUsers.find((u: any) => u.id === claim.userId);
                return (
                  <tr key={claim.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="max-w-xs">
                        <div className="text-sm font-medium text-gray-900 truncate">
                          {claim.title}
                        </div>
                        <div className="text-sm text-gray-500 truncate">
                          {claim.description}
                        </div>
                        <div className="flex items-center mt-1">
                          <span className="text-xs text-gray-400 capitalize mr-2">
                            {claim.category.replace('_', ' ')}
                          </span>
                          <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getPriorityColor(claim.priority)}`}>
                            {claim.priority.toUpperCase()}
                          </span>
                        </div>
                      </div>
                    </td>
                    {canViewAllUsers && (
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {claimUser?.name || 'Unknown'}
                        </div>
                        <div className="text-sm text-gray-500">
                          {claimUser?.department || 'Unknown'}
                        </div>
                      </td>
                    )}
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {formatCurrency(claim.amount)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full border ${getStatusColor(claim.status)}`}>
                        {getStatusLabel(claim.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(claim.submittedAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <button
                        onClick={() => setSelectedClaim(claim)}
                        className="text-blue-600 hover:text-blue-900 transition-colors"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filteredClaims.length === 0 && (
            <div className="text-center py-12">
              <div className="text-gray-400 mb-4">
                <FileText className="mx-auto h-12 w-12" />
              </div>
              <h3 className="text-sm font-medium text-gray-900">No claims found</h3>
              <p className="text-sm text-gray-500">
                Try adjusting your search or filter criteria
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Claim Detail Modal */}
      {selectedClaim && (
        <ClaimDetail
          claim={selectedClaim}
          onClose={() => setSelectedClaim(null)}
        />
      )}
    </div>
  );
}