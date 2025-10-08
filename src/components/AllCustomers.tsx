import React, { useState, useEffect } from 'react';
import { FileSpreadsheet, Download, Search, Users, IndianRupee, TrendingUp } from 'lucide-react';
import * as XLSX from 'xlsx';

interface CustomerData {
  partyName: string;
  siteName?: string;
  address?: string;
  contact?: string;
  totalBills: number;
  totalAmount: number;
  paidAmount: number;
  pendingAmount: number;
  lastBillDate: string;
  materialType?: string;
}

export default function AllCustomers() {
  const [customers, setCustomers] = useState<CustomerData[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'amount' | 'pending'>('name');

  useEffect(() => {
    loadCustomerData();
  }, []);

  const loadCustomerData = () => {
    const bills = JSON.parse(localStorage.getItem('rajKhodiyarBills') || '[]');
    const kapshiBills = JSON.parse(localStorage.getItem('rajKhodiyarKapshiBills') || '[]');

    const customerMap = new Map<string, CustomerData>();

    // Process sand bills
    bills.forEach((bill: any) => {
      const key = bill.partyName;
      if (!customerMap.has(key)) {
        customerMap.set(key, {
          partyName: bill.partyName,
          siteName: bill.siteName,
          address: '',
          contact: bill.partyContact || '',
          totalBills: 0,
          totalAmount: 0,
          paidAmount: 0,
          pendingAmount: 0,
          lastBillDate: bill.date,
          materialType: 'રેતી'
        });
      }

      const customer = customerMap.get(key)!;
      customer.totalBills++;
      customer.totalAmount += bill.totalAmount;
      customer.paidAmount += bill.paidAmount;
      customer.pendingAmount += (bill.totalAmount - bill.paidAmount);

      if (new Date(bill.date) > new Date(customer.lastBillDate)) {
        customer.lastBillDate = bill.date;
      }
    });

    // Process kapshi bills
    kapshiBills.forEach((bill: any) => {
      const key = bill.partyName;
      if (!customerMap.has(key)) {
        customerMap.set(key, {
          partyName: bill.partyName,
          siteName: '',
          address: bill.address,
          contact: '',
          totalBills: 0,
          totalAmount: 0,
          paidAmount: 0,
          pendingAmount: 0,
          lastBillDate: bill.date,
          materialType: 'કપશી'
        });
      }

      const customer = customerMap.get(key)!;
      customer.totalBills++;
      customer.totalAmount += bill.totalAmount;
      customer.paidAmount += bill.paidAmount;
      customer.pendingAmount += (bill.totalAmount - bill.paidAmount);

      if (new Date(bill.date) > new Date(customer.lastBillDate)) {
        customer.lastBillDate = bill.date;
      }
    });

    setCustomers(Array.from(customerMap.values()));
  };

  const filteredCustomers = customers
    .filter(customer =>
      customer.partyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (customer.siteName && customer.siteName.toLowerCase().includes(searchTerm.toLowerCase()))
    )
    .sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.partyName.localeCompare(b.partyName, 'gu');
        case 'amount':
          return b.totalAmount - a.totalAmount;
        case 'pending':
          return b.pendingAmount - a.pendingAmount;
        default:
          return 0;
      }
    });

  const generateExcel = () => {
    const workbook = XLSX.utils.book_new();

    // Company Info
    const companyInfo = JSON.parse(localStorage.getItem('rajKhodiyarCompanyInfo') || '{}');

    // Create data array with proper formatting
    const data: any[] = [];

    // Header rows with large font
    data.push(['રાજ ખોડિયાર મેટલ']);
    data.push(['કસ્ટમર રિપોર્ટ']);
    data.push(['']);

    // Company details
    data.push(['માલિક:', companyInfo.owners ? companyInfo.owners.join(', ') : 'Deep Bhai Rathod, Vimal Bhai Rathod']);
    data.push(['GST નંબર:', companyInfo.gstNumber || '24A5RB76HNVP1Z']);
    data.push(['મોબાઇલ:', companyInfo.mobile || '9737468847']);
    data.push(['સ્થળ:', companyInfo.location || 'Sayla Paliyad Road']);
    data.push(['તારીખ:', new Date().toLocaleDateString('gu-IN')]);
    data.push(['']);

    // Summary
    const totalAmount = customers.reduce((sum, c) => sum + c.totalAmount, 0);
    const totalPaid = customers.reduce((sum, c) => sum + c.paidAmount, 0);
    const totalPending = customers.reduce((sum, c) => sum + c.pendingAmount, 0);

    data.push(['કુલ કસ્ટમર:', customers.length]);
    data.push(['કુલ રકમ:', `₹${totalAmount.toFixed(2)}`]);
    data.push(['પેઇડ રકમ:', `₹${totalPaid.toFixed(2)}`]);
    data.push(['બકાયા રકમ:', `₹${totalPending.toFixed(2)}`]);
    data.push(['']);

    // Table headers
    data.push([
      'પાર્ટી નામ',
      'સાઇટ/સરનામું',
      'મોબાઇલ',
      'કુલ બિલ્સ',
      'કુલ રકમ',
      'પેઇડ રકમ',
      'બકાયા રકમ',
      'છેલ્લું બિલ',
      'મટેરિયલ'
    ]);

    // Customer data
    filteredCustomers.forEach(customer => {
      data.push([
        customer.partyName,
        customer.siteName || customer.address || '-',
        customer.contact || '-',
        customer.totalBills,
        customer.totalAmount.toFixed(2),
        customer.paidAmount.toFixed(2),
        customer.pendingAmount.toFixed(2),
        new Date(customer.lastBillDate).toLocaleDateString('gu-IN'),
        customer.materialType || '-'
      ]);
    });

    const worksheet = XLSX.utils.aoa_to_sheet(data);

    // Set column widths
    worksheet['!cols'] = [
      { wch: 25 }, // પાર્ટી નામ
      { wch: 25 }, // સાઇટ/સરનામું
      { wch: 15 }, // મોબાઇલ
      { wch: 12 }, // કુલ બિલ્સ
      { wch: 15 }, // કુલ રકમ
      { wch: 15 }, // પેઇડ રકમ
      { wch: 15 }, // બકાયા રકમ
      { wch: 15 }, // છેલ્લું બિલ
      { wch: 12 }  // મટેરિયલ
    ];

    // Styling
    const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1');

    for (let R = range.s.r; R <= range.e.r; ++R) {
      for (let C = range.s.c; C <= range.e.c; ++C) {
        const cellAddress = XLSX.utils.encode_cell({ r: R, c: C });
        if (!worksheet[cellAddress]) continue;

        // Title rows (0-1) - Large bold font
        if (R === 0 || R === 1) {
          worksheet[cellAddress].s = {
            font: { bold: true, sz: 18 },
            alignment: { horizontal: 'center', vertical: 'center' }
          };
        }
        // Company details (3-7)
        else if (R >= 3 && R <= 7) {
          worksheet[cellAddress].s = {
            font: { bold: C === 0, sz: 12 },
            alignment: { horizontal: C === 0 ? 'right' : 'left' }
          };
        }
        // Summary (9-12)
        else if (R >= 9 && R <= 12) {
          worksheet[cellAddress].s = {
            font: { bold: true, sz: 12 },
            alignment: { horizontal: C === 0 ? 'right' : 'left' }
          };
        }
        // Table header
        else if (R === 14) {
          worksheet[cellAddress].s = {
            font: { bold: true, sz: 12 },
            fill: { fgColor: { rgb: 'CCCCCC' } },
            alignment: { horizontal: 'center', vertical: 'center' },
            border: {
              top: { style: 'thin' },
              bottom: { style: 'thin' },
              left: { style: 'thin' },
              right: { style: 'thin' }
            }
          };
        }
        // Data rows
        else if (R > 14) {
          worksheet[cellAddress].s = {
            font: { sz: 11 },
            alignment: { horizontal: C > 2 ? 'right' : 'left' },
            border: {
              top: { style: 'thin' },
              bottom: { style: 'thin' },
              left: { style: 'thin' },
              right: { style: 'thin' }
            }
          };
        }
      }
    }

    // Merge cells for title
    worksheet['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 8 } }, // Title
      { s: { r: 1, c: 0 }, e: { r: 1, c: 8 } }  // Subtitle
    ];

    XLSX.utils.book_append_sheet(workbook, worksheet, 'કસ્ટમર રિપોર્ટ');

    const fileName = `RKM_Customers_${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(workbook, fileName);
  };

  const totalStats = {
    totalCustomers: customers.length,
    totalAmount: customers.reduce((sum, c) => sum + c.totalAmount, 0),
    totalPaid: customers.reduce((sum, c) => sum + c.paidAmount, 0),
    totalPending: customers.reduce((sum, c) => sum + c.pendingAmount, 0)
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg shadow-lg p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <Users className="w-7 h-7" />
              તમામ કસ્ટમર
            </h2>
            <p className="text-blue-100 mt-1">સંપૂર્ણ કસ્ટમર રિપોર્ટ અને વિશ્લેષણ</p>
          </div>
          <button
            onClick={generateExcel}
            className="bg-white text-blue-600 hover:bg-blue-50 px-6 py-3 rounded-lg font-bold flex items-center gap-2 transition-colors shadow-lg"
          >
            <FileSpreadsheet className="w-5 h-5" />
            Excel ડાઉનલોડ
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow-lg p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">કુલ કસ્ટમર</p>
              <p className="text-2xl font-bold text-gray-900">{totalStats.totalCustomers}</p>
            </div>
            <div className="bg-blue-100 p-3 rounded-full">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">કુલ રકમ</p>
              <p className="text-2xl font-bold text-gray-900">₹{totalStats.totalAmount.toFixed(2)}</p>
            </div>
            <div className="bg-blue-100 p-3 rounded-full">
              <IndianRupee className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">પેઇડ રકમ</p>
              <p className="text-2xl font-bold text-green-600">₹{totalStats.totalPaid.toFixed(2)}</p>
            </div>
            <div className="bg-green-100 p-3 rounded-full">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">બકાયા રકમ</p>
              <p className="text-2xl font-bold text-red-600">₹{totalStats.totalPending.toFixed(2)}</p>
            </div>
            <div className="bg-red-100 p-3 rounded-full">
              <IndianRupee className="w-6 h-6 text-red-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="bg-white rounded-lg shadow-lg p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="કસ્ટમર શોધો..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="name">નામ મુજબ</option>
            <option value="amount">રકમ મુજબ</option>
            <option value="pending">બકાયા મુજબ</option>
          </select>
        </div>
      </div>

      {/* Desktop Table */}
      <div className="hidden lg:block bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">પાર્ટી નામ</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">સાઇટ/સરનામું</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">કુલ બિલ્સ</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">કુલ રકમ</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">પેઇડ</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">બકાયા</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">છેલ્લું બિલ</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredCustomers.map((customer, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{customer.partyName}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{customer.siteName || customer.address || '-'}</td>
                  <td className="px-6 py-4 text-sm text-gray-900">{customer.totalBills}</td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">₹{customer.totalAmount.toFixed(2)}</td>
                  <td className="px-6 py-4 text-sm text-green-600">₹{customer.paidAmount.toFixed(2)}</td>
                  <td className="px-6 py-4 text-sm text-red-600">₹{customer.pendingAmount.toFixed(2)}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{new Date(customer.lastBillDate).toLocaleDateString('gu-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="lg:hidden space-y-4">
        {filteredCustomers.map((customer, index) => (
          <div key={index} className="bg-white rounded-lg shadow-lg p-4 space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-bold text-gray-900">{customer.partyName}</p>
                <p className="text-sm text-gray-600">{customer.siteName || customer.address || '-'}</p>
              </div>
              <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2 py-1 rounded">
                {customer.totalBills} બિલ્સ
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-gray-500">કુલ રકમ</p>
                <p className="font-bold text-gray-900">₹{customer.totalAmount.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-gray-500">પેઇડ</p>
                <p className="font-bold text-green-600">₹{customer.paidAmount.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-gray-500">બકાયા</p>
                <p className="font-bold text-red-600">₹{customer.pendingAmount.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-gray-500">છેલ્લું બિલ</p>
                <p className="font-medium text-gray-900">{new Date(customer.lastBillDate).toLocaleDateString('gu-IN')}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredCustomers.length === 0 && (
        <div className="bg-white rounded-lg shadow-lg p-12 text-center">
          <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">કોઈ કસ્ટમર મળ્યા નથી</p>
        </div>
      )}
    </div>
  );
}
