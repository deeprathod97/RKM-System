import React, { useState } from 'react';
import { CreditCard as Edit, Trash2, Eye, Download, IndianRupee, Clock, CheckCircle, AlertCircle, CreditCard } from 'lucide-react';
import type { MaterialSale, Customer } from '../types';

interface Props {
  sales: MaterialSale[];
  customers: Customer[];
  onEditSale: (sale: MaterialSale) => void;
  onDeleteSale: (saleId: string) => void;
  onAddPayment: (sale: MaterialSale) => void;
}

export default function SalesDashboard({ sales, customers, onEditSale, onDeleteSale, onAddPayment }: Props) {
  const [sortBy, setSortBy] = useState<'date' | 'amount' | 'customer'>('date');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'partial' | 'paid'>('all');

  const filteredSales = sales
    .filter(sale => filterStatus === 'all' || sale.paymentStatus === filterStatus)
    .sort((a, b) => {
      switch (sortBy) {
        case 'date':
          return new Date(b.date).getTime() - new Date(a.date).getTime();
        case 'amount':
          return b.totalAmount - a.totalAmount;
        case 'customer':
          return a.customerName.localeCompare(b.customerName, 'gu');
        default:
          return 0;
      }
    });

  const totalAmount = sales.reduce((sum, sale) => sum + sale.totalAmount, 0);
  const paidAmount = sales.reduce((sum, sale) => sum + sale.paidAmount, 0);
  const pendingAmount = totalAmount - paidAmount;

  const getPaymentStatusBadge = (status: string) => {
    const badges = {
      pending: { color: 'bg-red-100 text-red-800', icon: Clock, text: 'બકાયા' },
      partial: { color: 'bg-yellow-100 text-yellow-800', icon: AlertCircle, text: 'અર્ધ પેમેન્ટ' },
      paid: { color: 'bg-green-100 text-green-800', icon: CheckCircle, text: 'પેઇડ' }
    };
    
    const badge = badges[status as keyof typeof badges];
    const Icon = badge.icon;
    
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${badge.color}`}>
        <Icon className="w-3 h-3" />
        {badge.text}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">કુલ સેલ્સ</p>
              <p className="text-2xl font-bold text-gray-900">₹{totalAmount.toFixed(2)}</p>
            </div>
            <div className="bg-blue-100 p-3 rounded-full">
              <IndianRupee className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">પેઇડ રકમ</p>
              <p className="text-2xl font-bold text-green-600">₹{paidAmount.toFixed(2)}</p>
            </div>
            <div className="bg-green-100 p-3 rounded-full">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">બકાયા રકમ</p>
              <p className="text-2xl font-bold text-red-600">₹{pendingAmount.toFixed(2)}</p>
            </div>
            <div className="bg-red-100 p-3 rounded-full">
              <Clock className="w-6 h-6 text-red-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex flex-col lg:flex-row gap-4 justify-between items-start lg:items-center">
          <div className="flex flex-col sm:flex-row gap-4">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="date">તારીખ મુજબ</option>
              <option value="amount">રકમ મુજબ</option>
              <option value="customer">કસ્ટમર મુજબ</option>
            </select>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">તમામ</option>
              <option value="pending">બકાયા</option>
              <option value="partial">અર્ધ પેમેન્ટ</option>
              <option value="paid">પેઇડ</option>
            </select>
            
            <div className="text-sm text-gray-600 flex items-center">
              કુલ સેલ્સ: {filteredSales.length}
            </div>
          </div>
        </div>
      </div>

      {/* Desktop Table View */}
      <div className="hidden lg:block bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  તારીખ
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  કસ્ટમર
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  મટેરિયલ
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  જથ્થો
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  રકમ
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  સ્થિતિ
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ક્રિયા
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredSales.map((sale) => (
                <tr key={sale.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(sale.date).toLocaleDateString('gu-IN')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {sale.customerName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {sale.materialType}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {sale.quantity} {sale.unit === 'ton' ? 'ટન' : sale.unit === 'brass' ? 'બ્રાસ' : 'કિલો'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div className="font-medium">₹{sale.totalAmount.toFixed(2)}</div>
                    {sale.paidAmount > 0 && (
                      <div className="text-xs text-green-600">
                        પેઇડ: ₹{sale.paidAmount.toFixed(2)}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getPaymentStatusBadge(sale.paymentStatus)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                    {sale.paymentStatus !== 'paid' && (
                      <button
                        onClick={() => onAddPayment(sale)}
                        className="text-orange-600 hover:text-orange-900 p-1"
                        title="પેમેન્ટ ઍડ કરો"
                      >
                        <CreditCard className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => onEditSale(sale)}
                      className="text-green-600 hover:text-green-900 p-1"
                      title="સંપાદન"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm('શું તમે ખરેખર આ સેલ ડિલીટ કરવા માંગો છો?')) {
                          onDeleteSale(sale.id);
                        }
                      }}
                      className="text-red-600 hover:text-red-900 p-1"
                      title="ડિલીટ"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredSales.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">કોઈ સેલ મળ્યું નથી</p>
          </div>
        )}
      </div>

      {/* Mobile Card View */}
      <div className="lg:hidden space-y-4">
        {filteredSales.length === 0 ? (
          <div className="bg-white rounded-lg shadow-lg p-12 text-center">
            <p className="text-gray-500">કોઈ સેલ મળ્યું નથી</p>
          </div>
        ) : (
          filteredSales.map((sale) => (
            <div key={sale.id} className="bg-white rounded-lg shadow-lg p-4 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">કસ્ટમર</p>
                  <p className="text-lg font-bold text-gray-900">{sale.customerName}</p>
                </div>
                <div className="flex-shrink-0">
                  {getPaymentStatusBadge(sale.paymentStatus)}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-gray-500">તારીખ</p>
                  <p className="font-medium text-gray-900">{new Date(sale.date).toLocaleDateString('gu-IN')}</p>
                </div>
                <div>
                  <p className="text-gray-500">મટેરિયલ</p>
                  <p className="font-medium text-gray-900">{sale.materialType}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-gray-500">જથ્થો</p>
                  <p className="font-medium text-gray-900">{sale.quantity} {sale.unit === 'ton' ? 'ટન' : sale.unit === 'brass' ? 'બ્રાસ' : 'કિલો'}</p>
                </div>
                <div>
                  <p className="text-gray-500">રકમ</p>
                  <p className="font-bold text-gray-900">₹{sale.totalAmount.toFixed(2)}</p>
                  {sale.paidAmount > 0 && (
                    <p className="text-xs text-green-600">પેઇડ: ₹{sale.paidAmount.toFixed(2)}</p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-2 border-t">
                {sale.paymentStatus !== 'paid' && (
                  <button
                    onClick={() => onAddPayment(sale)}
                    className="flex-1 min-w-[100px] flex items-center justify-center gap-2 bg-orange-50 hover:bg-orange-100 text-orange-700 px-3 py-2 rounded-lg text-sm font-medium transition-colors"
                  >
                    <CreditCard className="w-4 h-4" />
                    પેમેન્ટ
                  </button>
                )}
                <button
                  onClick={() => onEditSale(sale)}
                  className="flex items-center justify-center gap-2 bg-green-50 hover:bg-green-100 text-green-700 px-3 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                  <Edit className="w-4 h-4" />
                  સંપાદન
                </button>
                <button
                  onClick={() => {
                    if (confirm('શું તમે ખરેખર આ સેલ ડિલીટ કરવા માંગો છો?')) {
                      onDeleteSale(sale.id);
                    }
                  }}
                  className="flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 text-red-700 px-3 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  ડિલીટ
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}