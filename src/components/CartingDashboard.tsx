import React, { useState, useEffect } from 'react';
import { Truck, Calendar, MapPin, CreditCard as Edit, Trash2, CreditCard, Download, Printer, Search, TrendingUp, DollarSign } from 'lucide-react';
import { CartingBhaduData, CartingPayment, CompanyInfo } from '../types';
import CartingPaymentModal from './CartingPaymentModal';
import { downloadCartingSlip, printCartingSlip } from '../utils/cartingPdfGenerator';

interface CartingDashboardProps {
  cartingData: CartingBhaduData[];
  onEdit: (carting: CartingBhaduData) => void;
  onDelete: (id: string) => void;
  onPayment: (payment: CartingPayment) => void;
  companyInfo: CompanyInfo;
}

export default function CartingDashboard({ cartingData, onEdit, onDelete, onPayment, companyInfo }: CartingDashboardProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [selectedCarting, setSelectedCarting] = useState<CartingBhaduData | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  const filteredData = cartingData.filter(carting => {
    const matchesSearch =
      carting.vehicleNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      carting.driverName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      carting.location.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesFilter = filterStatus === 'all' || carting.paymentStatus === filterStatus;

    return matchesSearch && matchesFilter;
  });

  const totalAmount = cartingData.reduce((sum, c) => sum + c.totalCartingBhadu, 0);
  const totalPaid = cartingData.reduce((sum, c) => sum + c.paidAmount, 0);
  const totalPending = totalAmount - totalPaid;
  const totalKilometers = cartingData.reduce((sum, c) => sum + c.totalKilometers, 0);
  const totalTons = cartingData.reduce((sum, c) => sum + c.netWeightTon, 0);

  const handlePayment = (payment: CartingPayment) => {
    onPayment(payment);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-green-100 text-green-800 border-green-300';
      case 'partial': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      default: return 'bg-red-100 text-red-800 border-red-300';
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-lg shadow-lg p-6 text-white">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-white bg-opacity-20 p-3 rounded-lg">
            <Truck className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">Carting Dashboard</h1>
            <p className="text-blue-100">Transport & Freight Management</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mt-6">
          <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-lg p-4">
            <div className="text-blue-100 text-sm mb-1">Total Trips</div>
            <div className="text-2xl font-bold">{cartingData.length}</div>
          </div>
          <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-lg p-4">
            <div className="text-blue-100 text-sm mb-1 flex items-center gap-1">
              <MapPin className="w-4 h-4" />
              Total KM
            </div>
            <div className="text-2xl font-bold">{totalKilometers.toFixed(0)}</div>
          </div>
          <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-lg p-4">
            <div className="text-blue-100 text-sm mb-1 flex items-center gap-1">
              <TrendingUp className="w-4 h-4" />
              Total Tons
            </div>
            <div className="text-2xl font-bold">{totalTons.toFixed(2)}</div>
          </div>
          <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-lg p-4">
            <div className="text-blue-100 text-sm mb-1 flex items-center gap-1">
              <DollarSign className="w-4 h-4" />
              Total Revenue
            </div>
            <div className="text-2xl font-bold">₹{totalAmount.toFixed(0)}</div>
          </div>
          <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-lg p-4">
            <div className="text-orange-100 text-sm mb-1">Pending</div>
            <div className="text-2xl font-bold text-orange-300">₹{totalPending.toFixed(0)}</div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by vehicle, driver, or location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="partial">Partial</option>
            <option value="paid">Paid</option>
          </select>
        </div>

        {filteredData.length === 0 ? (
          <div className="text-center py-12">
            <Truck className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">No carting entries found</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredData.map((carting) => (
              <div
                key={carting.id}
                className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="font-bold text-lg text-blue-600">{carting.vehicleNumber}</span>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(carting.paymentStatus)}`}>
                        {carting.paymentStatus.toUpperCase()}
                      </span>
                      <span className="text-sm text-gray-600 flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {new Date(carting.date).toLocaleDateString('en-IN')}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                      <div className="flex items-center gap-2 text-gray-600">
                        <MapPin className="w-4 h-4" />
                        <span className="font-medium">Location:</span>
                        <span>{carting.location}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <Truck className="w-4 h-4" />
                        <span className="font-medium">Driver:</span>
                        <span>{carting.driverName}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2">
                      <div className="bg-blue-50 px-3 py-2 rounded">
                        <div className="text-xs text-gray-600">Kilometers</div>
                        <div className="font-semibold text-blue-700">{carting.totalKilometers.toFixed(2)} KM</div>
                      </div>
                      <div className="bg-green-50 px-3 py-2 rounded">
                        <div className="text-xs text-gray-600">Net Weight</div>
                        <div className="font-semibold text-green-700">{carting.netWeightTon.toFixed(3)} TON</div>
                      </div>
                      <div className="bg-orange-50 px-3 py-2 rounded">
                        <div className="text-xs text-gray-600">Total Amount</div>
                        <div className="font-semibold text-orange-700">₹{carting.totalCartingBhadu.toFixed(2)}</div>
                      </div>
                      <div className="bg-purple-50 px-3 py-2 rounded">
                        <div className="text-xs text-gray-600">Pending</div>
                        <div className="font-semibold text-purple-700">₹{(carting.totalCartingBhadu - carting.paidAmount).toFixed(2)}</div>
                      </div>
                    </div>
                  </div>

                  <div className="flex lg:flex-col gap-2">
                    <button
                      onClick={() => printCartingSlip(carting, companyInfo)}
                      className="flex-1 lg:flex-none px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                      title="Print Slip"
                    >
                      <Printer className="w-4 h-4" />
                      <span className="text-sm">Print</span>
                    </button>
                    <button
                      onClick={() => downloadCartingSlip(carting, companyInfo)}
                      className="flex-1 lg:flex-none px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
                      title="Download Slip"
                    >
                      <Download className="w-4 h-4" />
                      <span className="text-sm">Download</span>
                    </button>
                    {carting.paymentStatus !== 'paid' && (
                      <button
                        onClick={() => {
                          setSelectedCarting(carting);
                          setShowPaymentModal(true);
                        }}
                        className="flex-1 lg:flex-none px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors flex items-center justify-center gap-2"
                        title="Add Payment"
                      >
                        <CreditCard className="w-4 h-4" />
                        <span className="text-sm">Pay</span>
                      </button>
                    )}
                    <button
                      onClick={() => onEdit(carting)}
                      className="flex-1 lg:flex-none px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors flex items-center justify-center gap-2"
                      title="Edit"
                    >
                      <Edit className="w-4 h-4" />
                      <span className="text-sm">Edit</span>
                    </button>
                    <button
                      onClick={() => {
                        if (confirm('Are you sure you want to delete this entry?')) {
                          onDelete(carting.id);
                        }
                      }}
                      className="flex-1 lg:flex-none px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span className="text-sm">Delete</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showPaymentModal && selectedCarting && (
        <CartingPaymentModal
          carting={selectedCarting}
          onClose={() => {
            setShowPaymentModal(false);
            setSelectedCarting(null);
          }}
          onPayment={handlePayment}
        />
      )}
    </div>
  );
}