import React, { useState } from 'react';
import { Download, Filter } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { useAppStore } from '../store/appStore';
import { exportToExcel } from '../utils/excelProcessor';
import { FUEL_TYPES, PAYMENT_TYPES } from '../types';
import type { ReportPeriod } from '../types';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FFC658'];

export const Reports: React.FC = () => {
  const { stations, sales, purchases, stocks, coupons, employees, selectedStationId } = useAppStore();
  const [reportType, setReportType] = useState<'sales' | 'purchases' | 'stock' | 'coupon' | 'employee'>('sales');
  const [period, setPeriod] = useState<ReportPeriod>('daily');
  const [dateRange, setDateRange] = useState({
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  });

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('th-TH', {
      style: 'currency',
      currency: 'THB'
    }).format(value);
  };

  // Filter data
  const filteredSales = sales.filter(s => {
    const matchStation = !selectedStationId || s.stationId === selectedStationId;
    const saleDate = new Date(s.date);
    const matchDate = saleDate >= new Date(dateRange.start) && saleDate <= new Date(dateRange.end);
    return matchStation && matchDate;
  });

  const filteredPurchases = purchases.filter(p => {
    const matchStation = !selectedStationId || p.stationId === selectedStationId;
    const purchaseDate = new Date(p.date);
    const matchDate = purchaseDate >= new Date(dateRange.start) && purchaseDate <= new Date(dateRange.end);
    return matchStation && matchDate;
  });

  // Generate report data
  const generateSalesReport = () => {
    // By Fuel Type
    const byFuel = FUEL_TYPES.map(fuel => ({
      name: fuel,
      value: filteredSales
        .filter(s => s.fuelType === fuel)
        .reduce((sum, s) => sum + s.totalAmount, 0)
    })).filter(item => item.value > 0);

    // By Payment Type
    const byPayment = PAYMENT_TYPES.map(payment => ({
      name: payment,
      value: filteredSales
        .filter(s => s.paymentType === payment)
        .reduce((sum, s) => sum + s.totalAmount, 0)
    })).filter(item => item.value > 0);

    // By Employee
    const byEmployee = employees.map(emp => ({
      name: emp.name,
      value: filteredSales
        .filter(s => s.employeeId === emp.id)
        .reduce((sum, s) => sum + s.totalAmount, 0)
    })).filter(item => item.value > 0);

    return { byFuel, byPayment, byEmployee };
  };

  const salesReport = generateSalesReport();

  // Export functions
  const handleExportSales = () => {
    const data = filteredSales.map(s => ({
      'วันที่': new Date(s.date).toLocaleDateString('th-TH'),
      'สาขา': stations.find(st => st.id === s.stationId)?.name || '',
      'ชนิดน้ำมัน': s.fuelType,
      'ประเภทชำระ': s.paymentType,
      'ปริมาณ (ลิตร)': s.quantity,
      'ราคา/ลิตร': s.pricePerLiter,
      'ยอดรวม': s.totalAmount,
      'พนักงาน': employees.find(e => e.id === s.employeeId)?.name || s.employeeId,
      'เลขใบเสร็จ': s.receiptNumber
    }));
    exportToExcel(data, `sales_report_${dateRange.start}_${dateRange.end}`);
  };

  const handleExportPurchases = () => {
    const data = filteredPurchases.map(p => ({
      'วันที่': new Date(p.date).toLocaleDateString('th-TH'),
      'สาขา': stations.find(st => st.id === p.stationId)?.name || '',
      'ชนิดน้ำมัน': p.fuelType,
      'ปริมาณ (ลิตร)': p.quantity,
      'ราคา/ลิตร': p.pricePerLiter,
      'ยอดรวม': p.totalAmount,
      'เลขใบกำกับ': p.invoiceNumber
    }));
    exportToExcel(data, `purchases_report_${dateRange.start}_${dateRange.end}`);
  };

  const handleExportStock = () => {
    const data = stocks.map(s => ({
      'วันที่': new Date(s.date).toLocaleDateString('th-TH'),
      'สาขา': stations.find(st => st.id === s.stationId)?.name || '',
      'ชนิดน้ำมัน': s.fuelType,
      'สต๊อกเปิด': s.openingStock,
      'ซื้อเข้า': s.purchased,
      'ขายออก': s.sold,
      'โอนย้าย': s.transferred,
      'สต๊อกปิด': s.closingStock
    }));
    exportToExcel(data, `stock_report_${dateRange.start}_${dateRange.end}`);
  };

  const handleExportCoupon = () => {
    const data = coupons.map(c => ({
      'รหัสคูปอง': c.code,
      'ชนิดน้ำมัน': c.fuelType,
      'มูลค่า': c.amount,
      'คงเหลือ': c.remainingAmount,
      'วันออก': new Date(c.issuedDate).toLocaleDateString('th-TH'),
      'วันหมดอายุ': new Date(c.expiryDate).toLocaleDateString('th-TH'),
      'สถานะ': c.status
    }));
    exportToExcel(data, `coupon_report_${dateRange.start}_${dateRange.end}`);
  };

  const totalSales = filteredSales.reduce((sum, s) => sum + s.totalAmount, 0);
  const totalPurchases = filteredPurchases.reduce((sum, p) => sum + p.totalAmount, 0);
  const totalQuantitySold = filteredSales.reduce((sum, s) => sum + s.quantity, 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">รายงาน</h1>
      </div>

      {/* Filters */}
      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Filter className="w-5 h-5" />
          ตัวกรอง
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              ประเภทรายงาน
            </label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value as any)}
              className="select"
            >
              <option value="sales">รายงานการขาย</option>
              <option value="purchases">รายงานการซื้อ</option>
              <option value="stock">รายงานสต๊อก</option>
              <option value="coupon">รายงานคูปอง</option>
              <option value="employee">รายงานพนักงาน</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              ช่วงเวลา
            </label>
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value as ReportPeriod)}
              className="select"
            >
              <option value="daily">รายวัน</option>
              <option value="weekly">รายสัปดาห์</option>
              <option value="monthly">รายเดือน</option>
              <option value="yearly">รายปี</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              วันเริ่มต้น
            </label>
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
              className="input"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              วันสิ้นสุด
            </label>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
              className="input"
            />
          </div>
        </div>

        <div className="mt-4 flex gap-2">
          <button
            onClick={reportType === 'sales' ? handleExportSales :
                    reportType === 'purchases' ? handleExportPurchases :
                    reportType === 'stock' ? handleExportStock :
                    handleExportCoupon}
            className="btn-primary flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            ส่งออก Excel
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="stat-card">
          <p className="text-sm text-gray-500">ยอดขายรวม</p>
          <p className="text-2xl font-bold text-green-600">{formatCurrency(totalSales)}</p>
        </div>
        <div className="stat-card">
          <p className="text-sm text-gray-500">ยอดซื้อรวม</p>
          <p className="text-2xl font-bold text-orange-600">{formatCurrency(totalPurchases)}</p>
        </div>
        <div className="stat-card">
          <p className="text-sm text-gray-500">ปริมาณขาย</p>
          <p className="text-2xl font-bold text-blue-600">{totalQuantitySold.toLocaleString()} ลิตร</p>
        </div>
      </div>

      {/* Charts */}
      {reportType === 'sales' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Sales by Fuel Type */}
          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-4">ยอดขายตามชนิดน้ำมัน</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={salesReport.byFuel}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="name" fontSize={10} />
                  <YAxis fontSize={12} />
                  <Tooltip
                    formatter={(value: number) => formatCurrency(value)}
                    contentStyle={{ borderRadius: '8px' }}
                  />
                  <Bar dataKey="value" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Sales by Payment Type */}
          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-4">ยอดขายตามประเภทชำระ</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={salesReport.byPayment.slice(0, 7)}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {salesReport.byPayment.slice(0, 7).map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => formatCurrency(value)} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Sales by Employee */}
          {salesReport.byEmployee.length > 0 && (
            <div className="card lg:col-span-2">
              <h3 className="font-semibold text-gray-900 mb-4">ยอดขายตามพนักงาน</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={salesReport.byEmployee} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis type="number" fontSize={12} />
                    <YAxis dataKey="name" type="category" fontSize={12} width={100} />
                    <Tooltip
                      formatter={(value: number) => formatCurrency(value)}
                      contentStyle={{ borderRadius: '8px' }}
                    />
                    <Bar dataKey="value" fill="#10B981" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Data Tables */}
      {reportType === 'sales' && (
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">รายละเอียดการขาย</h3>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>วันที่</th>
                  <th>สาขา</th>
                  <th>ชนิดน้ำมัน</th>
                  <th>ประเภทชำระ</th>
                  <th>ปริมาณ</th>
                  <th>ยอดรวม</th>
                </tr>
              </thead>
              <tbody>
                {filteredSales.slice(0, 50).map((sale) => (
                  <tr key={sale.id}>
                    <td>{new Date(sale.date).toLocaleDateString('th-TH')}</td>
                    <td>{stations.find(s => s.id === sale.stationId)?.code || '-'}</td>
                    <td>{sale.fuelType}</td>
                    <td>{sale.paymentType}</td>
                    <td>{sale.quantity.toLocaleString()} ลิตร</td>
                    <td className="font-medium">{formatCurrency(sale.totalAmount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filteredSales.length > 50 && (
            <div className="p-4 text-center text-sm text-gray-500">
              แสดง 50 จาก {filteredSales.length} รายการ - ส่งออก Excel เพื่อดูข้อมูลทั้งหมด
            </div>
          )}
        </div>
      )}

      {reportType === 'purchases' && (
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">รายละเอียดการซื้อ</h3>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>วันที่</th>
                  <th>สาขา</th>
                  <th>ชนิดน้ำมัน</th>
                  <th>ปริมาณ</th>
                  <th>ราคา/ลิตร</th>
                  <th>ยอดรวม</th>
                </tr>
              </thead>
              <tbody>
                {filteredPurchases.slice(0, 50).map((purchase) => (
                  <tr key={purchase.id}>
                    <td>{new Date(purchase.date).toLocaleDateString('th-TH')}</td>
                    <td>{stations.find(s => s.id === purchase.stationId)?.code || '-'}</td>
                    <td>{purchase.fuelType}</td>
                    <td>{purchase.quantity.toLocaleString()} ลิตร</td>
                    <td>{purchase.pricePerLiter.toFixed(2)}</td>
                    <td className="font-medium">{formatCurrency(purchase.totalAmount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
