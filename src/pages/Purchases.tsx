import React, { useState, useRef } from 'react';
import { Upload, Download, FileSpreadsheet, Trash2, Eye } from 'lucide-react';
import { useAppStore } from '../store/appStore';
import { processPurchaseExcel, exportToExcel, generatePurchaseOrder } from '../utils/excelProcessor';
import { FUEL_TYPES } from '../types';

export const Purchases: React.FC = () => {
  const { stations, purchases, addPurchases, clearPurchases, selectedStationId } = useAppStore();
  const [isLoading, setIsLoading] = useState(false);
  const [uploadStation, setUploadStation] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredPurchases = selectedStationId
    ? purchases.filter(p => p.stationId === selectedStationId)
    : purchases;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !uploadStation) {
      alert('กรุณาเลือกสาขาก่อนอัพโหลด');
      return;
    }

    setIsLoading(true);
    try {
      const records = await processPurchaseExcel(file, uploadStation);
      addPurchases(records);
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
    const exportData = filteredPurchases.map(p => ({
      'วันที่': new Date(p.date).toLocaleDateString('th-TH'),
      'ชนิดน้ำมัน': p.fuelType,
      'ปริมาณ (ลิตร)': p.quantity,
      'ราคา/ลิตร': p.pricePerLiter,
      'ยอดรวม': p.totalAmount,
      'เลขใบกำกับ': p.invoiceNumber,
      'สาขา': stations.find(s => s.id === p.stationId)?.name || ''
    }));
    exportToExcel(exportData, 'purchases_report');
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('th-TH', {
      style: 'currency',
      currency: 'THB'
    }).format(value);
  };

  // Summary by fuel type
  const summaryByFuel = FUEL_TYPES.map(fuel => ({
    fuel,
    quantity: filteredPurchases
      .filter(p => p.fuelType === fuel)
      .reduce((sum, p) => sum + p.quantity, 0),
    amount: filteredPurchases
      .filter(p => p.fuelType === fuel)
      .reduce((sum, p) => sum + p.totalAmount, 0)
  })).filter(s => s.quantity > 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">รายการซื้อเข้าน้ำมัน</h1>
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
              id="purchase-upload"
            />
            <label
              htmlFor="purchase-upload"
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

          {filteredPurchases.length > 0 && (
            <button
              onClick={() => clearPurchases(selectedStationId || undefined)}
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
            รองรับไฟล์ .xlsx และ .xls - คอลัมน์ที่ต้องมี: วันที่, ชนิดน้ำมัน, ปริมาณ (ลิตร), ราคา/ลิตร, ยอดรวม, เลขใบกำกับ
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      {summaryByFuel.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
          {summaryByFuel.map((item) => (
            <div key={item.fuel} className="card p-4">
              <p className="text-xs text-gray-500 truncate">{item.fuel}</p>
              <p className="text-lg font-bold text-gray-900">
                {item.quantity.toLocaleString()}
              </p>
              <p className="text-xs text-gray-600">ลิตร</p>
            </div>
          ))}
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
                <th>ปริมาณ (ลิตร)</th>
                <th>ราคา/ลิตร</th>
                <th>ยอดรวม</th>
                <th>เลขใบกำกับ</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filteredPurchases.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-8 text-gray-500">
                    ไม่มีข้อมูล - กรุณานำเข้าข้อมูลจาก Excel
                  </td>
                </tr>
              ) : (
                filteredPurchases.map((purchase) => (
                  <tr key={purchase.id}>
                    <td>{new Date(purchase.date).toLocaleDateString('th-TH')}</td>
                    <td>{stations.find(s => s.id === purchase.stationId)?.code || '-'}</td>
                    <td>
                      <span className="badge badge-info">{purchase.fuelType}</span>
                    </td>
                    <td>{purchase.quantity.toLocaleString()}</td>
                    <td>{purchase.pricePerLiter.toFixed(2)}</td>
                    <td className="font-medium">{formatCurrency(purchase.totalAmount)}</td>
                    <td>{purchase.invoiceNumber}</td>
                    <td>
                      <button
                        onClick={() => {
                          const station = stations.find(s => s.id === purchase.stationId);
                          generatePurchaseOrder(purchase, station?.name || '');
                        }}
                        className="text-blue-600 hover:text-blue-700"
                        title="ออกใบสั่งซื้อ"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Total Summary */}
      {filteredPurchases.length > 0 && (
        <div className="card bg-gray-50">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-gray-700">ยอดซื้อรวมทั้งหมด</span>
            <span className="text-2xl font-bold text-gray-900">
              {formatCurrency(filteredPurchases.reduce((sum, p) => sum + p.totalAmount, 0))}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
