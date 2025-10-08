import type { KapshiBillData, CompanyInfo } from '../types';

export function generateKapshiPDF(bill: KapshiBillData, companyInfo: CompanyInfo) {
  // Create a new window for printing
  const printWindow = window.open('', '_blank');
  
  if (!printWindow) {
    alert('પોપ-અપ બ્લોક થઈ ગયું છે. કૃપા કરીને પોપ-અપ અનુમતિ આપો.');
    return;
  }

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="gu">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>કપશી બિલ - ${bill.billNumber}</title>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Gujarati:wght@400;500;700&display=swap');
        
        body {
          font-family: 'Noto Sans Gujarati', Arial, sans-serif;
          font-size: 14px;
          line-height: 1.6;
          color: #333;
          margin: 0;
          padding: 20px;
        }
        
        .container {
          max-width: 800px;
          margin: 0 auto;
          background: white;
        }
        
        .header {
          text-align: center;
          border-bottom: 2px solid #333;
          padding-bottom: 20px;
          margin-bottom: 20px;
        }
        
        .header h1 {
          font-size: 28px;
          margin: 0 0 10px 0;
          color: #1e40af;
        }
        
        .header p {
          margin: 5px 0;
          color: #666;
        }
        
        .bill-details {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 40px;
          margin-bottom: 30px;
        }
        
        .section {
          margin-bottom: 20px;
        }
        
        .section h3 {
          font-size: 18px;
          margin-bottom: 10px;
          color: #1e40af;
          border-bottom: 1px solid #ddd;
          padding-bottom: 5px;
        }
        
        .info-item {
          margin-bottom: 8px;
        }
        
        .info-item strong {
          font-weight: 500;
        }
        
        .table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 20px;
        }
        
        .table th,
        .table td {
          border: 1px solid #ddd;
          padding: 12px;
          text-align: left;
        }
        
        .table th {
          background-color: #f8f9fa;
          font-weight: 500;
        }
        
        .table .text-right {
          text-align: right;
        }
        
        .table .highlight {
          background-color: #fff3cd;
          font-weight: 500;
        }
        
        .payment-status {
          background-color: #f8f9fa;
          padding: 20px;
          border-radius: 8px;
          margin-bottom: 20px;
        }
        
        .payment-grid {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          gap: 20px;
          text-align: center;
        }
        
        .payment-item h4 {
          margin: 0 0 5px 0;
          font-size: 12px;
          color: #666;
          text-transform: uppercase;
        }
        
        .payment-item p {
          margin: 0;
          font-size: 18px;
          font-weight: 700;
        }
        
        .payment-item.total p {
          color: #1e40af;
        }
        
        .payment-item.paid p {
          color: #16a34a;
        }
        
        .payment-item.pending p {
          color: #dc2626;
        }
        
        .footer {
          border-top: 2px solid #333;
          padding-top: 20px;
          margin-top: 40px;
          text-align: center;
        }
        
        .footer p {
          margin: 5px 0;
          color: #666;
        }
        
        @media print {
          body {
            padding: 0;
            font-size: 12px;
          }
          
          .header h1 {
            font-size: 24px;
          }
          
          .bill-details {
            grid-template-columns: 1fr 1fr;
            gap: 20px;
          }
          
          .payment-grid {
            grid-template-columns: 1fr 1fr 1fr;
          }
        }
      </style>
    </head>
    <body>
      <div class="container">
        <!-- Header -->
        <div class="header">
          <h1>${companyInfo.name}</h1>
          <p>માલિકો: ${companyInfo.owners.join(', ')}</p>
          <p>મેનેજર: ${companyInfo.manager}</p>
          <p>મોબાઇલ: ${companyInfo.mobile}</p>
          <p>સ્થાન: ${companyInfo.location}</p>
          <p>GST નંબર: ${companyInfo.gstNumber}</p>
        </div>

        <!-- Bill Details -->
        <div class="bill-details">
          <div class="section">
            <h3>કપશી બિલ વિગતો</h3>
            <div class="info-item"><strong>બિલ નંબર:</strong> ${bill.billNumber}</div>
            <div class="info-item"><strong>તારીખ:</strong> ${new Date(bill.date).toLocaleDateString('gu-IN')}</div>
            <div class="info-item"><strong>મળા:</strong> ${bill.mala}</div>
            <div class="info-item"><strong>ભાવ પર ટન:</strong> ₹${bill.pricePerTon}</div>
          </div>
          <div class="section">
            <h3>પાર્ટી વિગતો</h3>
            <div class="info-item"><strong>પાર્ટીનું નામ:</strong> ${bill.partyName}</div>
            <div class="info-item"><strong>સરનામું:</strong> ${bill.address}</div>
            <div class="info-item"><strong>માપા:</strong> ${bill.mapa} brass</div>
          </div>
        </div>

        <!-- Royalty & Vehicle Details -->
        <div class="section">
          <h3>રોયલ્ટી અને વાહન વિગતો</h3>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
            <div>
              <div class="info-item"><strong>રોયલ્ટી નંબર:</strong> ${bill.royaltyNumber}</div>
              <div class="info-item"><strong>રોયલ્ટી ટન:</strong> ${bill.royaltyTons.toFixed(3)} ટન</div>
            </div>
            <div>
              <div class="info-item"><strong>વાહન નંબર:</strong> ${bill.vehicleNumber}</div>
            </div>
          </div>
        </div>

        <!-- Weight Details Table -->
        <table class="table">
          <thead>
            <tr>
              <th>વર્ણન</th>
              <th class="text-right">વજન (kg)</th>
              <th class="text-right">વજન (ટન)</th>
              <th class="text-right">ભાવ (₹/ટન)</th>
              <th class="text-right">કુલ (₹)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>ભરેલ વજન</td>
              <td class="text-right">${(bill.loadedWeight * 1000).toFixed(0)}</td>
              <td class="text-right">${bill.loadedWeight.toFixed(3)}</td>
              <td class="text-right">-</td>
              <td class="text-right">-</td>
            </tr>
            <tr>
              <td>ખાલી વજન</td>
              <td class="text-right">${(bill.emptyWeight * 1000).toFixed(0)}</td>
              <td class="text-right">${bill.emptyWeight.toFixed(3)}</td>
              <td class="text-right">-</td>
              <td class="text-right">-</td>
            </tr>
            <tr class="highlight">
              <td><strong>નેટ વજન (${bill.mala})</strong></td>
              <td class="text-right"><strong>${(bill.netWeight * 1000).toFixed(0)}</strong></td>
              <td class="text-right"><strong>${bill.netWeight.toFixed(3)}</strong></td>
              <td class="text-right"><strong>₹${bill.pricePerTon}</strong></td>
              <td class="text-right"><strong>₹${bill.totalAmount.toFixed(2)}</strong></td>
            </tr>
          </tbody>
        </table>

        <!-- Payment Status -->
        <div class="section">
          <h3>પેમેન્ટ સ્થિતિ</h3>
          <div class="payment-status">
            <div class="payment-grid">
              <div class="payment-item total">
                <h4>કુલ રકમ</h4>
                <p>₹${bill.totalAmount.toFixed(2)}</p>
              </div>
              <div class="payment-item paid">
                <h4>પેઇડ રકમ</h4>
                <p>₹${bill.paidAmount.toFixed(2)}</p>
              </div>
              <div class="payment-item pending">
                <h4>બકાયા રકમ</h4>
                <p>₹${(bill.totalAmount - bill.paidAmount).toFixed(2)}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="footer">
          <p>આભાર, ${companyInfo.name}</p>
          <p style="font-size: 12px;">કપશી બિલ પ્રિન્ટ તારીખ: ${new Date().toLocaleDateString('gu-IN')}</p>
        </div>
      </div>
    </body>
    </html>
  `;

  printWindow.document.write(htmlContent);
  printWindow.document.close();
  
  // Wait for content to load, then focus and print
  printWindow.onload = function() {
    printWindow.focus();
    printWindow.print();
  };
}