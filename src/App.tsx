import React, { useState, useEffect } from 'react';
import { FileText, Users, Settings, IndianRupee, Menu, X, Mountain, Waves, Truck } from 'lucide-react';
import CompanyInfoComponent from './components/CompanyInfo';
import SandBilling from './components/SandBilling';
import KapshiBilling from './components/KapshiBilling';
import Dashboard from './components/Dashboard';
import KapshiDashboard from './components/KapshiDashboard';
import AllCustomers from './components/AllCustomers';
import PaymentModal from './components/PaymentModal';
import KapshiPaymentModal from './components/KapshiPaymentModal';
import BillPrint from './components/BillPrint';
import KapshiBillPrint from './components/KapshiBillPrint';
import SalePaymentModal from './components/SalePaymentModal';
import EnhancedPWAInstall from './components/EnhancedPWAInstall';
import InstallButton from './components/InstallButton';
import OfflineIndicator from './components/OfflineIndicator';
import { generatePDF } from './utils/pdfGenerator';
import { generateKapshiPDF } from './utils/kapshiPdfGenerator';
import type { CompanyInfo, BillData, KapshiBillData, Payment, CartingBhaduData, CartingPayment, MaterialSale } from './types';
import CartingBhadu from './components/CartingBhadu';
import CartingDashboard from './components/CartingDashboard';

const companyInfo: CompanyInfo = {
  name: 'Raj Khodiyar Metal',
  logo: 'https://media-pnq1-1.cdn.whatsapp.net/v/t61.24694-24/518863149_1242576927554001_7656231565229538099_n.jpg?ccb=11-4&oh=01_Q5Aa2gE2pmKLOyvm8J0yL-C9TlV6Bo4bb2ILu76WgJXV07kXOw&oe=68DDD754&_nc_sid=5e03e0&_nc_cat=108',
  owners: ['Deep Bhai Rathod (Bhadiya Walal)', 'Vimal Bhai Rathod'],
  manager: 'Vimal Bhai Rathod',
  gstNumber: '24A5RB76HNVP1Z',
  mobile: '9737468847',
  location: 'Sayla Paliyad Road'
};

