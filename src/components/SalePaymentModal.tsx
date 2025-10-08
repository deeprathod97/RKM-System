import React, { useState } from 'react';
import { X, IndianRupee, CreditCard } from 'lucide-react';
import type { MaterialSale, Payment } from '../types';

interface Props {
  sale: MaterialSale;
  onClose: () => void;
  onSavePayment: (saleId: string, payment: Omit<Payment, 'id'>) => void;
}

export default function SalePaymentModal({ sale, onClose, onSavePayment }: Props) {
  const [paymentData, setPaymentData] = useState({
    amount: Math.max(0, sale.totalAmount - sale.paidAmount),
    date: new Date().toISOString().split('T')[0],
    method: 'cash',
    reference: '',
  });

  const remainingAmount = sale.totalAmount - sale.paidAmount;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (paymentData.amount <= 0 || paymentData.amount > remainingAmount) {
      alert('કૃપા કરીને યોગ્ય રકમ દાખલ કરો');
      return;
    }

    onSavePayment(sale.id, {
      billId: sale.id,
      amount: paymentData.amount,
      date: paymentData.date,
      method: paymentData.method,
      reference: paymentData.reference,
    });

    onClose();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setPaymentData(prev => ({
      ...prev,
      [name]: name === 'amount' ? parseFloat(value) || 0 : value
    }));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <IndianRupee className="w-6 h-6 text-green-600" />
            સેલ પેમેન્ટ ઍડ કરો
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="mb-4 p-4 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-600 mb-2">કસ્ટમર: {sale.customerName}</p>
          <p className="text-sm text-gray-600 mb-2">મટેરિયલ: {sale.materialType}</p>
          <p className="text-sm text-gray-600 mb-2">જથ્થો: {sale.quantity} {sale.unit === 'ton' ? 'ટન' : sale.unit === 'brass' ? 'બ્રાસ' : 'કિલો'}</p>
          <p className="text-sm text-gray-600 mb-2">કુલ રકમ: ₹{sale.totalAmount.toFixed(2)}</p>
          <p className="text-sm text-gray-600 mb-2">પેઇડ રકમ: ₹{sale.paidAmount.toFixed(2)}</p>
          <p className="text-sm font-bold text-red-600">બકાયા રકમ: ₹{remainingAmount.toFixed(2)}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              પેમેન્ટ રકમ (₹)
            </label>
            <input
              type="number"
              name="amount"
              value={paymentData.amount}
              onChange={handleInputChange}
              max={remainingAmount}
              min="0"
              step="0.01"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              તારીખ
            </label>
            <input
              type="date"
              name="date"
              value={paymentData.date}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              પેમેન્ટ મેથડ
            </label>
            <select
              name="method"
              value={paymentData.method}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="cash">કેશ</option>
              <option value="cheque">ચેક</option>
              <option value="online">ઑનલાઇન</option>
              <option value="upi">UPI</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              રિફરન્સ નંબર (વૈકલ્પિક)
            </label>
            <input
              type="text"
              name="reference"
              value={paymentData.reference}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="ચેક નંબર / ટ્રાન્ઝેક્શન ID"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
            >
              રદ કરો
            </button>
            <button
              type="submit"
              className="flex-1 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md flex items-center justify-center gap-2"
            >
              <CreditCard className="w-4 h-4" />
              પેમેન્ટ ઍડ કરો
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}