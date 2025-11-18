// Gas Station Types
export interface GasStation {
  id: string;
  name: string;
  code: string;
  address: string;
  phone: string;
  isHeadquarters: boolean;
  createdAt: Date;
}

// Fuel Types
export type FuelType =
  | 'Premium Diesel'
  | 'Premium Gasohol 95'
  | 'Diesel'
  | 'E85'
  | 'E20'
  | 'Gasohol 91'
  | 'Gasohol 95';

export const FUEL_TYPES: FuelType[] = [
  'Premium Diesel',
  'Premium Gasohol 95',
  'Diesel',
  'E85',
  'E20',
  'Gasohol 91',
  'Gasohol 95'
];

// Payment Types
export type PaymentType =
  | 'เงินสด'
  | 'Master'
  | 'VISA'
  | 'KBANK-CARD'
  | 'PTT Privilege'
  | 'Energy Card'
  | 'Fleet Card'
  | 'Top up Card'
  | 'ttb Fill&GO+'
  | 'BBL Fleet Card'
  | 'Visa Local Card'
  | 'QR/KPLUS'
  | 'QR/PROMPTPAY'
  | 'คูปองของสถานี'
  | 'ลูกค้าเงินเชื่อ';

export const PAYMENT_TYPES: PaymentType[] = [
  'เงินสด',
  'Master',
  'VISA',
  'KBANK-CARD',
  'PTT Privilege',
  'Energy Card',
  'Fleet Card',
  'Top up Card',
  'ttb Fill&GO+',
  'BBL Fleet Card',
  'Visa Local Card',
  'QR/KPLUS',
  'QR/PROMPTPAY',
  'คูปองของสถานี',
  'ลูกค้าเงินเชื่อ'
];

// Purchase Record
export interface PurchaseRecord {
  id: string;
  stationId: string;
  date: Date;
  fuelType: FuelType;
  quantity: number; // liters
  pricePerLiter: number;
  totalAmount: number;
  invoiceNumber: string;
  createdAt: Date;
}

// Sales Record
export interface SalesRecord {
  id: string;
  stationId: string;
  date: Date;
  fuelType: FuelType;
  paymentType: PaymentType;
  quantity: number;
  pricePerLiter: number;
  totalAmount: number;
  employeeId: string;
  receiptNumber: string;
  createdAt: Date;
}

// Stock Record
export interface StockRecord {
  id: string;
  stationId: string;
  date: Date;
  fuelType: FuelType;
  openingStock: number;
  purchased: number;
  sold: number;
  transferred: number;
  closingStock: number;
  tankCapacity: number;
  createdAt: Date;
}

// Underground Tank Record
export interface UndergroundTankRecord {
  id: string;
  stationId: string;
  tankNumber: string;
  fuelType: FuelType;
  capacity: number;
  currentLevel: number;
  lastMeasured: Date;
  status: 'normal' | 'low' | 'critical';
}

// Coupon
export interface Coupon {
  id: string;
  code: string;
  customerId: string;
  stationId: string;
  fuelType: FuelType;
  amount: number; // in baht
  remainingAmount: number;
  issuedDate: Date;
  expiryDate: Date;
  status: 'active' | 'used' | 'expired' | 'cancelled';
  campaignId?: string;
}

// Customer
export interface Customer {
  id: string;
  name: string;
  phone: string;
  memberId: string;
  totalCouponBalance: number;
  coupons: Coupon[];
  createdAt: Date;
}

// Fuel Transfer (HQ to Sub-stations)
export interface FuelTransfer {
  id: string;
  fromStationId: string;
  toStationId: string;
  date: Date;
  fuelType: FuelType;
  quantity: number;
  pricePerLiter: number;
  totalAmount: number;
  status: 'pending' | 'delivered' | 'paid';
  paymentDate?: Date;
  invoiceNumber: string;
}

// Employee
export interface Employee {
  id: string;
  name: string;
  stationId: string;
  position: string;
  phone: string;
  isActive: boolean;
}

// Price History
export interface PriceHistory {
  id: string;
  stationId: string;
  fuelType: FuelType;
  oldPrice: number;
  newPrice: number;
  effectiveDate: Date;
  updatedBy: string;
}

// Daily Summary
export interface DailySummary {
  date: Date;
  stationId: string;
  totalSales: number;
  totalPurchases: number;
  totalProfit: number;
  salesByFuel: Record<FuelType, number>;
  salesByPayment: Record<PaymentType, number>;
}

// Report Types
export type ReportPeriod = 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface ReportFilter {
  stationId?: string;
  fuelType?: FuelType;
  startDate: Date;
  endDate: Date;
  period: ReportPeriod;
  employeeId?: string;
}

// Campaign
export interface Campaign {
  id: string;
  name: string;
  description: string;
  startDate: Date;
  endDate: Date;
  discountPercent: number;
  applicableFuels: FuelType[];
  isActive: boolean;
}
