import * as XLSX from 'xlsx';
import type { Customer, MaterialSale } from '../types';

export function generateCustomerExcel(customers: Customer[]) {
  // Prepare data for Excel
  const excelData = customers.map((customer, index) => ({
    'ક્રમ': index + 1,
    'કસ્ટમરનું નામ': customer.name,
    'મોબાઇલ': customer.mobile,
    'સરનામું': customer.address,
    'GST નંબર': customer.gstNumber || '',
    'ઇમેઇલ': customer.email || '',
    'કુલ ખરીદી (₹)': customer.totalPurchases.toFixed(2),
    'પેઇડ રકમ (₹)': customer.totalPaid.toFixed(2),
    'બકાયા રકમ (₹)': customer.pendingAmount.toFixed(2),
    'છેલ્લી ખરીદી': customer.lastPurchaseDate 
      ? new Date(customer.lastPurchaseDate).toLocaleDateString('gu-IN')
      : 'કોઈ ખરીદી નથી',
    'બનાવ્યાની તારીખ': new Date(customer.createdAt).toLocaleDateString('gu-IN')
  }));

  // Create workbook and worksheet
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(excelData);

  // Set column widths
  const colWidths = [
    { wch: 5 },   // ક્રમ
    { wch: 20 },  // કસ્ટમરનું નામ
    { wch: 15 },  // મોબાઇલ
    { wch: 30 },  // સરનામું
    { wch: 18 },  // GST નંબર
    { wch: 25 },  // ઇમેઇલ
    { wch: 15 },  // કુલ ખરીદી
    { wch: 15 },  // પેઇડ રકમ
    { wch: 15 },  // બકાયા રકમ
    { wch: 15 },  // છેલ્લી ખરીદી
    { wch: 15 }   // બનાવ્યાની તારીખ
  ];
  ws['!cols'] = colWidths;

  // Add worksheet to workbook
  XLSX.utils.book_append_sheet(wb, ws, 'કસ્ટમર ડેટા');

  // Generate filename with current date
  const currentDate = new Date().toLocaleDateString('gu-IN').replace(/\//g, '-');
  const filename = `Raj_Khodiyar_Metal_Customers_${currentDate}.xlsx`;

  // Download the file
  XLSX.writeFile(wb, filename);
}

export function generateSalesExcel(sales: MaterialSale[]) {
  // Prepare data for Excel
  const excelData = sales.map((sale, index) => ({
    'ક્રમ': index + 1,
    'તારીખ': new Date(sale.date).toLocaleDateString('gu-IN'),
    'કસ્ટમર': sale.customerName,
    'મટેરિયલ': sale.materialType,
    'જથ્થો': sale.quantity,
    'એકમ': sale.unit === 'ton' ? 'ટન' : sale.unit === 'brass' ? 'બ્રાસ' : 'કિલો',
    'ભાવ પ્રતિ એકમ (₹)': sale.pricePerUnit,
    'કુલ રકમ (₹)': sale.totalAmount.toFixed(2),
    'પેઇડ રકમ (₹)': sale.paidAmount.toFixed(2),
    'બકાયા રકમ (₹)': (sale.totalAmount - sale.paidAmount).toFixed(2),
    'પેમેન્ટ સ્થિતિ': sale.paymentStatus === 'paid' ? 'પેઇડ' : 
                      sale.paymentStatus === 'partial' ? 'અર્ધ પેમેન્ટ' : 'બકાયા',
    'વિગત': sale.description || '',
    'બનાવ્યાની તારીખ': new Date(sale.createdAt).toLocaleDateString('gu-IN')
  }));

  // Create workbook and worksheet
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(excelData);

  // Set column widths
  const colWidths = [
    { wch: 5 },   // ક્રમ
    { wch: 12 },  // તારીખ
    { wch: 20 },  // કસ્ટમર
    { wch: 15 },  // મટેરિયલ
    { wch: 10 },  // જથ્થો
    { wch: 8 },   // એકમ
    { wch: 15 },  // ભાવ પ્રતિ એકમ
    { wch: 15 },  // કુલ રકમ
    { wch: 15 },  // પેઇડ રકમ
    { wch: 15 },  // બકાયા રકમ
    { wch: 15 },  // પેમેન્ટ સ્થિતિ
    { wch: 25 },  // વિગત
    { wch: 15 }   // બનાવ્યાની તારીખ
  ];
  ws['!cols'] = colWidths;

  // Add worksheet to workbook
  XLSX.utils.book_append_sheet(wb, ws, 'સેલ્સ ડેટા');

  // Generate filename with current date
  const currentDate = new Date().toLocaleDateString('gu-IN').replace(/\//g, '-');
  const filename = `Raj_Khodiyar_Metal_Sales_${currentDate}.xlsx`;

  // Download the file
  XLSX.writeFile(wb, filename);
}