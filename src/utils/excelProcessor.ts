import * as XLSX from 'xlsx';
import { v4 as uuidv4 } from 'uuid';
import type {
  PurchaseRecord,
  SalesRecord,
  StockRecord,
  UndergroundTankRecord,
  FuelType,
  PaymentType
} from '../types';

// Excel file reading utility
export const readExcelFile = (file: File): Promise<XLSX.WorkBook> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        resolve(workbook);
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = reject;
    reader.readAsBinaryString(file);
  });
};

// Process Purchase Excel
export const processPurchaseExcel = async (
  file: File,
  stationId: string
): Promise<PurchaseRecord[]> => {
  const workbook = await readExcelFile(file);
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  const data = XLSX.utils.sheet_to_json(worksheet) as any[];

  return data.map(row => ({
    id: uuidv4(),
    stationId,
    date: parseExcelDate(row['วันที่'] || row['Date'] || new Date()),
    fuelType: mapFuelType(row['ชนิดน้ำมัน'] || row['Fuel Type'] || ''),
    quantity: parseFloat(row['ปริมาณ (ลิตร)'] || row['Quantity'] || 0),
    pricePerLiter: parseFloat(row['ราคา/ลิตร'] || row['Price'] || 0),
    totalAmount: parseFloat(row['ยอดรวม'] || row['Total'] || 0),
    invoiceNumber: row['เลขใบกำกับ'] || row['Invoice'] || '',
    createdAt: new Date()
  }));
};

// Process Sales Excel
export const processSalesExcel = async (
  file: File,
  stationId: string
): Promise<SalesRecord[]> => {
  const workbook = await readExcelFile(file);
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  const data = XLSX.utils.sheet_to_json(worksheet) as any[];

  return data.map(row => ({
    id: uuidv4(),
    stationId,
    date: parseExcelDate(row['วันที่'] || row['Date'] || new Date()),
    fuelType: mapFuelType(row['ชนิดน้ำมัน'] || row['Fuel Type'] || ''),
    paymentType: mapPaymentType(row['ประเภทชำระ'] || row['Payment Type'] || ''),
    quantity: parseFloat(row['ปริมาณ (ลิตร)'] || row['Quantity'] || 0),
    pricePerLiter: parseFloat(row['ราคา/ลิตร'] || row['Price'] || 0),
    totalAmount: parseFloat(row['ยอดรวม'] || row['Total'] || 0),
    employeeId: row['รหัสพนักงาน'] || row['Employee ID'] || '',
    receiptNumber: row['เลขใบเสร็จ'] || row['Receipt'] || '',
    createdAt: new Date()
  }));
};

// Process Stock Excel
export const processStockExcel = async (
  file: File,
  stationId: string
): Promise<StockRecord[]> => {
  const workbook = await readExcelFile(file);
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  const data = XLSX.utils.sheet_to_json(worksheet) as any[];

  return data.map(row => ({
    id: uuidv4(),
    stationId,
    date: parseExcelDate(row['วันที่'] || row['Date'] || new Date()),
    fuelType: mapFuelType(row['ชนิดน้ำมัน'] || row['Fuel Type'] || ''),
    openingStock: parseFloat(row['สต๊อกเปิด'] || row['Opening'] || 0),
    purchased: parseFloat(row['ซื้อเข้า'] || row['Purchased'] || 0),
    sold: parseFloat(row['ขายออก'] || row['Sold'] || 0),
    transferred: parseFloat(row['โอนย้าย'] || row['Transferred'] || 0),
    closingStock: parseFloat(row['สต๊อกปิด'] || row['Closing'] || 0),
    tankCapacity: parseFloat(row['ความจุถัง'] || row['Capacity'] || 0),
    createdAt: new Date()
  }));
};

// Process Underground Tank (Balance Petrel) Excel
export const processBalancePetrelExcel = async (
  file: File,
  stationId: string
): Promise<UndergroundTankRecord[]> => {
  const workbook = await readExcelFile(file);
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  const data = XLSX.utils.sheet_to_json(worksheet) as any[];

  return data.map(row => ({
    id: uuidv4(),
    stationId,
    tankNumber: row['เลขถัง'] || row['Tank No'] || '',
    fuelType: mapFuelType(row['ชนิดน้ำมัน'] || row['Fuel Type'] || ''),
    capacity: parseFloat(row['ความจุ'] || row['Capacity'] || 0),
    currentLevel: parseFloat(row['ปริมาณปัจจุบัน'] || row['Current Level'] || 0),
    lastMeasured: parseExcelDate(row['วันที่วัด'] || row['Measured Date'] || new Date()),
    status: determineStatus(
      parseFloat(row['ปริมาณปัจจุบัน'] || row['Current Level'] || 0),
      parseFloat(row['ความจุ'] || row['Capacity'] || 0)
    )
  }));
};

