import React, { useState, useEffect } from 'react';
import { Save, Calculator } from 'lucide-react';
import type { KapshiBillData } from '../types';

interface Props {
  onSaveBill: (bill: KapshiBillData) => void;
  editingBill?: KapshiBillData | null;
  onCancelEdit?: () => void;
}

export default function KapshiBilling({ onSaveBill, editingBill, onCancelEdit }: Props) {
  const [formData, setFormData] = useState({
    billNumber: '',
    partyName: '',
    date: new Date().toISOString().split('T')[0],
    mala: '', // મળા (mm)
    pricePerTon: 0, // ભાવ પર ટન
    address: '',
    mapa: 0, // માપા (brass)
    royaltyNumber: '', // રોયલ્ટી નંબર
    royaltyTons: 0, // રોયલ્ટી ટન
    vehicleNumber: '',
    loadedWeight: 0, // ભરેલ વજન (kg)
    emptyWeight: 0, // ખાલી વજન (kg)
  });

  const [netWeight, setNetWeight] = useState(0);
  const [totalAmount, setTotalAmount] = useState(0);

  useEffect(() => {
    if (editingBill) {
      setFormData({
        billNumber: editingBill.billNumber,
        partyName: editingBill.partyName,
        date: editingBill.date,
        mala: editingBill.mala,
        pricePerTon: editingBill.pricePerTon,
        address: editingBill.address,
        mapa: editingBill.mapa,
        royaltyNumber: editingBill.royaltyNumber,
        royaltyTons: editingBill.royaltyTons,
        vehicleNumber: editingBill.vehicleNumber,
        loadedWeight: editingBill.loadedWeight * 1000, // Convert tons to kg for display
        emptyWeight: editingBill.emptyWeight * 1000, // Convert tons to kg for display
      });
    } else {
      // Generate new bill number
      const savedBills = JSON.parse(localStorage.getItem('rajKhodiyarKapshiBills') || '[]');
      const billNumber = `RKM-K-${String(savedBills.length + 1).padStart(4, '0')}`;
      setFormData(prev => ({ ...prev, billNumber }));
    }
  }, [editingBill]);

  useEffect(() => {
    const loadedTons = formData.loadedWeight / 1000;
    const emptyTons = formData.emptyWeight / 1000;
    const net = Math.max(0, loadedTons - emptyTons);
    setNetWeight(net);
    setTotalAmount(net * formData.pricePerTon);
  }, [formData.loadedWeight, formData.emptyWeight, formData.pricePerTon]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const newValue = type === 'number' ? parseFloat(value) || 0 : value;
    
    setFormData(prev => ({ ...prev, [name]: newValue }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const billData: KapshiBillData = {
      id: editingBill?.id || Date.now().toString(),
      ...formData,
      loadedWeight: formData.loadedWeight / 1000, // Convert kg to tons for storage
      emptyWeight: formData.emptyWeight / 1000, // Convert kg to tons for storage
      netWeight,
      totalAmount,
      paymentStatus: editingBill?.paymentStatus || 'pending',
      paidAmount: editingBill?.paidAmount || 0,
      createdAt: editingBill?.createdAt || new Date().toISOString(),
    };

    onSaveBill(billData);
    
    if (!editingBill) {
      // Reset form for new bill
      const savedBills = JSON.parse(localStorage.getItem('rajKhodiyarKapshiBills') || '[]');
      const billNumber = `RKM-K-${String(savedBills.length + 1).padStart(4, '0')}`;
      setFormData({
        billNumber,
        partyName: '',
        date: new Date().toISOString().split('T')[0],
        mala: '',
        pricePerTon: 0,
        address: '',
        mapa: 0,
        royaltyNumber: '',
        royaltyTons: 0,
        vehicleNumber: '',
        loadedWeight: 0,
        emptyWeight: 0,
      });
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">
          {editingBill ? 'કપશી બિલ સંપાદન' : 'નવું કપશી બિલ બનાવો'}
        </h2>
        {editingBill && onCancelEdit && (
          <button
            onClick={onCancelEdit}
            className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
          >
            રદ કરો
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              બિલ નંબર
            </label>
            <input
              type="text"
              name="billNumber"
              value={formData.billNumber}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              readOnly
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              પાર્ટીનું નામ
            </label>
            <input
              type="text"
              name="partyName"
              value={formData.partyName}
              onChange={handleInputChange}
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
              value={formData.date}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              મળા (mm)
            </label>
            <input
              type="text"
              name="mala"
              value={formData.mala}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="જેમ કે: 6mm, 10mm, 20mm"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              ભાવ પર ટન (₹)
            </label>
            <input
              type="number"
              name="pricePerTon"
              value={formData.pricePerTon}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              min="0"
              step="0.01"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              સરનામું
            </label>
            <input
              type="text"
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              માપા (brass)
            </label>
            <input
              type="number"
              name="mapa"
              value={formData.mapa}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              min="0"
              step="0.01"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              રોયલ્ટી નંબર
            </label>
            <input
              type="text"
              name="royaltyNumber"
              value={formData.royaltyNumber}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              રોયલ્ટી ટન
            </label>
            <input
              type="number"
              name="royaltyTons"
              value={formData.royaltyTons}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              min="0"
              step="0.001"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              વાહન નંબર
            </label>
            <input
              type="text"
              name="vehicleNumber"
              value={formData.vehicleNumber}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              ભરેલ વજન (kg)
            </label>
            <input
              type="number"
              name="loadedWeight"
              value={formData.loadedWeight}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              min="0"
              step="1"
            />
            <p className="text-xs text-gray-500 mt-1">
              {formData.loadedWeight > 0 && `${(formData.loadedWeight / 1000).toFixed(3)} ટન`}
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              ખાલી વજન (kg)
            </label>
            <input
              type="number"
              name="emptyWeight"
              value={formData.emptyWeight}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              min="0"
              step="1"
            />
            <p className="text-xs text-gray-500 mt-1">
              {formData.emptyWeight > 0 && `${(formData.emptyWeight / 1000).toFixed(3)} ટન`}
            </p>
          </div>

          <div className="bg-blue-50 p-4 rounded-lg">
            <label className="block text-sm font-medium text-blue-700 mb-1">
              <Calculator className="w-4 h-4 inline mr-1" />
              નેટ વજન
            </label>
            <div className="text-lg font-bold text-blue-800">
              {(netWeight * 1000).toFixed(0)} kg
            </div>
            <p className="text-sm text-blue-600 mt-1">
              {netWeight > 0 && `${netWeight.toFixed(3)} ટન`}
            </p>
          </div>

          <div className="bg-green-50 p-4 rounded-lg">
            <label className="block text-sm font-medium text-green-700 mb-1">
              કુલ રકમ (₹)
            </label>
            <div className="text-xl font-bold text-green-800">
              ₹{totalAmount.toFixed(2)}
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            <Save className="w-5 h-5" />
            {editingBill ? 'અપડેટ કરો' : 'સેવ કરો'}
          </button>
        </div>
      </form>
    </div>
  );
}