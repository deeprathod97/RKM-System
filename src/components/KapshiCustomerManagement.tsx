import React, { useState, useEffect } from 'react';
import { Plus, CreditCard as Edit, Trash2, User, Phone, MapPin, IndianRupee, FileText, Download, Mountain } from 'lucide-react';
import type { KapshiCustomer } from '../types';
import { generateKapshiCustomerExcel } from '../utils/kapshiCustomerExcelGenerator';

interface Props {
  onAddSale: (customerId: string) => void;
}

export default function KapshiCustomerManagement({ onAddSale }: Props) {
  const [customers, setCustomers] = useState<KapshiCustomer[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<KapshiCustomer | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    address: '',
    gstNumber: '',
    email: ''
  });

  // Load customers from localStorage
  useEffect(() => {
    const savedCustomers = localStorage.getItem('rajKhodiyarKapshiCustomers');
    if (savedCustomers) {
      setCustomers(JSON.parse(savedCustomers));
    }
  }, []);

  // Save customers to localStorage
  const saveCustomers = (customersData: KapshiCustomer[]) => {
    localStorage.setItem('rajKhodiyarKapshiCustomers', JSON.stringify(customersData));
    setCustomers(customersData);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const customerData: KapshiCustomer = {
      id: editingCustomer?.id || Date.now().toString(),
      ...formData,
      customerType: 'kapshi',
      totalPurchases: editingCustomer?.totalPurchases || 0,
      totalPaid: editingCustomer?.totalPaid || 0,
      pendingAmount: editingCustomer?.pendingAmount || 0,
      createdAt: editingCustomer?.createdAt || new Date().toISOString(),
      lastPurchaseDate: editingCustomer?.lastPurchaseDate
    };

    if (editingCustomer) {
      const updatedCustomers = customers.map(customer => 
        customer.id === editingCustomer.id ? customerData : customer
      );
      saveCustomers(updatedCustomers);
    } else {
      saveCustomers([...customers, customerData]);
    }

    // Reset form
    setFormData({
      name: '',
      mobile: '',
      address: '',
      gstNumber: '',
      email: ''
    });
    setShowAddForm(false);
    setEditingCustomer(null);
  };

  const handleEdit = (customer: KapshiCustomer) => {
    setEditingCustomer(customer);
    setFormData({
      name: customer.name,
      mobile: customer.mobile,
      address: customer.address,
      gstNumber: customer.gstNumber || '',
      email: customer.email || ''
    });
    setShowAddForm(true);
  };

  const handleDelete = (customerId: string) => {
    if (confirm('શું તમે ખરેખર આ કપશી કસ્ટમર ડિલીટ કરવા માંગો છો?')) {
      const updatedCustomers = customers.filter(customer => customer.id !== customerId);
      saveCustomers(updatedCustomers);
    }
  };

  const handleExcelDownload = () => {
    generateKapshiCustomerExcel(customers);
  };

  const filteredCustomers = customers.filter(customer =>
    customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.mobile.includes(searchTerm)
  );

  const totalCustomers = customers.length;
  const totalSales = customers.reduce((sum, customer) => sum + customer.totalPurchases, 0);
  const totalPending = customers.reduce((sum, customer) => sum + customer.pendingAmount, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg p-6">
        <div className="flex items-center gap-3">
          <Mountain className="w-8 h-8" />
          <div>
            <h1 className="text-2xl font-bold">કપશી કસ્ટમર મેનેજમેન્ટ</h1>
            <p className="text-orange-100">કપશી મટેરિયલ કસ્ટમર્સ અને સેલ્સ મેનેજ કરો</p>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">કુલ કપશી કસ્ટમર</p>
              <p className="text-2xl font-bold text-gray-900">{totalCustomers}</p>
            </div>
            <div className="bg-orange-100 p-3 rounded-full">
              <User className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">કુલ કપશી સેલ્સ</p>
              <p className="text-2xl font-bold text-green-600">₹{totalSales.toFixed(2)}</p>
            </div>
            <div className="bg-green-100 p-3 rounded-full">
              <IndianRupee className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">કુલ બકાયા</p>
              <p className="text-2xl font-bold text-red-600">₹{totalPending.toFixed(2)}</p>
            </div>
            <div className="bg-red-100 p-3 rounded-full">
              <FileText className="w-6 h-6 text-red-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Header with Actions */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex flex-col lg:flex-row gap-4 justify-between items-start lg:items-center">
          <div className="flex flex-col sm:flex-row gap-4 flex-1">
            <input
              type="text"
              placeholder="કપશી કસ્ટમર શોધો..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
            <div className="text-sm text-gray-600 flex items-center">
              કુલ કસ્ટમર: {filteredCustomers.length}
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleExcelDownload}
              className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              <Download className="w-4 h-4" />
              કપશી Excel
            </button>
            <button
              onClick={() => {
                setShowAddForm(true);
                setEditingCustomer(null);
                setFormData({
                  name: '',
                  mobile: '',
                  address: '',
                  gstNumber: '',
                  email: ''
                });
              }}
              className="flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              <Plus className="w-4 h-4" />
              નવો કપશી કસ્ટમર
            </button>
          </div>
        </div>
      </div>

      {/* Add/Edit Customer Form */}
      {showAddForm && (
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">
            {editingCustomer ? 'કપશી કસ્ટમર સંપાદન' : 'નવો કપશી કસ્ટમર ઍડ કરો'}
          </h3>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  કસ્ટમરનું નામ *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  મોબાઇલ નંબર *
                </label>
                <input
                  type="tel"
                  name="mobile"
                  value={formData.mobile}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  GST નંબર
                </label>
                <input
                  type="text"
                  name="gstNumber"
                  value={formData.gstNumber}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ઇમેઇલ
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                સરનામું *
              </label>
              <textarea
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                required
              />
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
              >
                {editingCustomer ? 'અપડેટ કરો' : 'સેવ કરો'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowAddForm(false);
                  setEditingCustomer(null);
                }}
                className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-6 py-2 rounded-lg font-medium transition-colors"
              >
                રદ કરો
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Customers Table */}
      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-orange-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-orange-600 uppercase tracking-wider">
                  કપશી કસ્ટમર
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-orange-600 uppercase tracking-wider">
                  સંપર્ક
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-orange-600 uppercase tracking-wider">
                  કુલ ખરીદી
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-orange-600 uppercase tracking-wider">
                  બકાયા
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-orange-600 uppercase tracking-wider">
                  છેલ્લી ખરીદી
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-orange-600 uppercase tracking-wider">
                  ક્રિયા
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredCustomers.map((customer) => (
                <tr key={customer.id} className="hover:bg-orange-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="bg-orange-100 p-2 rounded-full mr-3">
                        <Mountain className="w-5 h-5 text-orange-600" />
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-900">{customer.name}</div>
                        {customer.gstNumber && (
                          <div className="text-sm text-gray-500">GST: {customer.gstNumber}</div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900 flex items-center gap-1">
                      <Phone className="w-4 h-4" />
                      {customer.mobile}
                    </div>
                    <div className="text-sm text-gray-500 flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      {customer.address.substring(0, 30)}...
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ₹{customer.totalPurchases.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`text-sm font-medium ${
                      customer.pendingAmount > 0 ? 'text-red-600' : 'text-green-600'
                    }`}>
                      ₹{customer.pendingAmount.toFixed(2)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {customer.lastPurchaseDate 
                      ? new Date(customer.lastPurchaseDate).toLocaleDateString('gu-IN')
                      : 'કોઈ ખરીદી નથી'
                    }
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                    <button
                      onClick={() => onAddSale(customer.id)}
                      className="text-green-600 hover:text-green-900 p-1"
                      title="કપશી સેલ ઍડ કરો"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleEdit(customer)}
                      className="text-orange-600 hover:text-orange-900 p-1"
                      title="સંપાદન"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(customer.id)}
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

        {filteredCustomers.length === 0 && (
          <div className="text-center py-12">
            <Mountain className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">કોઈ કપશી કસ્ટમર મળ્યો નથી</p>
          </div>
        )}
      </div>
    </div>
  );
}