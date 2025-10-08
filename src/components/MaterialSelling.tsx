import React, { useState, useEffect } from 'react';
import { Save, Calculator, ArrowLeft } from 'lucide-react';
import type { MaterialSale, Customer } from '../types';

interface Props {
  customerId?: string;
  onSaveSale: (sale: MaterialSale) => void;
  onBack: () => void;
}

const materialOptions = [
  { name: 'જાડી રેતી', unit: 'ton' as const, defaultPrice: 300 },
  { name: 'ઝીણી રેતી', unit: 'ton' as const, defaultPrice: 350 },
  { name: 'રેફો', unit: 'ton' as const, defaultPrice: 400 },
  { name: '6mm કપશી', unit: 'ton' as const, defaultPrice: 500 },
  { name: '10mm કપશી', unit: 'ton' as const, defaultPrice: 520 },
  { name: '20mm કપશી', unit: 'ton' as const, defaultPrice: 550 },
  { name: 'બજરી', unit: 'brass' as const, defaultPrice: 800 },
  { name: 'માટી', unit: 'brass' as const, defaultPrice: 200 },
];

export default function MaterialSelling({ customerId, onSaveSale, onBack }: Props) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [formData, setFormData] = useState({
    customerId: customerId || '',
    customerName: '',
    date: new Date().toISOString().split('T')[0],
    materialType: 'જાડી રેતી',
    quantity: 0,
    unit: 'ton' as const,
    pricePerUnit: 300,
    description: ''
  });

  const [totalAmount, setTotalAmount] = useState(0);

  useEffect(() => {
    // Load customers
    const savedCustomers = localStorage.getItem('rajKhodiyarCustomers');
    if (savedCustomers) {
      const customerList = JSON.parse(savedCustomers);
      setCustomers(customerList);
      
      if (customerId) {
        const selectedCustomer = customerList.find((c: Customer) => c.id === customerId);
        if (selectedCustomer) {
          setFormData(prev => ({
            ...prev,
            customerId: selectedCustomer.id,
            customerName: selectedCustomer.name
          }));
        }
      }
    }
  }, [customerId]);

  useEffect(() => {
    setTotalAmount(formData.quantity * formData.pricePerUnit);
  }, [formData.quantity, formData.pricePerUnit]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    let newValue = type === 'number' ? parseFloat(value) || 0 : value;
    
    if (name === 'materialType') {
      const selectedMaterial = materialOptions.find(m => m.name === value);
      setFormData(prev => ({
        ...prev,
        [name]: newValue,
        unit: selectedMaterial?.unit || 'ton',
        pricePerUnit: selectedMaterial?.defaultPrice || 300
      }));
    } else if (name === 'customerId') {
      const selectedCustomer = customers.find(c => c.id === value);
      setFormData(prev => ({
        ...prev,
        [name]: newValue,
        customerName: selectedCustomer?.name || ''
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: newValue }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.customerId) {
      alert('કૃપા કરીને કસ્ટમર પસંદ કરો');
      return;
    }

    const saleData: MaterialSale = {
      id: Date.now().toString(),
      ...formData,
      totalAmount,
      paymentStatus: 'pending',
      paidAmount: 0,
      createdAt: new Date().toISOString(),
    };

    onSaveSale(saleData);
    
    // Reset form
    setFormData({
      customerId: '',
      customerName: '',
      date: new Date().toISOString().split('T')[0],
      materialType: 'જાડી રેતી',
      quantity: 0,
      unit: 'ton',
      pricePerUnit: 300,
      description: ''
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">મટેરિયલ સેલિંગ</h2>
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          પાછા જાઓ
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              કસ્ટમર પસંદ કરો *
            </label>
            <select
              name="customerId"
              value={formData.customerId}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              disabled={!!customerId}
            >
              <option value="">કસ્ટમર પસંદ કરો</option>
              {customers.map(customer => (
                <option key={customer.id} value={customer.id}>
                  {customer.name} - {customer.mobile}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              તારીખ
            </label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              મટેરિયલ પ્રકાર
            </label>
            <select
              name="materialType"
              value={formData.materialType}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              {materialOptions.map(option => (
                <option key={option.name} value={option.name}>
                  {option.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              જથ્થો
            </label>
            <input
              type="number"
              name="quantity"
              value={formData.quantity}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              min="0"
              step="0.001"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              એકમ
            </label>
            <input
              type="text"
              value={formData.unit === 'ton' ? 'ટન' : formData.unit === 'brass' ? 'બ્રાસ' : 'કિલો'}
              className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100"
              readOnly
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              ભાવ પ્રતિ એકમ (₹)
            </label>
            <input
              type="number"
              name="pricePerUnit"
              value={formData.pricePerUnit}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              min="0"
              step="0.01"
            />
          </div>

          <div className="bg-green-50 p-4 rounded-lg">
            <label className="block text-sm font-medium text-green-700 mb-1">
              <Calculator className="w-4 h-4 inline mr-1" />
              કુલ રકમ (₹)
            </label>
            <div className="text-xl font-bold text-green-800">
              ₹{totalAmount.toFixed(2)}
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            વિગત (વૈકલ્પિક)
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="વધારાની વિગત..."
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            <Save className="w-5 h-5" />
            સેલ સેવ કરો
          </button>
        </div>
      </form>
    </div>
  );
}