import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { CartingBhaduData, CompanyInfo } from '../types';

export function generateCartingSlip(carting: CartingBhaduData, companyInfo: CompanyInfo) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  doc.setFillColor(30, 64, 175);
  doc.rect(0, 0, pageWidth, 40, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.text(companyInfo.name, pageWidth / 2, 15, { align: 'center' });

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`${companyInfo.location} | Mobile: ${companyInfo.mobile}`, pageWidth / 2, 22, { align: 'center' });
  doc.text(`GST: ${companyInfo.gstNumber}`, pageWidth / 2, 28, { align: 'center' });
  doc.text(`Manager: ${companyInfo.manager}`, pageWidth / 2, 34, { align: 'center' });

  doc.setTextColor(0, 0, 0);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('CARTING BHADU SLIP', pageWidth / 2, 50, { align: 'center' });

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  const formattedDate = new Date(carting.date).toLocaleDateString('en-IN');
  doc.text(`Date: ${formattedDate}`, 14, 60);
  doc.text(`Slip ID: ${carting.id}`, pageWidth - 14, 60, { align: 'right' });

  autoTable(doc, {
    startY: 70,
    head: [['Detail', 'Information']],
    body: [
      ['Location', carting.location],
      ['Vehicle Number', carting.vehicleNumber],
      ['Driver Name', carting.driverName],
      ['Entry Date', new Date(carting.createdAt).toLocaleDateString('en-IN')]
    ],
    theme: 'grid',
    headStyles: { fillColor: [30, 64, 175], textColor: 255, fontSize: 11, fontStyle: 'bold' },
    bodyStyles: { fontSize: 10 },
    columnStyles: {
      0: { cellWidth: 60, fontStyle: 'bold' },
      1: { cellWidth: 'auto' }
    }
  });

  const startY = (doc as any).lastAutoTable.finalY + 10;

  doc.setFillColor(59, 130, 246);
  doc.rect(14, startY, pageWidth - 28, 8, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('KILOMETER CALCULATION', pageWidth / 2, startY + 5.5, { align: 'center' });

  autoTable(doc, {
    startY: startY + 10,
    head: [['Description', 'Value']],
    body: [
      ['Total Kilometers', `${carting.totalKilometers.toFixed(2)} KM`],
      ['Price per Kilometer', `₹${carting.pricePerKilometer.toFixed(2)}`],
      ['Total Kilometer Charge', `₹${carting.totalKilometerCharge.toFixed(2)}`]
    ],
    theme: 'striped',
    headStyles: { fillColor: [59, 130, 246], textColor: 255, fontSize: 10 },
    bodyStyles: { fontSize: 10 },
    columnStyles: {
      0: { cellWidth: 100, fontStyle: 'bold' },
      1: { cellWidth: 'auto', halign: 'right', fontStyle: 'bold' }
    }
  });

  const weightStartY = (doc as any).lastAutoTable.finalY + 10;

  doc.setFillColor(34, 197, 94);
  doc.rect(14, weightStartY, pageWidth - 28, 8, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('WEIGHT CALCULATION (KG TO TON)', pageWidth / 2, weightStartY + 5.5, { align: 'center' });

  autoTable(doc, {
    startY: weightStartY + 10,
    head: [['Description', 'Value']],
    body: [
      ['Loaded Vehicle (Mal Bharel)', `${carting.loadedVehicleKg.toFixed(2)} KG`],
      ['Empty Vehicle (Khali Vagan)', `${carting.emptyVehicleKg.toFixed(2)} KG`],
      ['Net Weight (KG)', `${carting.netWeightKg.toFixed(2)} KG`],
      ['Net Weight (TON)', `${carting.netWeightTon.toFixed(3)} TON`],
      ['Price per TON', `₹${carting.pricePerTon.toFixed(2)}`],
      ['Total TON Charge', `₹${carting.totalTonCharge.toFixed(2)}`]
    ],
    theme: 'striped',
    headStyles: { fillColor: [34, 197, 94], textColor: 255, fontSize: 10 },
    bodyStyles: { fontSize: 10 },
    columnStyles: {
      0: { cellWidth: 100, fontStyle: 'bold' },
      1: { cellWidth: 'auto', halign: 'right', fontStyle: 'bold' }
    }
  });

  const totalStartY = (doc as any).lastAutoTable.finalY + 10;

  doc.setFillColor(249, 115, 22);
  doc.rect(14, totalStartY, pageWidth - 28, 20, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('TOTAL CARTING BHADU', 20, totalStartY + 8);
  doc.setFontSize(18);
  doc.text(`₹${carting.totalCartingBhadu.toFixed(2)}`, pageWidth - 20, totalStartY + 8, { align: 'right' });

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`KM Charge: ₹${carting.totalKilometerCharge.toFixed(2)} + TON Charge: ₹${carting.totalTonCharge.toFixed(2)}`,
    pageWidth / 2, totalStartY + 15, { align: 'center' });

  const paymentStartY = totalStartY + 25;

  autoTable(doc, {
    startY: paymentStartY,
    head: [['Payment Status', 'Paid Amount', 'Pending Amount']],
    body: [[
      carting.paymentStatus.toUpperCase(),
      `₹${carting.paidAmount.toFixed(2)}`,
      `₹${(carting.totalCartingBhadu - carting.paidAmount).toFixed(2)}`
    ]],
    theme: 'grid',
    headStyles: {
      fillColor: carting.paymentStatus === 'paid' ? [34, 197, 94] : [249, 115, 22],
      textColor: 255,
      fontSize: 10,
      fontStyle: 'bold'
    },
    bodyStyles: { fontSize: 10, fontStyle: 'bold', halign: 'center' }
  });

  const footerY = doc.internal.pageSize.getHeight() - 20;
  doc.setFontSize(8);
  doc.setTextColor(100, 100, 100);
  doc.setFont('helvetica', 'italic');
  doc.text('This is a computer-generated slip and does not require a signature.', pageWidth / 2, footerY, { align: 'center' });
  doc.text(`Generated on: ${new Date().toLocaleString('en-IN')}`, pageWidth / 2, footerY + 5, { align: 'center' });

  return doc;
}

export function downloadCartingSlip(carting: CartingBhaduData, companyInfo: CompanyInfo) {
  const doc = generateCartingSlip(carting, companyInfo);
  doc.save(`Carting_Slip_${carting.vehicleNumber}_${carting.date}.pdf`);
}

export function printCartingSlip(carting: CartingBhaduData, companyInfo: CompanyInfo) {
  const doc = generateCartingSlip(carting, companyInfo);
  doc.autoPrint();
  window.open(doc.output('bloburl'), '_blank');
}