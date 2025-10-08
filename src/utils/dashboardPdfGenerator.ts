import jsPDF from 'jspdf';
import 'jspdf-autotable';
import type { BillData, CompanyInfo } from '../types';

// Extend jsPDF type to include autoTable
declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
  }
}

export function generateDashboardPDF(bills: BillData[], companyInfo: CompanyInfo) {
  const doc = new jsPDF();
  
  // Set font for Gujarati support (fallback to default)
  doc.setFont('helvetica');
  
  // Header
  doc.setFontSize(20);
  doc.text(companyInfo.name, 105, 20, { align: 'center' });
  
  doc.setFontSize(12);
  doc.text(`Owners: ${companyInfo.owners.join(', ')}`, 105, 30, { align: 'center' });
  doc.text(`Manager: ${companyInfo.manager}`, 105, 37, { align: 'center' });
  doc.text(`Mobile: ${companyInfo.mobile}`, 105, 44, { align: 'center' });
  doc.text(`Location: ${companyInfo.location}`, 105, 51, { align: 'center' });
  doc.text(`GST: ${companyInfo.gstNumber}`, 105, 58, { align: 'center' });
  
  // Summary section
  const totalAmount = bills.reduce((sum, bill) => sum + bill.totalAmount, 0);
  const paidAmount = bills.reduce((sum, bill) => sum + bill.paidAmount, 0);
  const pendingAmount = totalAmount - paidAmount;
  
  doc.setFontSize(14);
  doc.text('Billing Summary', 20, 75);
  
  doc.setFontSize(10);
  doc.text(`Total Bills: ${bills.length}`, 20, 85);
  doc.text(`Total Amount: Rs. ${totalAmount.toFixed(2)}`, 20, 92);
  doc.text(`Paid Amount: Rs. ${paidAmount.toFixed(2)}`, 20, 99);
  doc.text(`Pending Amount: Rs. ${pendingAmount.toFixed(2)}`, 20, 106);
  
  // Bills table
  const tableData = bills.map((bill, index) => [
    index + 1,
    bill.billNumber,
    new Date(bill.date).toLocaleDateString(),
    bill.partyName,
    bill.siteName,
    bill.materialType,
    bill.netWeight.toFixed(2),
    `Rs. ${bill.totalAmount.toFixed(2)}`,
    `Rs. ${bill.paidAmount.toFixed(2)}`,
    `Rs. ${(bill.totalAmount - bill.paidAmount).toFixed(2)}`,
    bill.paymentStatus === 'paid' ? 'Paid' : 
    bill.paymentStatus === 'partial' ? 'Partial' : 'Pending'
  ]);
  
  doc.autoTable({
    head: [['Sr.', 'Bill No.', 'Date', 'Party', 'Site', 'Material', 'Weight(T)', 'Total', 'Paid', 'Pending', 'Status']],
    body: tableData,
    startY: 115,
    styles: {
      fontSize: 8,
      cellPadding: 2
    },
    headStyles: {
      fillColor: [59, 130, 246],
      textColor: 255,
      fontSize: 8
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252]
    },
    columnStyles: {
      0: { cellWidth: 15 },
      1: { cellWidth: 20 },
      2: { cellWidth: 20 },
      3: { cellWidth: 25 },
      4: { cellWidth: 20 },
      5: { cellWidth: 20 },
      6: { cellWidth: 18 },
      7: { cellWidth: 22 },
      8: { cellWidth: 22 },
      9: { cellWidth: 22 },
      10: { cellWidth: 18 }
    }
  });
  
  // Footer
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.text(
      `Generated on: ${new Date().toLocaleDateString()} | Page ${i} of ${pageCount}`,
      105,
      doc.internal.pageSize.height - 10,
      { align: 'center' }
    );
  }
  
  // Generate filename
  const currentDate = new Date().toLocaleDateString().replace(/\//g, '-');
  const filename = `Raj_Khodiyar_Metal_Dashboard_${currentDate}.pdf`;
  
  // Download the PDF
  doc.save(filename);
}

export function generatePartyWisePDF(bills: BillData[], companyInfo: CompanyInfo) {
  const doc = new jsPDF();
  
  // Header
  doc.setFontSize(20);
  doc.text(companyInfo.name, 105, 20, { align: 'center' });
  doc.setFontSize(14);
  doc.text('Party-wise Summary Report', 105, 35, { align: 'center' });
  
  // Party-wise summary
  const partyWise = bills.reduce((acc, bill) => {
    if (!acc[bill.partyName]) {
      acc[bill.partyName] = { count: 0, total: 0, paid: 0, pending: 0 };
    }
    acc[bill.partyName].count++;
    acc[bill.partyName].total += bill.totalAmount;
    acc[bill.partyName].paid += bill.paidAmount;
    acc[bill.partyName].pending += (bill.totalAmount - bill.paidAmount);
    return acc;
  }, {} as Record<string, { count: number; total: number; paid: number; pending: number }>);
  
  const partyData = Object.entries(partyWise).map(([party, data], index) => [
    index + 1,
    party,
    data.count,
    `Rs. ${data.total.toFixed(2)}`,
    `Rs. ${data.paid.toFixed(2)}`,
    `Rs. ${data.pending.toFixed(2)}`
  ]);
  
  doc.autoTable({
    head: [['Sr.', 'Party Name', 'Total Bills', 'Total Amount', 'Paid Amount', 'Pending Amount']],
    body: partyData,
    startY: 50,
    styles: {
      fontSize: 10,
      cellPadding: 3
    },
    headStyles: {
      fillColor: [59, 130, 246],
      textColor: 255
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252]
    }
  });
  
  // Footer
  doc.setFontSize(8);
  doc.text(
    `Generated on: ${new Date().toLocaleDateString()}`,
    105,
    doc.internal.pageSize.height - 10,
    { align: 'center' }
  );
  
  // Generate filename
  const currentDate = new Date().toLocaleDateString().replace(/\//g, '-');
  const filename = `Raj_Khodiyar_Metal_PartyWise_${currentDate}.pdf`;
  
  // Download the PDF
  doc.save(filename);
}