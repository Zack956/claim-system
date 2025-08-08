import React, { useState } from 'react';
import { Claim } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { useClaims } from '../contexts/ClaimContext';
import { 
  X, 
  Calendar, 
  DollarSign, 
  User, 
  FileText, 
  CheckCircle, 
  XCircle, 
  Clock,
  CreditCard,
  MessageSquare
} from 'lucide-react';
import { formatCurrency, formatDate, getStatusColor, getStatusLabel, getPriorityColor, canUserApprove, canUserPay } from '../utils/helpers';

interface ClaimDetailProps {
  claim: Claim;
  onClose: () => void;
}

export default function ClaimDetail({ claim, onClose }: ClaimDetailProps) {
  const { user } = useAuth();
  const { approveClaim, rejectClaim, markAsPaid } = useClaims();
  const [comments, setComments] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [showApprovalForm, setShowApprovalForm] = useState(false);
  const [showRejectionForm, setShowRejectionForm] = useState(false);
  const [showPaymentForm, setShowPaymentForm] = useState(false);

  const canApprove = user ? canUserApprove(user.role, claim.status) : false;
  const canPay = user ? canUserPay(user.role, claim.status) : false;

  const handleApprove = () => {
    if (user && (user.role === 'it_manager' || user.role === 'ceo')) {
      approveClaim(claim.id, user.role, comments);
      setShowApprovalForm(false);
      setComments('');
    }
  };

  const handleReject = () => {
    rejectClaim(claim.id, rejectionReason);
    setShowRejectionForm(false);
    setRejectionReason('');
  };

  const handleMarkAsPaid = () => {
    markAsPaid(claim.id);
    setShowPaymentForm(false);
    onClose();
  };

  const getWorkflowSteps = () => {
    return [
      {
        name: 'Submitted',
        status: 'completed',
        date: claim.submittedAt,
        icon: FileText,
      },
      {
        name: 'IT Manager Review',
        status: claim.status === 'pending' ? 'current' : 
                claim.status === 'rejected' ? 'rejected' : 'completed',
        date: claim.itManagerApproval?.approvedAt,
        icon: User,
        comments: claim.itManagerApproval?.comments,
      },
      {
        name: 'CEO Review',
        status: claim.status === 'it_approved' ? 'current' : 
                claim.status === 'pending' || claim.status === 'rejected' ? 'pending' : 'completed',
        date: claim.ceoApproval?.approvedAt,
        icon: User,
        comments: claim.ceoApproval?.comments,
      },
      {
        name: 'Payment',
        status: claim.status === 'ceo_approved' ? 'current' : 
                claim.status === 'paid' ? 'completed' : 'pending',
        date: claim.paidAt,
        icon: CreditCard,
      },
    ];
  };

  const workflowSteps = getWorkflowSteps();

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" onClick={onClose} />

        <div className="inline-block w-full max-w-4xl p-6 my-8 overflow-hidden text-left align-middle transition-all transform bg-white shadow-xl rounded-2xl">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-2xl font-bold text-gray-900">{claim.title}</h3>
              <div className="flex items-center space-x-4 mt-2">
                <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full border ${getStatusColor(claim.status)}`}>
                  {getStatusLabel(claim.status)}
                </span>
                <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getPriorityColor(claim.priority)}`}>
                  {claim.priority.toUpperCase()}
                </span>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Claim details */}
              <div className="bg-gray-50 rounded-xl p-6">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Claim Details</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center">
                    <DollarSign className="h-5 w-5 text-gray-400 mr-2" />
                    <div>
                      <p className="text-sm text-gray-500">Amount</p>
                      <p className="font-semibold text-lg">{formatCurrency(claim.amount)}</p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <Calendar className="h-5 w-5 text-gray-400 mr-2" />
                    <div>
                      <p className="text-sm text-gray-500">Submitted</p>
                      <p className="font-medium">{formatDate(claim.submittedAt)}</p>
                    </div>
                  </div>
                </div>
                <div className="mt-4">
                  <p className="text-sm text-gray-500 mb-2">Description</p>
                  <p className="text-gray-900">{claim.description}</p>
                </div>
              </div>

              {/* Workflow status */}
              <div className="bg-white border border-gray-200 rounded-xl p-6">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Approval Workflow</h4>
                <div className="space-y-4">
                  {workflowSteps.map((step, index) => {
                    const Icon = step.icon;
                    return (
                      <div key={step.name} className="flex items-start">
                        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center mr-4 ${
                          step.status === 'completed' ? 'bg-green-100 text-green-600' :
                          step.status === 'current' ? 'bg-blue-100 text-blue-600' :
                          step.status === 'rejected' ? 'bg-red-100 text-red-600' :
                          'bg-gray-100 text-gray-400'
                        }`}>
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <p className={`text-sm font-medium ${
                              step.status === 'current' ? 'text-blue-600' : 'text-gray-900'
                            }`}>
                              {step.name}
                            </p>
                            {step.date && (
                              <span className="text-xs text-gray-500">
                                {formatDate(step.date)}
                              </span>
                            )}
                          </div>
                          {step.comments && (
                            <p className="text-sm text-gray-600 mt-1">{step.comments}</p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Rejection reason */}
              {claim.status === 'rejected' && claim.rejectionReason && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-6">
                  <div className="flex items-center mb-2">
                    <XCircle className="h-5 w-5 text-red-400 mr-2" />
                    <h4 className="text-lg font-semibold text-red-900">Rejection Reason</h4>
                  </div>
                  <p className="text-red-700">{claim.rejectionReason}</p>
                </div>
              )}
            </div>

            {/* Actions sidebar */}
            <div className="space-y-4">
              {/* Approval actions */}
              {canApprove && (
                <div className="bg-white border border-gray-200 rounded-xl p-4">
                  <h4 className="font-semibold text-gray-900 mb-3">Actions Required</h4>
                  <div className="space-y-2">
                    <button
                      onClick={() => setShowApprovalForm(true)}
                      className="w-full flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-green-600 hover:bg-green-700 rounded-lg transition-colors"
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Approve
                    </button>
                    <button
                      onClick={() => setShowRejectionForm(true)}
                      className="w-full flex items-center justify-center px-4 py-2 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
                    >
                      <XCircle className="h-4 w-4 mr-2" />
                      Reject
                    </button>
                  </div>
                </div>
              )}

              {/* Payment action */}
              {canPay && (
                <div className="bg-white border border-gray-200 rounded-xl p-4">
                  <h4 className="font-semibold text-gray-900 mb-3">Payment Action</h4>
                  <button
                    onClick={() => setShowPaymentForm(true)}
                    className="w-full flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                  >
                    <CreditCard className="h-4 w-4 mr-2" />
                    Process Payment
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Approval form modal */}
          {showApprovalForm && (
            <div className="fixed inset-0 z-60 flex items-center justify-center bg-black bg-opacity-50">
              <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
                <h3 className="text-lg font-semibold mb-4">Approve Claim</h3>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Comments (Optional)
                  </label>
                  <textarea
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    rows={3}
                    placeholder="Add any comments for this approval..."
                  />
                </div>
                <div className="flex justify-end space-x-3">
                  <button
                    onClick={() => setShowApprovalForm(false)}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleApprove}
                    className="px-4 py-2 text-sm font-medium text-white bg-green-600 hover:bg-green-700 rounded-lg"
                  >
                    Approve
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Rejection form modal */}
          {showRejectionForm && (
            <div className="fixed inset-0 z-60 flex items-center justify-center bg-black bg-opacity-50">
              <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
                <h3 className="text-lg font-semibold mb-4">Reject Claim</h3>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Reason for Rejection *
                  </label>
                  <textarea
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    rows={3}
                    placeholder="Please provide a reason for rejecting this claim..."
                    required
                  />
                </div>
                <div className="flex justify-end space-x-3">
                  <button
                    onClick={() => setShowRejectionForm(false)}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleReject}
                    disabled={!rejectionReason.trim()}
                    className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Reject
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Payment form modal */}
          {showPaymentForm && (
            <div className="fixed inset-0 z-60 flex items-center justify-center bg-black bg-opacity-50">
              <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
                <h3 className="text-lg font-semibold mb-4">Process Payment</h3>
                <div className="mb-6">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                    <div className="flex items-center">
                      <CreditCard className="h-5 w-5 text-blue-500 mr-2" />
                      <span className="font-medium">Payment Amount: {formatCurrency(claim.amount)}</span>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600">
                    This will mark the claim as paid and process the payment through the configured payment gateway.
                  </p>
                </div>
                <div className="flex justify-end space-x-3">
                  <button
                    onClick={() => setShowPaymentForm(false)}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleMarkAsPaid}
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
                  >
                    Process Payment
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}