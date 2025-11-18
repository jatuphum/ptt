import React, { useState, useRef } from 'react';
import { Upload, Download, FileSpreadsheet, Trash2, Receipt } from 'lucide-react';
import { useAppStore } from '../store/appStore';
import { processSalesExcel, exportToExcel, generateReceipt } from '../utils/excelProcessor';
import { FUEL_TYPES, PAYMENT_TYPES } from '../types';

export const Sales: React.FC = () => {
  const { stations, sales, addSales, clearSales, selectedStationId } = useAppStore();
  const [isLoading, setIsLoading] = useState(false);
  const [uploadStation, setUploadStation] = useState('');
  const [filterFuel, setFilterFuel] = useState('');
  const [filterPayment, setFilterPayment] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  let filteredSales = selectedStationId
    ? sales.filter(s => s.stationId === selectedStationId)
    : sales;

  if (filterFuel) {
    filteredSales = filteredSales.filter(s => s.fuelType === filterFuel);
  }

  if (filterPayment) {
    filteredSales = filteredSales.filter(s => s.paymentType === filterPayment);
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !uploadStation) {
      alert('กรุณาเลือกสาขาก่อนอัพโหลด');
      return;
    }

    setIsLoading(true);
    try {
      const records = await processSalesExcel(file, uploadStation);
      addSales(records);
      alert(`นำเข้าข้อมูลสำเร็จ ${records.length} รายการ`);
    } catch (error) {
      alert('เกิดข้อผิดพลาดในการนำเข้าข้อมูล');
      console.error(error);
    } finally {
      setIsLoading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleExport = () => {
    const exportData = filteredSales.map(s => ({
      'วันที่': new Date(s.date).toLocaleDateString('th-TH'),
      'ชนิดน้ำมัน': s.fuelType,
      'ประเภทชำระ': s.paymentType,
      'ปริมาณ (ลิตร)': s.quantity,
      'ราคา/ลิตร': s.pricePerLiter,
      'ยอดรวม': s.totalAmount,
      'รหัสพนักงาน': s.employeeId,
      'เลขใบเสร็จ': s.receiptNumber,
      'สาขา': stations.find(st => st.id === s.stationId)?.name || ''
    }));
    exportToExcel(exportData, 'sales_report');
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('th-TH', {
      style: 'currency',
      currency: 'THB'
    }).format(value);
  };

  // Summary by payment type
  const summaryByPayment = PAYMENT_TYPES.map(payment => ({
    payment,
    amount: filteredSales
      .filter(s => s.paymentType === payment)
      .reduce((sum, s) => sum + s.totalAmount, 0)
  })).filter(s => s.amount > 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">รายการขายน้ำมัน</h1>
      </div>

      {/* Upload Section */}
      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-4">นำเข้าข้อมูลจาก Excel</h3>
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              เลือกสาขา
            </label>
            <select
              value={uploadStation}
              onChange={(e) => setUploadStation(e.target.value)}
              className="select"
            >
              <option value="">-- เลือกสาขา --</option>
              {stations.map((station) => (
                <option key={station.id} value={station.id}>
                  {station.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFileUpload}
              className="hidden"
              id="sales-upload"
            />
            <label
              htmlFor="sales-upload"
              className={`btn-primary flex items-center gap-2 cursor-pointer ${
                isLoading || !uploadStation ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              <Upload className="w-4 h-4" />
              {isLoading ? 'กำลังนำเข้า...' : 'อัพโหลด Excel'}
            </label>
          </div>

          <button onClick={handleExport} className="btn-secondary flex items-center gap-2">
            <Download className="w-4 h-4" />
            ส่งออก Excel
          </button>

          {filteredSales.length > 0 && (
            <button
              onClick={() => clearSales(selectedStationId || undefined)}
              className="btn-danger flex items-center gap-2"
            >
              <Trash2 className="w-4 h-4" />
              ล้างข้อมูล
            </button>
          )}
        </div>

        <div className="mt-4 p-4 bg-blue-50 rounded-lg">
          <p className="text-sm text-blue-700">
            <FileSpreadsheet className="w-4 h-4 inline mr-2" />
            คอลัมน์ที่ต้องมี: วันที่, ชนิดน้ำมัน, ประเภทชำระ, ปริมาณ (ลิตร), ราคา/ลิตร, ยอดรวม, รหัสพนักงาน, เลขใบเสร็จ
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-4">กรองข้อมูล</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              ชนิดน้ำมัน
            </label>
            <select
              value={filterFuel}
              onChange={(e) => setFilterFuel(e.target.value)}
              className="select"
            >
              <option value="">ทั้งหมด</option>
              {FUEL_TYPES.map((fuel) => (
                <option key={fuel} value={fuel}>{fuel}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              ประเภทชำระเงิน
            </label>
            <select
              value={filterPayment}
              onChange={(e) => setFilterPayment(e.target.value)}
              className="select"
            >
              <option value="">ทั้งหมด</option>
              {PAYMENT_TYPES.map((payment) => (
                <option key={payment} value={payment}>{payment}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Summary by Payment */}
      {summaryByPayment.length > 0 && (
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">สรุปยอดตามประเภทชำระ</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {summaryByPayment.slice(0, 10).map((item) => (
              <div key={item.payment} className="p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-500 truncate">{item.payment}</p>
                <p className="font-bold text-gray-900">
                  {formatCurrency(item.amount)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Data Table */}
      <div className="card p-0">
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
                <th>พนักงาน</th>
                <th>ใบเสร็จ</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filteredSales.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-8 text-gray-500">
                    ไม่มีข้อมูล - กรุณานำเข้าข้อมูลจาก Excel
                  </td>
                </tr>
              ) : (
                filteredSales.slice(0, 100).map((sale) => (
                  <tr key={sale.id}>
                    <td>{new Date(sale.date).toLocaleDateString('th-TH')}</td>
                    <td>{stations.find(s => s.id === sale.stationId)?.code || '-'}</td>
                    <td>
                      <span className="badge badge-info">{sale.fuelType}</span>
                    </td>
                    <td>
                      <span className="badge badge-success">{sale.paymentType}</span>
                    </td>
                    <td>{sale.quantity.toLocaleString()} ลิตร</td>
                    <td className="font-medium">{formatCurrency(sale.totalAmount)}</td>
                    <td>{sale.employeeId}</td>
                    <td>{sale.receiptNumber}</td>
                    <td>
                      <button
                        onClick={() => {
                          const station = stations.find(s => s.id === sale.stationId);
                          generateReceipt(sale, station?.name || '');
                        }}
                        className="text-blue-600 hover:text-blue-700"
                        title="ออกใบเสร็จ"
                      >
                        <Receipt className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {filteredSales.length > 100 && (
          <div className="p-4 text-center text-sm text-gray-500">
            แสดง 100 จาก {filteredSales.length} รายการ
          </div>
        )}
      </div>

      {/* Total Summary */}
      {filteredSales.length > 0 && (
        <div className="card bg-green-50">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-gray-700">ยอดขายรวมทั้งหมด</span>
            <span className="text-2xl font-bold text-green-600">
              {formatCurrency(filteredSales.reduce((sum, s) => sum + s.totalAmount, 0))}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