function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'billing' | 'kapshi-dashboard' | 'kapshi-billing' | 'kapshi-customers' | 'sand-customers' | 'all-customers' | 'company' | 'carting' | 'carting-dashboard'>('dashboard');
  const [bills, setBills] = useState<BillData[]>([]);
  const [kapshiBills, setKapshiBills] = useState<KapshiBillData[]>([]);
  const [sales, setSales] = useState<MaterialSale[]>([]);
  const [cartingData, setCartingData] = useState<CartingBhaduData[]>([]);
  const [editingCarting, setEditingCarting] = useState<CartingBhaduData | null>(null);
  const [editingBill, setEditingBill] = useState<BillData | null>(null);
  const [editingKapshiBill, setEditingKapshiBill] = useState<KapshiBillData | null>(null);
  const [selectedBill, setSelectedBill] = useState<BillData | null>(null);
  const [selectedKapshiBill, setSelectedKapshiBill] = useState<KapshiBillData | null>(null);
  const [selectedSale, setSelectedSale] = useState<MaterialSale | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showKapshiPaymentModal, setShowKapshiPaymentModal] = useState(false);
  const [showSalePaymentModal, setShowSalePaymentModal] = useState(false);
  const [showBillPrint, setShowBillPrint] = useState(false);
  const [showKapshiBillPrint, setShowKapshiBillPrint] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Load bills from localStorage
  useEffect(() => {
    const savedBills = localStorage.getItem('rajKhodiyarBills');
    if (savedBills) {
      setBills(JSON.parse(savedBills));
    }

    const savedKapshiBills = localStorage.getItem('rajKhodiyarKapshiBills');
    if (savedKapshiBills) {
      setKapshiBills(JSON.parse(savedKapshiBills));
    }

    const savedSales = localStorage.getItem('rajKhodiyarSales');
    if (savedSales) {
      setSales(JSON.parse(savedSales));
    }

    const savedCarting = localStorage.getItem('rajKhodiyarCarting');
    if (savedCarting) {
      setCartingData(JSON.parse(savedCarting));
    }
  }, []);

  // Save bills to localStorage
  const saveBills = (billsData: BillData[]) => {
    localStorage.setItem('rajKhodiyarBills', JSON.stringify(billsData));
    setBills(billsData);
  };
  
  const saveKapshiBills = (billsData: KapshiBillData[]) => {
    localStorage.setItem('rajKhodiyarKapshiBills', JSON.stringify(billsData));
    setKapshiBills(billsData);
  };
  
  const saveSales = (salesData: MaterialSale[]) => {
    localStorage.setItem('rajKhodiyarSales', JSON.stringify(salesData));
    setSales(salesData);
  };

  const saveCartingData = (data: CartingBhaduData[]) => {
    localStorage.setItem('rajKhodiyarCarting', JSON.stringify(data));
    setCartingData(data);
  };

  const handleSaveBill = (billData: BillData) => {
    if (editingBill) {
      const updatedBills = bills.map(bill => 
        bill.id === editingBill.id ? billData : bill
      );
      saveBills(updatedBills);
      setEditingBill(null);
    } else {
      saveBills([...bills, billData]);
    }
    setActiveTab('dashboard');
  };
  
  const handleSaveKapshiBill = (billData: KapshiBillData) => {
    if (editingKapshiBill) {
      const updatedBills = kapshiBills.map(bill => 
        bill.id === editingKapshiBill.id ? billData : bill
      );
      saveKapshiBills(updatedBills);
      setEditingKapshiBill(null);
    } else {
      saveKapshiBills([...kapshiBills, billData]);
    }
    setActiveTab('kapshi-dashboard');
  };

  const handleEditBill = (bill: BillData) => {
    setEditingBill(bill);
    setActiveTab('billing');
  };
  
  const handleEditKapshiBill = (bill: KapshiBillData) => {
    setEditingKapshiBill(bill);
    setActiveTab('kapshi-billing');
  };

  const handleDeleteBill = (billId: string) => {
    const updatedBills = bills.filter(bill => bill.id !== billId);
    saveBills(updatedBills);
  };
  
  const handleDeleteKapshiBill = (billId: string) => {
    const updatedBills = kapshiBills.filter(bill => bill.id !== billId);
    saveKapshiBills(updatedBills);
  };

  const handleViewBill = (bill: BillData) => {
    setSelectedBill(bill);
    setShowBillPrint(true);
  };

  const handleViewKapshiBill = (bill: KapshiBillData) => {
    setSelectedKapshiBill(bill);
    setShowKapshiBillPrint(true);
  };

  const handleDownloadPDF = (bill: BillData) => {
    generatePDF(bill, companyInfo);
  };

  const handleDownloadKapshiPDF = (bill: KapshiBillData) => {
    generateKapshiPDF(bill, companyInfo);
  };

  const handleSavePayment = (billId: string, paymentData: Omit<Payment, 'id'>) => {
    const updatedBills = bills.map(bill => {
      if (bill.id === billId) {
        const newPaidAmount = bill.paidAmount + paymentData.amount;
        const totalAmount = bill.totalAmount;
        
        let paymentStatus: 'pending' | 'partial' | 'paid' = 'pending';
        if (newPaidAmount >= totalAmount) {
          paymentStatus = 'paid';
        } else if (newPaidAmount > 0) {
          paymentStatus = 'partial';
        }

        return {
          ...bill,
          paidAmount: newPaidAmount,
          paymentStatus
        };
      }
      return bill;
    });
    
    saveBills(updatedBills);
    
    // Save payment record
    const payments = JSON.parse(localStorage.getItem('rajKhodiyarPayments') || '[]');
    const newPayment: Payment = {
      id: Date.now().toString(),
      ...paymentData
    };
    localStorage.setItem('rajKhodiyarPayments', JSON.stringify([...payments, newPayment]));
  };
  
  const handleSaveKapshiPayment = (billId: string, paymentData: Omit<Payment, 'id'>) => {
    const updatedBills = kapshiBills.map(bill => {
      if (bill.id === billId) {
        const newPaidAmount = bill.paidAmount + paymentData.amount;
        const totalAmount = bill.totalAmount;
        
        let paymentStatus: 'pending' | 'partial' | 'paid' = 'pending';
        if (newPaidAmount >= totalAmount) {
          paymentStatus = 'paid';
        } else if (newPaidAmount > 0) {
          paymentStatus = 'partial';
        }

        return {
          ...bill,
          paidAmount: newPaidAmount,
          paymentStatus
        };
      }
      return bill;
    });
    
    saveKapshiBills(updatedBills);
    
    // Save payment record
    const payments = JSON.parse(localStorage.getItem('rajKhodiyarKapshiPayments') || '[]');
    const newPayment: Payment = {
      id: Date.now().toString(),
      ...paymentData
    };
    localStorage.setItem('rajKhodiyarKapshiPayments', JSON.stringify([...payments, newPayment]));
  };
  
  const handleSaveSalePayment = (saleId: string, paymentData: Omit<Payment, 'id'>) => {
    const updatedSales = sales.map(sale => {
      if (sale.id === saleId) {
        const newPaidAmount = sale.paidAmount + paymentData.amount;
        const totalAmount = sale.totalAmount;
        
        let paymentStatus: 'pending' | 'partial' | 'paid' = 'pending';
        if (newPaidAmount >= totalAmount) {
          paymentStatus = 'paid';
        } else if (newPaidAmount > 0) {
          paymentStatus = 'partial';
        }

        return {
          ...sale,
          paidAmount: newPaidAmount,
          paymentStatus
        };
      }
      return sale;
    });
    
    saveSales(updatedSales);
    
    // Save payment record
    const payments = JSON.parse(localStorage.getItem('rajKhodiyarSalePayments') || '[]');
    const newPayment: Payment = {
      id: Date.now().toString(),
      ...paymentData
    };
    localStorage.setItem('rajKhodiyarSalePayments', JSON.stringify([...payments, newPayment]));
  };
  
  const handlePrint = () => {
    if (selectedBill) {
      generatePDF(selectedBill, companyInfo);
    }
  };
  
  const handleKapshiPrint = () => {
    if (selectedKapshiBill) {
      generateKapshiPDF(selectedKapshiBill, companyInfo);
    }
  };

  const handleSaveCarting = (carting: CartingBhaduData) => {
    if (editingCarting) {
      const updatedCarting = cartingData.map(c =>
        c.id === editingCarting.id ? carting : c
      );
      saveCartingData(updatedCarting);
      setEditingCarting(null);
    } else {
      saveCartingData([...cartingData, carting]);
    }
    setActiveTab('carting-dashboard');
  };

  const handleEditCarting = (carting: CartingBhaduData) => {
    setEditingCarting(carting);
    setActiveTab('carting');
  };

  const handleDeleteCarting = (id: string) => {
    const updatedCarting = cartingData.filter(c => c.id !== id);
    saveCartingData(updatedCarting);
  };

  const handleCartingPayment = (payment: CartingPayment) => {
    const updatedCarting = cartingData.map(carting => {
      if (carting.id === payment.cartingId) {
        const newPaidAmount = carting.paidAmount + payment.amount;
        const totalAmount = carting.totalCartingBhadu;

        let paymentStatus: 'pending' | 'partial' | 'paid' = 'pending';
        if (newPaidAmount >= totalAmount) {
          paymentStatus = 'paid';
        } else if (newPaidAmount > 0) {
          paymentStatus = 'partial';
        }

        return {
          ...carting,
          paidAmount: newPaidAmount,
          paymentStatus
        };
      }
      return carting;
    });

    saveCartingData(updatedCarting);

    const payments = JSON.parse(localStorage.getItem('rajKhodiyarCartingPayments') || '[]');
    localStorage.setItem('rajKhodiyarCartingPayments', JSON.stringify([...payments, payment]));
  };

  const NavButton = ({ id, icon: Icon, label, isActive, onClick }: {
    id: string;
    icon: any;
    label: string;
    isActive: boolean;
    onClick: () => void;
  }) => (
    <button
      onClick={() => {
        onClick();
        setMobileMenuOpen(false);
      }}
      className={`flex items-center gap-3 w-full px-4 py-3 rounded-lg font-medium transition-all ${
        isActive
          ? 'bg-blue-600 text-white shadow-lg'
          : 'text-gray-700 hover:bg-gray-100 hover:text-blue-600'
      }`}
    >
      <Icon className="w-5 h-5" />
      {label}
    </button>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Header */}
      <div className="lg:hidden bg-white shadow-sm border-b p-4">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-xl font-bold text-gray-800">Raj Khodiyar Metal</h1>
          <div className="flex items-center gap-2">
            <InstallButton />
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-gray-600"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
        
        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="mt-4 space-y-2">
            <NavButton
              id="dashboard"
              icon={FileText}
              label="ડેશબોર્ડ"
              isActive={activeTab === 'dashboard'}
              onClick={() => setActiveTab('dashboard')}
            />
            <NavButton
              id="billing"
              icon={IndianRupee}
              label="નવું બિલ"
              isActive={activeTab === 'billing'}
              onClick={() => {
                setEditingBill(null);
                setActiveTab('billing');
              }}
            />
            <NavButton
              id="kapshi-dashboard"
              icon={Mountain}
              label="કપશી ડેશબોર્ડ"
              isActive={activeTab === 'kapshi-dashboard'}
              onClick={() => setActiveTab('kapshi-dashboard')}
            />
            <NavButton
              id="kapshi-billing"
              icon={Mountain}
              label="નવું કપશી બિલ"
              isActive={activeTab === 'kapshi-billing'}
              onClick={() => {
                setEditingKapshiBill(null);
                setActiveTab('kapshi-billing');
              }}
            />
            <NavButton
              id="kapshi-customers"
              icon={Mountain}
              label="કપશી કસ્ટમર"
              isActive={activeTab === 'kapshi-customers'}
              onClick={() => setActiveTab('kapshi-customers')}
            />
            <NavButton
              id="carting-dashboard"
              icon={Truck}
              label="કાર્ટિંગ ડેશબોર્ડ"
              isActive={activeTab === 'carting-dashboard'}
              onClick={() => setActiveTab('carting-dashboard')}
            />
            <NavButton
              id="carting"
              icon={Truck}
              label="નવું કાર્ટિંગ"
              isActive={activeTab === 'carting'}
              onClick={() => {
                setEditingCarting(null);
                setActiveTab('carting');
              }}
            />
            <NavButton
              id="all-customers"
              icon={Users}
              label="તમામ કસ્ટમર"
              isActive={activeTab === 'all-customers'}
              onClick={() => setActiveTab('all-customers')}
            />
            <NavButton
              id="company"
              icon={Settings}
              label="કંપની માહિતી"
              isActive={activeTab === 'company'}
              onClick={() => setActiveTab('company')}
            />
          </div>
        )}
      </div>

      <div className="flex">
        {/* Desktop Sidebar */}
        <div className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0">
          <div className="flex flex-col flex-grow bg-white shadow-lg">
            <div className="flex items-center px-6 py-6 border-b">
              <div className="flex-shrink-0">
                <img 
                  src={companyInfo.logo} 
                  alt="લોગો" 
                  className="w-10 h-10 rounded-full object-cover"
                  onError={(e) => {
                    e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiByeD0iMjAiIGZpbGw9IiMzQjgyRjYiLz4KPHR leHQgeD0iMjAiIHk9IjI0IiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTIiIGZvbnQtd2VpZ2h0PSJib2xkIiBmaWxsPSJ3aGl0ZSIgdGV4dC1hbmNob3I9Im1pZGRsZSI+UktNPC90ZXh0Pgo8L3N2Zz4K';
                  }}
                />
              </div>
              <div className="ml-3">
                <h2 className="text-lg font-bold text-gray-800">RKM System</h2>
              </div>
            </div>

            <div className="px-4 py-3 border-b">
              <InstallButton />
            </div>

            <nav className="flex-1 px-4 py-6 space-y-2">
              <NavButton
                id="dashboard"
                icon={FileText}
                label="ડેશબોર્ડ"
                isActive={activeTab === 'dashboard'}
                onClick={() => setActiveTab('dashboard')}
              />
              <NavButton
                id="billing"
                icon={IndianRupee}
                label="નવું બિલ"
                isActive={activeTab === 'billing'}
                onClick={() => {
                  setEditingBill(null);
                  setActiveTab('billing');
                }}
              />
              <NavButton
                id="kapshi-dashboard"
                icon={Mountain}
                label="કપશી ડેશબોર્ડ"
                isActive={activeTab === 'kapshi-dashboard'}
                onClick={() => setActiveTab('kapshi-dashboard')}
              />
              <NavButton
                id="kapshi-billing"
                icon={Mountain}
                label="નવું કપશી બિલ"
                isActive={activeTab === 'kapshi-billing'}
                onClick={() => {
                  setEditingKapshiBill(null);
                  setActiveTab('kapshi-billing');
                }}
              />
              <NavButton
                id="carting-dashboard"
                icon={Truck}
                label="કાર્ટિંગ ડેશબોર્ડ"
                isActive={activeTab === 'carting-dashboard'}
                onClick={() => setActiveTab('carting-dashboard')}
              />
              <NavButton
                id="carting"
                icon={Truck}
                label="નવું કાર્ટિંગ"
                isActive={activeTab === 'carting'}
                onClick={() => {
                  setEditingCarting(null);
                  setActiveTab('carting');
                }}
              />
              <NavButton
                id="all-customers"
                icon={Users}
                label="તમામ કસ્ટમર"
                isActive={activeTab === 'all-customers'}
                onClick={() => setActiveTab('all-customers')}
              />
              <NavButton
                id="company"
                icon={Settings}
                label="કંપની માહિતી"
                isActive={activeTab === 'company'}
                onClick={() => setActiveTab('company')}
              />
            </nav>

            <div className="p-4 border-t">
              <div className="bg-blue-50 rounded-lg p-3">
                <p className="text-xs text-blue-600 font-medium">કુલ રેતી બિલ્સ</p>
                <p className="text-lg font-bold text-blue-800">{bills.length}</p>
              </div>
              <div className="bg-green-50 rounded-lg p-3 mt-2">
                <p className="text-xs text-green-600 font-medium">કુલ કપશી બિલ્સ</p>
                <p className="text-lg font-bold text-green-800">{kapshiBills.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 lg:ml-64">
          <div className="px-4 py-6 lg:px-8">
            {activeTab === 'company' && <CompanyInfoComponent companyInfo={companyInfo} />}
            
            {activeTab === 'billing' && (
              <SandBilling 
                onSaveBill={handleSaveBill}
                editingBill={editingBill}
                onCancelEdit={() => {
                  setEditingBill(null);
                  setActiveTab('dashboard');
                }}
              />
            )}
            
            {activeTab === 'kapshi-billing' && (
              <KapshiBilling 
                onSaveBill={handleSaveKapshiBill}
                editingBill={editingKapshiBill}
                onCancelEdit={() => {
                  setEditingKapshiBill(null);
                  setActiveTab('kapshi-dashboard');
                }}
              />
            )}
            
            {activeTab === 'dashboard' && (
              <Dashboard 
                bills={bills}
                companyInfo={companyInfo}
                onEditBill={handleEditBill}
                onDeleteBill={handleDeleteBill}
                onViewBill={handleViewBill}
                onDownloadPDF={handleDownloadPDF}
               onAddPayment={(bill) => {
                 setSelectedBill(bill);
                 setShowPaymentModal(true);
               }}
              />
            )}
            
            {activeTab === 'kapshi-dashboard' && (
              <KapshiDashboard
                bills={kapshiBills}
                companyInfo={companyInfo}
                onEditBill={handleEditKapshiBill}
                onDeleteBill={handleDeleteKapshiBill}
                onViewBill={handleViewKapshiBill}
                onDownloadPDF={handleDownloadKapshiPDF}
                onAddPayment={(bill) => {
                  setSelectedKapshiBill(bill);
                  setShowKapshiPaymentModal(true);
                }}
              />
            )}

            {activeTab === 'carting' && (
              <CartingBhadu
                onSubmit={handleSaveCarting}
                editData={editingCarting}
                onCancel={() => {
                  setEditingCarting(null);
                  setActiveTab('carting-dashboard');
                }}
              />
            )}

            {activeTab === 'carting-dashboard' && (
              <CartingDashboard
                cartingData={cartingData}
                onEdit={handleEditCarting}
                onDelete={handleDeleteCarting}
                onPayment={handleCartingPayment}
                companyInfo={companyInfo}
              />
            )}

            {activeTab === 'all-customers' && <AllCustomers />}
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && selectedBill && (
        <PaymentModal
          bill={selectedBill}
          onClose={() => {
            setShowPaymentModal(false);
            setSelectedBill(null);
          }}
          onSavePayment={handleSavePayment}
        />
      )}
      
      {/* Kapshi Payment Modal */}
      {showKapshiPaymentModal && selectedKapshiBill && (
        <KapshiPaymentModal
          bill={selectedKapshiBill}
          onClose={() => {
            setShowKapshiPaymentModal(false);
            setSelectedKapshiBill(null);
          }}
          onSavePayment={handleSaveKapshiPayment}
        />
      )}
      
      {/* Sale Payment Modal */}
      {showSalePaymentModal && selectedSale && (
        <SalePaymentModal
          sale={selectedSale}
          onClose={() => {
            setShowSalePaymentModal(false);
            setSelectedSale(null);
          }}
          onSavePayment={handleSaveSalePayment}
        />
      )}

      {/* Bill Print Modal */}
      {showBillPrint && selectedBill && (
        <BillPrint
          bill={selectedBill}
          companyInfo={companyInfo}
          onClose={() => {
            setShowBillPrint(false);
            setSelectedBill(null);
          }}
          onPrint={handlePrint}
        />
      )}
      
      {/* Kapshi Bill Print Modal */}
      {showKapshiBillPrint && selectedKapshiBill && (
        <KapshiBillPrint
          bill={selectedKapshiBill}
          companyInfo={companyInfo}
          onClose={() => {
            setShowKapshiBillPrint(false);
            setSelectedKapshiBill(null);
          }}
          onPrint={handleKapshiPrint}
        />
      )}

      {/* PWA Components */}
      <EnhancedPWAInstall />
      <OfflineIndicator />
    </div>
  );
}

export default App;