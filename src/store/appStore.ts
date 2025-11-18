import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  GasStation,
  PurchaseRecord,
  SalesRecord,
  StockRecord,
  Coupon,
  Customer,
  FuelTransfer,
  Employee,
  PriceHistory,
  UndergroundTankRecord,
  Campaign
} from '../types';

interface AppState {
  // Data
  stations: GasStation[];
  purchases: PurchaseRecord[];
  sales: SalesRecord[];
  stocks: StockRecord[];
  coupons: Coupon[];
  customers: Customer[];
  transfers: FuelTransfer[];
  employees: Employee[];
  priceHistory: PriceHistory[];
  tanks: UndergroundTankRecord[];
  campaigns: Campaign[];

  // Selected station
  selectedStationId: string | null;

  // Actions
  setSelectedStation: (stationId: string | null) => void;

  // Station actions
  addStation: (station: GasStation) => void;
  updateStation: (id: string, data: Partial<GasStation>) => void;

  // Purchase actions
  addPurchases: (records: PurchaseRecord[]) => void;
  clearPurchases: (stationId?: string) => void;

  // Sales actions
  addSales: (records: SalesRecord[]) => void;
  clearSales: (stationId?: string) => void;

  // Stock actions
  addStocks: (records: StockRecord[]) => void;
  updateStock: (id: string, data: Partial<StockRecord>) => void;

  // Tank actions
  addTanks: (records: UndergroundTankRecord[]) => void;
  updateTank: (id: string, data: Partial<UndergroundTankRecord>) => void;

  // Coupon actions
  addCoupon: (coupon: Coupon) => void;
  updateCoupon: (id: string, data: Partial<Coupon>) => void;
  useCoupon: (id: string, amount: number) => void;

  // Customer actions
  addCustomer: (customer: Customer) => void;
  updateCustomer: (id: string, data: Partial<Customer>) => void;

  // Transfer actions
  addTransfer: (transfer: FuelTransfer) => void;
  updateTransfer: (id: string, data: Partial<FuelTransfer>) => void;

  // Employee actions
  addEmployee: (employee: Employee) => void;
  updateEmployee: (id: string, data: Partial<Employee>) => void;

  // Price actions
  addPriceChange: (priceHistory: PriceHistory) => void;

  // Campaign actions
  addCampaign: (campaign: Campaign) => void;
  updateCampaign: (id: string, data: Partial<Campaign>) => void;
}

// Initial demo data
const initialStations: GasStation[] = [
  {
    id: 'station-1',
    name: 'ปตท. สำนักงานใหญ่',
    code: 'HQ-001',
    address: '555 ถนนวิภาวดีรังสิต จตุจักร กรุงเทพฯ',
    phone: '02-123-4567',
    isHeadquarters: true,
    createdAt: new Date()
  },
  {
    id: 'station-2',
    name: 'ปตท. สาขารามอินทรา',
    code: 'BKK-002',
    address: '123 ถนนรามอินทรา บางเขน กรุงเทพฯ',
    phone: '02-234-5678',
    isHeadquarters: false,
    createdAt: new Date()
  },
  {
    id: 'station-3',
    name: 'ปตท. สาขาบางนา',
    code: 'BKK-003',
    address: '456 ถนนบางนา-ตราด บางนา กรุงเทพฯ',
    phone: '02-345-6789',
    isHeadquarters: false,
    createdAt: new Date()
  },
  {
    id: 'station-4',
    name: 'ปตท. สาขาพระราม 2',
    code: 'BKK-004',
    address: '789 ถนนพระราม 2 บางขุนเทียน กรุงเทพฯ',
    phone: '02-456-7890',
    isHeadquarters: false,
    createdAt: new Date()
  },
  {
    id: 'station-5',
    name: 'ปตท. สาขานนทบุรี',
    code: 'NBR-005',
    address: '321 ถนนติวานนท์ เมือง นนทบุรี',
    phone: '02-567-8901',
    isHeadquarters: false,
    createdAt: new Date()
  }
];

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      // Initial data
      stations: initialStations,
      purchases: [],
      sales: [],
      stocks: [],
      coupons: [],
      customers: [],
      transfers: [],
      employees: [],
      priceHistory: [],
      tanks: [],
      campaigns: [],
      selectedStationId: null,

      // Actions
      setSelectedStation: (stationId) => set({ selectedStationId: stationId }),

      addStation: (station) => set((state) => ({
        stations: [...state.stations, station]
      })),

      updateStation: (id, data) => set((state) => ({
        stations: state.stations.map(s => s.id === id ? { ...s, ...data } : s)
      })),

      addPurchases: (records) => set((state) => ({
        purchases: [...state.purchases, ...records]
      })),

      clearPurchases: (stationId) => set((state) => ({
        purchases: stationId
          ? state.purchases.filter(p => p.stationId !== stationId)
          : []
      })),

      addSales: (records) => set((state) => ({
        sales: [...state.sales, ...records]
      })),

      clearSales: (stationId) => set((state) => ({
        sales: stationId
          ? state.sales.filter(s => s.stationId !== stationId)
          : []
      })),

      addStocks: (records) => set((state) => ({
        stocks: [...state.stocks, ...records]
      })),

      updateStock: (id, data) => set((state) => ({
        stocks: state.stocks.map(s => s.id === id ? { ...s, ...data } : s)
      })),

      addTanks: (records) => set((state) => ({
        tanks: [...state.tanks, ...records]
      })),

      updateTank: (id, data) => set((state) => ({
        tanks: state.tanks.map(t => t.id === id ? { ...t, ...data } : t)
      })),

      addCoupon: (coupon) => set((state) => ({
        coupons: [...state.coupons, coupon]
      })),

      updateCoupon: (id, data) => set((state) => ({
        coupons: state.coupons.map(c => c.id === id ? { ...c, ...data } : c)
      })),

      useCoupon: (id, amount) => set((state) => ({
        coupons: state.coupons.map(c => {
          if (c.id === id) {
            const newRemaining = c.remainingAmount - amount;
            return {
              ...c,
              remainingAmount: newRemaining,
              status: newRemaining <= 0 ? 'used' : c.status
            };
          }
          return c;
        })
      })),

      addCustomer: (customer) => set((state) => ({
        customers: [...state.customers, customer]
      })),

      updateCustomer: (id, data) => set((state) => ({
        customers: state.customers.map(c => c.id === id ? { ...c, ...data } : c)
      })),

      addTransfer: (transfer) => set((state) => ({
        transfers: [...state.transfers, transfer]
      })),

      updateTransfer: (id, data) => set((state) => ({
        transfers: state.transfers.map(t => t.id === id ? { ...t, ...data } : t)
      })),

      addEmployee: (employee) => set((state) => ({
        employees: [...state.employees, employee]
      })),

      updateEmployee: (id, data) => set((state) => ({
        employees: state.employees.map(e => e.id === id ? { ...e, ...data } : e)
      })),

      addPriceChange: (priceHistory) => set((state) => ({
        priceHistory: [...state.priceHistory, priceHistory]
      })),

      addCampaign: (campaign) => set((state) => ({
        campaigns: [...state.campaigns, campaign]
      })),

      updateCampaign: (id, data) => set((state) => ({
        campaigns: state.campaigns.map(c => c.id === id ? { ...c, ...data } : c)
      }))
    }),
    {
      name: 'ptt-gas-station-storage'
    }
  )
);
