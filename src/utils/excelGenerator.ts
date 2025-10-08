import * as XLSX from 'xlsx';
import type { BillData } from '../types';

export function generateExcelSheet(bills: BillData[]) {
  // Prepare data for Excel
  const excelData = bills.map((bill, index) => ({
    'ક્રમ': index + 1,
    'બિલ નંબર': bill.billNumber,
    'તારીખ': new Date(bill.date).toLocaleDateString('gu-IN'),
    'પાર્ટીનું નામ': bill.partyName,
    'સાઇટ': bill.siteName,
    'ગાડીનો નંબર': bill.vehicleNumber,
    'ડ્રાઇવર': bill.driverName,
    'મટેરિયલ': bill.materialType,
    'ભરેલ વજન (ટન)': bill.loadedWeight.toFixed(3),
    'ખાલી વજન (ટન)': bill.emptyWeight.toFixed(3),
    'નેટ વજન (ટન)': bill.netWeight.toFixed(3),
    'ભાવ (₹/ટન)': bill.pricePerTon,
    'કુલ રકમ (₹)': bill.totalAmount.toFixed(2),
    'પેઇડ રકમ (₹)': bill.paidAmount.toFixed(2),
    'બકાયા રકમ (₹)': (bill.totalAmount - bill.paidAmount).toFixed(2),
    'પેમેન્ટ સ્થિતિ': bill.paymentStatus === 'paid' ? 'પેઇડ' : 
                      bill.paymentStatus === 'partial' ? 'અર્ધ પેમેન્ટ' : 'બકાયા',
    'મટેરિયલ વિગત': bill.materialDetails || '',
    'બનાવ્યાની તારીખ': new Date(bill.createdAt).toLocaleDateString('gu-IN')
  }));

  // Create workbook and worksheet
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(excelData);

  // Set column widths
  const colWidths = [
    { wch: 5 },   // ક્રમ
    { wch: 12 },  // બિલ નંબર
    { wch: 12 },  // તારીખ
    { wch: 20 },  // પાર્ટીનું નામ
    { wch: 15 },  // સાઇટ
    { wch: 15 },  // ગાડીનો નંબર
    { wch: 15 },  // ડ્રાઇવર
    { wch: 12 },  // મટેરિયલ
    { wch: 15 },  // ભરેલ વજન
    { wch: 15 },  // ખાલી વજન
    { wch: 15 },  // નેટ વજન
    { wch: 12 },  // ભાવ
    { wch: 15 },  // કુલ રકમ
    { wch: 15 },  // પેઇડ રકમ
    { wch: 15 },  // બકાયા રકમ
    { wch: 15 },  // પેમેન્ટ સ્થિતિ
    { wch: 25 },  // મટેરિયલ વિગત
    { wch: 15 }   // બનાવ્યાની તારીખ
  ];
  ws['!cols'] = colWidths;

  // Add worksheet to workbook
  XLSX.utils.book_append_sheet(wb, ws, 'બિલિંગ ડેટા');

  // Generate filename with current date
  const currentDate = new Date().toLocaleDateString('gu-IN').replace(/\//g, '-');
  const filename = `Raj_Khodiyar_Metal_Bills_${currentDate}.xlsx`;

  // Download the file
  XLSX.writeFile(wb, filename);
}

export function generateSummaryExcel(bills: BillData[]) {
  // Summary data
  const totalAmount = bills.reduce((sum, bill) => sum + bill.totalAmount, 0);
  const paidAmount = bills.reduce((sum, bill) => sum + bill.paidAmount, 0);
  const pendingAmount = totalAmount - paidAmount;
  
  const summaryData = [
    { 'વિગત': 'કુલ બિલ્સ', 'મૂલ્ય': bills.length },
    { 'વિગત': 'કુલ રકમ (₹)', 'મૂલ્ય': totalAmount.toFixed(2) },
    { 'વિગત': 'પેઇડ રકમ (₹)', 'મૂલ્ય': paidAmount.toFixed(2) },
    { 'વિગત': 'બકાયા રકમ (₹)', 'મૂલ્ય': pendingAmount.toFixed(2) },
    { 'વિગત': '', 'મૂલ્ય': '' },
    { 'વિગત': 'પેમેન્ટ સ્થિતિ વિભાજન:', 'મૂલ્ય': '' },
    { 'વિગત': 'પેઇડ બિલ્સ', 'મૂલ્ય': bills.filter(b => b.paymentStatus === 'paid').length },
    { 'વિગત': 'અર્ધ પેમેન્ટ બિલ્સ', 'મૂલ્ય': bills.filter(b => b.paymentStatus === 'partial').length },
    { 'વિગત': 'બકાયા બિલ્સ', 'મૂલ્ય': bills.filter(b => b.paymentStatus === 'pending').length }
  ];

  // Party-wise summary
  const partyWise = bills.reduce((acc, bill) => {
    if (!acc[bill.partyName]) {
      acc[bill.partyName] = { count: 0, total: 0, paid: 0 };
    }
    acc[bill.partyName].count++;
    acc[bill.partyName].total += bill.totalAmount;
    acc[bill.partyName].paid += bill.paidAmount;
    return acc;
  }, {} as Record<string, { count: number; total: number; paid: number }>);

  const partyData = Object.entries(partyWise).map(([party, data]) => ({
    'પાર્ટીનું નામ': party,
    'કુલ બિલ્સ': data.count,
    'કુલ રકમ (₹)': data.total.toFixed(2),
    'પેઇડ રકમ (₹)': data.paid.toFixed(2),
    'બકાયા રકમ (₹)': (data.total - data.paid).toFixed(2)
  }));

  // Create workbook
  const wb = XLSX.utils.book_new();
  
  // Add summary sheet
  const summaryWs = XLSX.utils.json_to_sheet(summaryData);
  summaryWs['!cols'] = [{ wch: 25 }, { wch: 15 }];
  XLSX.utils.book_append_sheet(wb, summaryWs, 'સારાંશ');
  
  // Add party-wise sheet
  const partyWs = XLSX.utils.json_to_sheet(partyData);
  partyWs['!cols'] = [{ wch: 20 }, { wch: 12 }, { wch: 15 }, { wch: 15 }, { wch: 15 }];
  XLSX.utils.book_append_sheet(wb, partyWs, 'પાર્ટી મુજબ');

  // Add detailed bills sheet
  const billsData = bills.map((bill, index) => ({
    'ક્રમ': index + 1,
    'બિલ નંબર': bill.billNumber,
    'તારીખ': new Date(bill.date).toLocaleDateString('gu-IN'),
    'પાર્ટીનું નામ': bill.partyName,
    'સાઇટ': bill.siteName,
    'મટેરિયલ': bill.materialType,
    'નેટ વજન (ટન)': bill.netWeight.toFixed(3),
    'કુલ રકમ (₹)': bill.totalAmount.toFixed(2),
    'પેઇડ રકમ (₹)': bill.paidAmount.toFixed(2),
    'બકાયા રકમ (₹)': (bill.totalAmount - bill.paidAmount).toFixed(2),
    'સ્થિતિ': bill.paymentStatus === 'paid' ? 'પેઇડ' : 
              bill.paymentStatus === 'partial' ? 'અર્ધ પેમેન્ટ' : 'બકાયા'
  }));
  
  const billsWs = XLSX.utils.json_to_sheet(billsData);
  billsWs['!cols'] = [
    { wch: 5 }, { wch: 12 }, { wch: 12 }, { wch: 20 }, { wch: 15 },
    { wch: 12 }, { wch: 15 }, { wch: 15 }, { wch: 15 }, { wch: 15 }, { wch: 15 }
  ];
  XLSX.utils.book_append_sheet(wb, billsWs, 'વિગતવાર બિલ્સ');

  // Generate filename
  const currentDate = new Date().toLocaleDateString('gu-IN').replace(/\//g, '-');
  const filename = `Raj_Khodiyar_Metal_Summary_${currentDate}.xlsx`;

  // Download the file
  XLSX.writeFile(wb, filename);
}