export interface CompanyInfo {
  name: string;
  logo: string;
  owners: string[];
  manager: string;
  gstNumber: string;
  mobile: string;
  location: string;
}

export interface MaterialOption {
  id: string;
  name: string;
  pricePerTon: number;
}

export interface BillData {
  id: string;
  billNumber: string;
  date: string;
  partyName: string;
  siteName: string;
  materialDetails: string;
  vehicleNumber: string;
  loadedWeight: number;
  emptyWeight: number;
  netWeight: number;
  driverName: string;
  materialType: string;
  pricePerTon: number;
  totalAmount: number;
  paymentStatus: 'pending' | 'partial' | 'paid';
  paidAmount: number;
  createdAt: string;
  billType?: 'sand' | 'kapshi';
}

export interface KapshiBillData {
  id: string;
  billNumber: string;
  partyName: string;
  date: string;
  mala: string; // મળા (mm)
  pricePerTon: number; // ભાવ પર ટન
  address: string;
  mapa: number; // માપા (brass)
  royaltyNumber: string; // રોયલ્ટી નંબર
  royaltyTons: number; // રોયલ્ટી ટન
  vehicleNumber: string;
  loadedWeight: number; // ભરેલ વજન
  emptyWeight: number; // ખાલી વજન
  netWeight: number; // નેટ વજન
  totalAmount: number;
  paymentStatus: 'pending' | 'partial' | 'paid';
  paidAmount: number;
  createdAt: string;
}

export interface Payment {
  id: string;
  billId: string;
  amount: number;
  date: string;
  method: string;
  reference: string;
}

export interface Customer {
  id: string;
  name: string;
  mobile: string;
  address: string;
  gstNumber?: string;
  email?: string;
  totalPurchases: number;
  totalPaid: number;
  pendingAmount: number;
  createdAt: string;
  lastPurchaseDate?: string;
}

export interface MaterialSale {
  id: string;
  customerId: string;
  customerName: string;
  date: string;
  materialType: string;
  quantity: number;
  unit: 'ton' | 'brass' | 'kg';
  pricePerUnit: number;
  totalAmount: number;
  paymentStatus: 'pending' | 'partial' | 'paid';
  paidAmount: number;
  description?: string;
  createdAt: string;
  saleType: 'sand' | 'kapshi';
}

export interface KapshiCustomer {
  id: string;
  name: string;
  mobile: string;
  address: string;
  gstNumber?: string;
  email?: string;
  totalPurchases: number;
  totalPaid: number;
  pendingAmount: number;
  createdAt: string;
  lastPurchaseDate?: string;
  customerType: 'kapshi';
}

export interface SandCustomer {
  id: string;
  name: string;
  mobile: string;
  address: string;
  gstNumber?: string;
  email?: string;
  totalPurchases: number;
  totalPaid: number;
  pendingAmount: number;
  createdAt: string;
  lastPurchaseDate?: string;
  customerType: 'sand';
}

export interface CartingBhaduData {
  id: string;
  date: string;
  location: string;
  totalKilometers: number;
  pricePerKilometer: number;
  totalKilometerCharge: number;
  loadedVehicleKg: number;
  emptyVehicleKg: number;
  netWeightKg: number;
  netWeightTon: number;
  pricePerTon: number;
  totalTonCharge: number;
  totalCartingBhadu: number;
  vehicleNumber: string;
  driverName: string;
  paymentStatus: 'pending' | 'partial' | 'paid';
  paidAmount: number;
  createdAt: string;
}

export interface CartingPayment {
  id: string;
  cartingId: string;
  amount: number;
  date: string;
  method: string;
  reference: string;
}