import React, { useState, useEffect } from 'react';
import { Truck, MapPin, Calculator, Save, X } from 'lucide-react';
import { CartingBhaduData } from '../types';

interface CartingBhaduProps {
  onSubmit: (data: CartingBhaduData) => void;
  editData?: CartingBhaduData | null;
  onCancel?: () => void;
}

export default function CartingBhadu({ onSubmit, editData, onCancel }: CartingBhaduProps) {
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    location: '',
    totalKilometers: '',
    pricePerKilometer: '',
    loadedVehicleKg: '',
    emptyVehicleKg: '',
    pricePerTon: '',
    vehicleNumber: '',
    driverName: ''
  });

  const [calculations, setCalculations] = useState({
    totalKilometerCharge: 0,
    netWeightKg: 0,
    netWeightTon: 0,
    totalTonCharge: 0,
    totalCartingBhadu: 0
  });

  useEffect(() => {
    if (editData) {
      setFormData({
        date: editData.date,
        location: editData.location,
        totalKilometers: editData.totalKilometers.toString(),
        pricePerKilometer: editData.pricePerKilometer.toString(),
        loadedVehicleKg: editData.loadedVehicleKg.toString(),
        emptyVehicleKg: editData.emptyVehicleKg.toString(),
        pricePerTon: editData.pricePerTon.toString(),
        vehicleNumber: editData.vehicleNumber,
        driverName: editData.driverName
      });
    }
  }, [editData]);

  useEffect(() => {
    const kilometers = parseFloat(formData.totalKilometers) || 0;
    const kmPrice = parseFloat(formData.pricePerKilometer) || 0;
    const loaded = parseFloat(formData.loadedVehicleKg) || 0;
    const empty = parseFloat(formData.emptyVehicleKg) || 0;
    const tonPrice = parseFloat(formData.pricePerTon) || 0;

    const totalKmCharge = kilometers * kmPrice;
    const netKg = loaded - empty;
    const netTon = netKg / 1000;
    const totalTonCharge = netTon * tonPrice;
    const totalBhadu = totalKmCharge + totalTonCharge;

    setCalculations({
      totalKilometerCharge: totalKmCharge,
      netWeightKg: netKg,
      netWeightTon: netTon,
      totalTonCharge: totalTonCharge,
      totalCartingBhadu: totalBhadu
    });
  }, [formData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const cartingData: CartingBhaduData = {
      id: editData?.id || Date.now().toString(),
      date: formData.date,
      location: formData.location,
      totalKilometers: parseFloat(formData.totalKilometers),
      pricePerKilometer: parseFloat(formData.pricePerKilometer),
      totalKilometerCharge: calculations.totalKilometerCharge,
      loadedVehicleKg: parseFloat(formData.loadedVehicleKg),
      emptyVehicleKg: parseFloat(formData.emptyVehicleKg),
      netWeightKg: calculations.netWeightKg,
      netWeightTon: calculations.netWeightTon,
      pricePerTon: parseFloat(formData.pricePerTon),
      totalTonCharge: calculations.totalTonCharge,
      totalCartingBhadu: calculations.totalCartingBhadu,
      vehicleNumber: formData.vehicleNumber,
      driverName: formData.driverName,
      paymentStatus: editData?.paymentStatus || 'pending',
      paidAmount: editData?.paidAmount || 0,
      createdAt: editData?.createdAt || new Date().toISOString()
    };

    onSubmit(cartingData);

    if (!editData) {
      setFormData({
        date: new Date().toISOString().split('T')[0],
        location: '',
        totalKilometers: '',
        pricePerKilometer: '',
        loadedVehicleKg: '',
        emptyVehicleKg: '',
        pricePerTon: '',
        vehicleNumber: '',
        driverName: ''
      });
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-3 rounded-lg">
            <Truck className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-800">
              {editData ? 'Edit Carting Bhadu' : 'Carting Bhadu Entry'}
            </h2>
            <p className="text-sm text-gray-600">Transport & Freight Management</p>
          </div>
        </div>
        {editData && onCancel && (
          <button
            onClick={onCancel}
            className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Date
            </label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <MapPin className="w-4 h-4 inline mr-1" />
              Location
            </label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              placeholder="Enter location"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>
        </div>

        <div className="bg-blue-50 p-4 rounded-lg space-y-4">
          <h3 className="font-semibold text-blue-900 flex items-center gap-2">
            <Calculator className="w-5 h-5" />
            Kilometer Calculation
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Total Kilometers
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.totalKilometers}
                onChange={(e) => setFormData({ ...formData, totalKilometers: e.target.value })}
                placeholder="0.00"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Price per Kilometer (₹)
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.pricePerKilometer}
                onChange={(e) => setFormData({ ...formData, pricePerKilometer: e.target.value })}
                placeholder="0.00"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-blue-200">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Total Kilometer Charge
              </label>
              <div className="w-full px-4 py-2 bg-blue-100 border border-blue-300 rounded-lg font-semibold text-blue-900">
                ₹{calculations.totalKilometerCharge.toFixed(2)}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                TON (from KM Charge)
              </label>
              <div className="w-full px-4 py-2 bg-blue-100 border border-blue-300 rounded-lg font-semibold text-blue-900">
                {calculations.netWeightTon.toFixed(3)} TON
              </div>
            </div>
          </div>
        </div>

        <div className="bg-green-50 p-4 rounded-lg space-y-4">
          <h3 className="font-semibold text-green-900 flex items-center gap-2">
            <Truck className="w-5 h-5" />
            Weight Calculation (KG to TON)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Loaded Vehicle (Mal Bharel) KG
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.loadedVehicleKg}
                onChange={(e) => setFormData({ ...formData, loadedVehicleKg: e.target.value })}
                placeholder="0.00"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Empty Vehicle (Khali Vagan) KG
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.emptyVehicleKg}
                onChange={(e) => setFormData({ ...formData, emptyVehicleKg: e.target.value })}
                placeholder="0.00"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-green-200">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Net Weight (KG)
              </label>
              <div className="w-full px-4 py-2 bg-green-100 border border-green-300 rounded-lg font-semibold text-green-900">
                {calculations.netWeightKg.toFixed(2)} KG
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Net Weight (TON)
              </label>
              <div className="w-full px-4 py-2 bg-green-100 border border-green-300 rounded-lg font-semibold text-green-900">
                {calculations.netWeightTon.toFixed(3)} TON
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Price per TON (₹)
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.pricePerTon}
                onChange={(e) => setFormData({ ...formData, pricePerTon: e.target.value })}
                placeholder="0.00"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Total TON Charge
              </label>
              <div className="w-full px-4 py-2 bg-green-100 border border-green-300 rounded-lg font-semibold text-green-900">
                ₹{calculations.totalTonCharge.toFixed(2)}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Vehicle Number
            </label>
            <input
              type="text"
              value={formData.vehicleNumber}
              onChange={(e) => setFormData({ ...formData, vehicleNumber: e.target.value.toUpperCase() })}
              placeholder="GJ-00-AA-0000"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent uppercase"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Driver Name
            </label>
            <input
              type="text"
              value={formData.driverName}
              onChange={(e) => setFormData({ ...formData, driverName: e.target.value })}
              placeholder="Enter driver name"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>
        </div>

        <div className="bg-orange-50 border-2 border-orange-300 p-6 rounded-lg space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-orange-200">
            <span className="text-lg font-semibold text-orange-900">
              Total Carting Bhadu:
            </span>
            <span className="text-3xl font-bold text-orange-600">
              ₹{calculations.totalCartingBhadu.toFixed(2)}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-sm">
            <div className="bg-white bg-opacity-60 p-3 rounded-lg">
              <div className="text-orange-700 font-medium mb-1">Kilometer Charge</div>
              <div className="text-lg font-bold text-orange-900">₹{calculations.totalKilometerCharge.toFixed(2)}</div>
            </div>
            <div className="bg-white bg-opacity-60 p-3 rounded-lg">
              <div className="text-orange-700 font-medium mb-1">TON Charge</div>
              <div className="text-lg font-bold text-orange-900">₹{calculations.totalTonCharge.toFixed(2)}</div>
            </div>
            <div className="bg-white bg-opacity-60 p-3 rounded-lg">
              <div className="text-orange-700 font-medium mb-1">Total TON</div>
              <div className="text-lg font-bold text-orange-900">{calculations.netWeightTon.toFixed(3)}</div>
            </div>
            <div className="bg-white bg-opacity-60 p-3 rounded-lg">
              <div className="text-orange-700 font-medium mb-1">Total KM</div>
              <div className="text-lg font-bold text-orange-900">{parseFloat(formData.totalKilometers || '0').toFixed(2)}</div>
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
        >
          <Save className="w-5 h-5" />
          {editData ? 'Update Carting Entry' : 'Save Carting Entry'}
        </button>
      </form>
    </div>
  );
}