import React from 'react';
import { Printer, X } from 'lucide-react';
import type { BillData, CompanyInfo } from '../types';

interface Props {
  bill: BillData;
  companyInfo: CompanyInfo;
  onClose: () => void;
  onPrint: () => void;
}

export default function BillPrint({ bill, companyInfo, onClose, onPrint }: Props) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="text-xl font-bold text-gray-800">બિલ પ્રિન્ટ પ્રીવ્યૂ</h3>
          <div className="flex gap-2">
            <button
              onClick={onPrint}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
            >
              <Printer className="w-4 h-4" />
              પ્રિન્ટ
            </button>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 p-2"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="p-8" id="print-bill">
          {/* Bill Header */}
          <div className="text-center border-b-2 border-gray-300 pb-6 mb-6">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">{companyInfo.name}</h1>
            <p className="text-gray-600 mb-1">માલિકો: {companyInfo.owners.join(', ')}</p>
            <p className="text-gray-600 mb-1">મેનેજર: {companyInfo.manager}</p>
            <p className="text-gray-600 mb-1">મોબાઇલ: {companyInfo.mobile}</p>
            <p className="text-gray-600 mb-1">સ્થાન: {companyInfo.location}</p>
            <p className="text-gray-600">GST નંબર: {companyInfo.gstNumber}</p>
          </div>

          {/* Bill Info */}
          <div className="grid grid-cols-2 gap-8 mb-6">
            <div>
              <h3 className="text-lg font-bold text-gray-800 mb-3">બિલ વિગતો</h3>
              <div className="space-y-2">
                <p><span className="font-medium">બિલ નંબર:</span> {bill.billNumber}</p>
                <p><span className="font-medium">તારીખ:</span> {new Date(bill.date).toLocaleDateString('gu-IN')}</p>
              </div>
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-800 mb-3">પાર્ટી વિગતો</h3>
              <div className="space-y-2">
                <p><span className="font-medium">પાર્ટીનું નામ:</span> {bill.partyName}</p>
                <p><span className="font-medium">સાઇટ:</span> {bill.siteName}</p>
              </div>
            </div>
          </div>

          {/* Vehicle & Material Details */}
          <div className="mb-6">
            <h3 className="text-lg font-bold text-gray-800 mb-3">વાહન અને મટેરિયલ વિગતો</h3>
            <div className="grid grid-cols-2 gap-4">
              <p><span className="font-medium">ગાડીનો નંબર:</span> {bill.vehicleNumber}</p>
              <p><span className="font-medium">ડ્રાઇવર:</span> {bill.driverName}</p>
              <p><span className="font-medium">મટેરિયલ:</span> {bill.materialType}</p>
              <p><span className="font-medium">ભાવ:</span> ₹{bill.pricePerTon}/ટન</p>
            </div>
          </div>

          {/* Weight Details */}
          <div className="mb-6">
            <table className="w-full border border-gray-300">
              <thead className="bg-gray-50">
                <tr>
                  <th className="border border-gray-300 px-4 py-2 text-left">વર્ણન</th>
                  <th className="border border-gray-300 px-4 py-2 text-right">વજન (ટન)</th>
                  <th className="border border-gray-300 px-4 py-2 text-right">ભાવ (₹/ટન)</th>
                  <th className="border border-gray-300 px-4 py-2 text-right">કુલ (₹)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border border-gray-300 px-4 py-2">ભરેલ વજન</td>
                  <td className="border border-gray-300 px-4 py-2 text-right">{bill.loadedWeight.toFixed(2)}</td>
                  <td className="border border-gray-300 px-4 py-2 text-right">-</td>
                  <td className="border border-gray-300 px-4 py-2 text-right">-</td>
                </tr>
                <tr>
                  <td className="border border-gray-300 px-4 py-2">ખાલી વજન</td>
                  <td className="border border-gray-300 px-4 py-2 text-right">{bill.emptyWeight.toFixed(2)}</td>
                  <td className="border border-gray-300 px-4 py-2 text-right">-</td>
                  <td className="border border-gray-300 px-4 py-2 text-right">-</td>
                </tr>
                <tr className="bg-yellow-50">
                  <td className="border border-gray-300 px-4 py-2 font-medium">નેટ વજન ({bill.materialType})</td>
                  <td className="border border-gray-300 px-4 py-2 text-right font-medium">{bill.netWeight.toFixed(2)}</td>
                  <td className="border border-gray-300 px-4 py-2 text-right font-medium">₹{bill.pricePerTon}</td>
                  <td className="border border-gray-300 px-4 py-2 text-right font-medium">₹{bill.totalAmount.toFixed(2)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Payment Status */}
          <div className="mb-6">
            <h3 className="text-lg font-bold text-gray-800 mb-3">પેમેન્ટ સ્થિતિ</h3>
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-gray-600">કુલ રકમ</p>
                  <p className="text-lg font-bold">₹{bill.totalAmount.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">પેઇડ રકમ</p>
                  <p className="text-lg font-bold text-green-600">₹{bill.paidAmount.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">બકાયા રકમ</p>
                  <p className="text-lg font-bold text-red-600">₹{(bill.totalAmount - bill.paidAmount).toFixed(2)}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Material Details */}
          {bill.materialDetails && (
            <div className="mb-6">
              <h3 className="text-lg font-bold text-gray-800 mb-3">વધારાની વિગત</h3>
              <p className="text-gray-700 bg-gray-50 p-4 rounded-lg">{bill.materialDetails}</p>
            </div>
          )}

          {/* Footer */}
          <div className="border-t-2 border-gray-300 pt-6 mt-8 text-center">
            <p className="text-gray-600 mb-2">આભાર, {companyInfo.name}</p>
            <p className="text-sm text-gray-500">બિલ પ્રિન્ટ તારીખ: {new Date().toLocaleDateString('gu-IN')}</p>
          </div>
        </div>
      </div>
    </div>
  );
}