// Helper functions
const parseExcelDate = (value: any): Date => {
  if (value instanceof Date) return value;
  if (typeof value === 'number') {
    // Excel serial date
    return new Date((value - 25569) * 86400 * 1000);
  }
  return new Date(value);
};

const mapFuelType = (value: string): FuelType => {
  const fuelMap: Record<string, FuelType> = {
    'premium diesel': 'Premium Diesel',
    'พรีเมียมดีเซล': 'Premium Diesel',
    'premium gasohol 95': 'Premium Gasohol 95',
    'พรีเมียมแก๊สโซฮอล์ 95': 'Premium Gasohol 95',
    'diesel': 'Diesel',
    'ดีเซล': 'Diesel',
    'e85': 'E85',
    'e20': 'E20',
    'gasohol 91': 'Gasohol 91',
    'แก๊สโซฮอล์ 91': 'Gasohol 91',
    'gasohol 95': 'Gasohol 95',
    'แก๊สโซฮอล์ 95': 'Gasohol 95'
  };
  return fuelMap[value.toLowerCase()] || 'Diesel';
};

const mapPaymentType = (value: string): PaymentType => {
  const paymentMap: Record<string, PaymentType> = {
    'cash': 'เงินสด',
    'เงินสด': 'เงินสด',
    'master': 'Master',
    'visa': 'VISA',
    'kbank': 'KBANK-CARD',
    'kbank-card': 'KBANK-CARD',
    'ptt privilege': 'PTT Privilege',
    'energy card': 'Energy Card',
    'fleet card': 'Fleet Card',
    'top up card': 'Top up Card',
    'ttb fill&go+': 'ttb Fill&GO+',
    'bbl fleet card': 'BBL Fleet Card',
    'visa local card': 'Visa Local Card',
    'qr/kplus': 'QR/KPLUS',
    'qr/promptpay': 'QR/PROMPTPAY',
    'คูปอง': 'คูปองของสถานี',
    'เงินเชื่อ': 'ลูกค้าเงินเชื่อ'
  };
  return paymentMap[value.toLowerCase()] || 'เงินสด';
};

const determineStatus = (current: number, capacity: number): 'normal' | 'low' | 'critical' => {
  const percentage = (current / capacity) * 100;
  if (percentage <= 10) return 'critical';
  if (percentage <= 25) return 'low';
  return 'normal';
};

// Export functions
export const exportToExcel = (data: any[], filename: string) => {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
  XLSX.writeFile(workbook, `${filename}.xlsx`);
};

// Generate receipt/invoice
export const generateReceipt = (sale: SalesRecord, stationName: string) => {
  const receiptData = [
    { 'รายการ': 'ใบเสร็จรับเงิน' },
    { 'สถานี': stationName },
    { 'เลขที่': sale.receiptNumber },
    { 'วันที่': sale.date.toLocaleDateString('th-TH') },
    { 'ชนิดน้ำมัน': sale.fuelType },
    { 'ปริมาณ (ลิตร)': sale.quantity },
    { 'ราคา/ลิตร': sale.pricePerLiter },
    { 'ยอดรวม': sale.totalAmount },
    { 'ประเภทชำระ': sale.paymentType }
  ];
  exportToExcel(receiptData, `receipt_${sale.receiptNumber}`);
};

// Generate purchase order
export const generatePurchaseOrder = (purchase: PurchaseRecord, stationName: string) => {
  const poData = [
    { 'รายการ': 'ใบสั่งซื้อ' },
    { 'สถานี': stationName },
    { 'เลขที่': purchase.invoiceNumber },
    { 'วันที่': purchase.date.toLocaleDateString('th-TH') },
    { 'ชนิดน้ำมัน': purchase.fuelType },
    { 'ปริมาณ (ลิตร)': purchase.quantity },
    { 'ราคา/ลิตร': purchase.pricePerLiter },
    { 'ยอดรวม': purchase.totalAmount }
  ];
  exportToExcel(poData, `po_${purchase.invoiceNumber}`);
};

// Generate stock summary
export const generateStockSummary = (stocks: StockRecord[], stationName: string) => {
  const summaryData = stocks.map(stock => ({
    'วันที่': stock.date.toLocaleDateString('th-TH'),
    'ชนิดน้ำมัน': stock.fuelType,
    'สต๊อกเปิด': stock.openingStock,
    'ซื้อเข้า': stock.purchased,
    'ขายออก': stock.sold,
    'โอนย้าย': stock.transferred,
    'สต๊อกปิด': stock.closingStock
  }));
  exportToExcel(summaryData, `stock_summary_${stationName}`);
};
