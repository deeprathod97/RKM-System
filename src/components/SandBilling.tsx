import React, { useState, useEffect } from 'react';
import { Plus, Save, Calculator } from 'lucide-react';
import type { BillData, MaterialOption } from '../types';

interface Props {
  onSaveBill: (bill: BillData) => void;
  editingBill?: BillData | null;
  onCancelEdit?: () => void;
}

const materialOptions: MaterialOption[] = [
  { id: '1', name: 'જાડી રેતી', pricePerTon: 300 },
  { id: '2', name: 'ઝીણી રેતી', pricePerTon: 350 },
  { id: '3', name: 'રેફો', pricePerTon: 400 },
];

export default function SandBilling({ onSaveBill, editingBill, onCancelEdit }: Props) {
  const [formData, setFormData] = useState({
    billNumber: '',
    date: new Date().toISOString().split('T')[0],
    partyName: '',
    siteName: '',
    materialDetails: '',
    vehicleNumber: '',
    loadedWeight: 0, // stored in tons but input in kg
    emptyWeight: 0, // stored in tons but input in kg
    driverName: '',
    materialType: 'જાડી રેતી',
    pricePerTon: 300,
  });

  const [netWeight, setNetWeight] = useState(0);
  const [totalAmount, setTotalAmount] = useState(0);

  useEffect(() => {
    if (editingBill) {
      setFormData({
        billNumber: editingBill.billNumber,
        date: editingBill.date,
        partyName: editingBill.partyName,
        siteName: editingBill.siteName,
        materialDetails: editingBill.materialDetails,
        vehicleNumber: editingBill.vehicleNumber,
        loadedWeight: editingBill.loadedWeight,
        emptyWeight: editingBill.emptyWeight,
        driverName: editingBill.driverName,
        materialType: editingBill.materialType,
        pricePerTon: editingBill.pricePerTon,
      });
    } else {
      // Generate new bill number
      const savedBills = JSON.parse(localStorage.getItem('rajKhodiyarBills') || '[]');
      const billNumber = `RKM-${String(savedBills.length + 1).padStart(4, '0')}`;
      setFormData(prev => ({ ...prev, billNumber }));
    }
  }, [editingBill]);

  useEffect(() => {
    const net = Math.max(0, formData.loadedWeight - formData.emptyWeight);
    setNetWeight(net);
    setTotalAmount(net * formData.pricePerTon);
  }, [formData.loadedWeight, formData.emptyWeight, formData.pricePerTon]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    let newValue = type === 'number' ? parseFloat(value) || 0 : value;
    
    // Convert kg to tons for weight fields
    if ((name === 'loadedWeight' || name === 'emptyWeight') && type === 'number') {
      newValue = newValue / 1000; // Convert kg to tons
    }
    
    if (name === 'materialType') {
      const selectedMaterial = materialOptions.find(m => m.name === value);
      setFormData(prev => ({
        ...prev,
        [name]: newValue,
        pricePerTon: selectedMaterial?.pricePerTon || 300
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: newValue }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const billData: BillData = {
      id: editingBill?.id || Date.now().toString(),
      ...formData,
      netWeight,
      totalAmount,
      paymentStatus: editingBill?.paymentStatus || 'pending',
      paidAmount: editingBill?.paidAmount || 0,
      createdAt: editingBill?.createdAt || new Date().toISOString(),
    };

    onSaveBill(billData);
    
    if (!editingBill) {
      // Reset form for new bill
      const savedBills = JSON.parse(localStorage.getItem('rajKhodiyarBills') || '[]');
      const billNumber = `RKM-${String(savedBills.length + 1).padStart(4, '0')}`;
      setFormData({
        billNumber,
        date: new Date().toISOString().split('T')[0],
        partyName: '',
        siteName: '',
        materialDetails: '',
        vehicleNumber: '',
        loadedWeight: 0,
        emptyWeight: 0,
        driverName: '',
        materialType: 'જાડી રેતી',
        pricePerTon: 300,
      });
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">
          {editingBill ? 'બિલ સંપાદન' : 'નવું બિલ બનાવો'}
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
              સાઇટનું નામ
            </label>
            <input
              type="text"
              name="siteName"
              value={formData.siteName}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              ગાડીનો નંબર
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
              ડ્રાઇવરનું નામ
            </label>
            <input
              type="text"
              name="driverName"
              value={formData.driverName}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              મારલની વિગત
            </label>
            <select
              name="materialType"
              value={formData.materialType}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              {materialOptions.map(option => (
                <option key={option.id} value={option.name}>
                  {option.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              ભાવ (પ્રતિ ટન)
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
              ભરેલ વજન (kg)
            </label>
            <input
              type="number"
              name="loadedWeight"
              value={formData.loadedWeight * 1000} // Display in kg
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              min="0"
              step="1"
            />
            <p className="text-xs text-gray-500 mt-1">
              {formData.loadedWeight > 0 && `${formData.loadedWeight.toFixed(3)} ટન`}
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              ખાલી વજન (kg)
            </label>
            <input
              type="number"
              name="emptyWeight"
              value={formData.emptyWeight * 1000} // Display in kg
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              min="0"
              step="1"
            />
            <p className="text-xs text-gray-500 mt-1">
              {formData.emptyWeight > 0 && `${formData.emptyWeight.toFixed(3)} ટન`}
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

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            મારલની વિગત
          </label>
          <textarea
            name="materialDetails"
            value={formData.materialDetails}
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
            {editingBill ? 'અપડેટ કરો' : 'સેવ કરો'}
          </button>
        </div>
      </form>
    </div>
  );
}