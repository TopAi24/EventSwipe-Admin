import React from 'react';
import { useState, useMemo } from 'react';
import { usePayments } from '../hooks/usePayments';
import { PaymentsTable } from '../components/Payments/PaymentsTable';
import { StatsCards } from '../components/Dashboard/StatsCards';
import { Filter, Download, CreditCard } from 'lucide-react';

interface PaymentsPageProps {
  searchQuery: string;
}

export const PaymentsPage: React.FC<PaymentsPageProps> = ({ searchQuery }) => {
  const { payments, loading, error } = usePayments();

  const filteredPayments = useMemo(() => {
    if (!searchQuery) return payments;
    
    return payments.filter(payment =>
      payment.payment_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      payment.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      payment.contact?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      payment.status?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      payment.payment_method?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [payments, searchQuery]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-800">Error loading payments: {error}</p>
      </div>
    );
  }

  const totalRevenue = filteredPayments
    .filter(payment => payment.status === 'completed')
    .reduce((sum, payment) => sum + (payment.amount || 0), 0);

  const successfulPayments = filteredPayments.filter(payment => payment.status === 'completed').length;
  const pendingPayments = filteredPayments.filter(payment => payment.status === 'pending').length;
  const failedPayments = filteredPayments.filter(payment => payment.status === 'failed').length;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount / 100); // Assuming amount is in cents
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Payment Management</h1>
          <p className="text-gray-600">Monitor and track all payment transactions</p>
        </div>
        <div className="flex items-center space-x-3">
          <button className="flex items-center px-4 py-2 text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-200">
            <Filter className="h-4 w-4 mr-2" />
            Filter
          </button>
          <button className="flex items-center px-4 py-2 text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-200">
            <Download className="h-4 w-4 mr-2" />
            Export
          </button>
        </div>
      </div>

      <StatsCards
        totalEvents={filteredPayments.length}
        totalUsers={successfulPayments}
        totalReviews={pendingPayments}
        totalPayments={failedPayments}
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="bg-green-50 rounded-lg p-3">
              <CreditCard className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Revenue</p>
              <p className="text-2xl font-semibold text-gray-900">{formatCurrency(totalRevenue)}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="bg-blue-50 rounded-lg p-3">
              <CreditCard className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Success Rate</p>
              <p className="text-2xl font-semibold text-gray-900">
                {filteredPayments.length > 0 ? Math.round((successfulPayments / filteredPayments.length) * 100) : 0}%
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="bg-purple-50 rounded-lg p-3">
              <CreditCard className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Avg Transaction</p>
              <p className="text-2xl font-semibold text-gray-900">
                {successfulPayments > 0 ? formatCurrency(totalRevenue / successfulPayments) : '$0.00'}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-800">All Payments</h2>
          <div className="text-sm text-gray-600">
            Showing {filteredPayments.length} transactions
            {searchQuery && (
              <span className="ml-2 text-primary-600">
                (filtered from {payments.length} total)
              </span>
            )}
          </div>
        </div>
        <PaymentsTable payments={filteredPayments} />
      </div>
    </div>
  );
};