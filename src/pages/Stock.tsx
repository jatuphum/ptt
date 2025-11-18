import React, { useState, useRef } from 'react';
import { Upload, Download, AlertTriangle, CheckCircle } from 'lucide-react';
import { useAppStore } from '../store/appStore';
import { processStockExcel, processBalancePetrelExcel, generateStockSummary } from '../utils/excelProcessor';
import { FUEL_TYPES } from '../types';

export const Stock: React.FC = () => {
  const { stations, stocks, tanks, addStocks, addTanks, selectedStationId } = useAppStore();
  const [isLoading, setIsLoading] = useState(false);
  const [uploadStation, setUploadStation] = useState('');
  const [uploadType, setUploadType] = useState<'stock' | 'tank'>('stock');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredStocks = selectedStationId
    ? stocks.filter(s => s.stationId === selectedStationId)
    : stocks;

  const filteredTanks = selectedStationId
    ? tanks.filter(t => t.stationId === selectedStationId)
    : tanks;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !uploadStation) {
      alert('กรุณาเลือกสาขาก่อนอัพโหลด');
      return;
    }

    setIsLoading(true);
    try {
      if (uploadType === 'stock') {
        const records = await processStockExcel(file, uploadStation);
        addStocks(records);
        alert(`นำเข้าข้อมูลสต๊อกสำเร็จ ${records.length} รายการ`);
      } else {
        const records = await processBalancePetrelExcel(file, uploadStation);
        addTanks(records);
        alert(`นำเข้าข้อมูลถังใต้ดินสำเร็จ ${records.length} รายการ`);
      }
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

  const handleExportStock = () => {
    const station = stations.find(s => s.id === selectedStationId);
    generateStockSummary(filteredStocks, station?.name || 'all_stations');
  };

  const formatNumber = (value: number) => value.toLocaleString();

  // Calculate current stock levels
  const currentStockByFuel = FUEL_TYPES.map(fuel => {
    const latestStock = filteredStocks
      .filter(s => s.fuelType === fuel)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];

    return {
      fuel,
      closing: latestStock?.closingStock || 0,
      capacity: latestStock?.tankCapacity || 0
    };
  }).filter(s => s.capacity > 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">สต๊อกน้ำมัน</h1>
      </div>

      {/* Upload Section */}
      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-4">นำเข้าข้อมูล</h3>
        <div className="flex flex-wrap items-end gap-4">
          <div className="min-w-[150px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              ประเภทข้อมูล
            </label>
            <select
              value={uploadType}
              onChange={(e) => setUploadType(e.target.value as 'stock' | 'tank')}
              className="select"
            >
              <option value="stock">สต๊อกน้ำมัน</option>
              <option value="tank">ถังใต้ดิน (Balance Petrel)</option>
            </select>
          </div>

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
              id="stock-upload"
            />
            <label
              htmlFor="stock-upload"
              className={`btn-primary flex items-center gap-2 cursor-pointer ${
                isLoading || !uploadStation ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              <Upload className="w-4 h-4" />
              {isLoading ? 'กำลังนำเข้า...' : 'อัพโหลด Excel'}
            </label>
          </div>

          <button onClick={handleExportStock} className="btn-secondary flex items-center gap-2">
            <Download className="w-4 h-4" />
            ส่งออกสรุปสต๊อก
          </button>
        </div>
      </div>

      {/* Current Stock Levels */}
      {currentStockByFuel.length > 0 && (
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">ระดับสต๊อกปัจจุบัน</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {currentStockByFuel.map((item) => {
              const percentage = (item.closing / item.capacity) * 100;
              const status = percentage <= 10 ? 'critical' : percentage <= 25 ? 'low' : 'normal';

              return (
                <div key={item.fuel} className="p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-gray-700">{item.fuel}</span>
                    {status === 'critical' && (
                      <span className="badge badge-danger">วิกฤต</span>
                    )}
                    {status === 'low' && (
                      <span className="badge badge-warning">ต่ำ</span>
                    )}
                    {status === 'normal' && (
                      <span className="badge badge-success">ปกติ</span>
                    )}
                  </div>
                  <div className="text-2xl font-bold text-gray-900">
                    {formatNumber(item.closing)}
                  </div>
                  <div className="text-sm text-gray-500">
                    / {formatNumber(item.capacity)} ลิตร
                  </div>
                  <div className="mt-2 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        status === 'critical'
                          ? 'bg-red-500'
                          : status === 'low'
                          ? 'bg-yellow-500'
                          : 'bg-green-500'
                      }`}
                      style={{ width: `${Math.min(percentage, 100)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Underground Tanks */}
      {filteredTanks.length > 0 && (
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">ถังน้ำมันใต้ดิน</h3>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>เลขถัง</th>
                  <th>ชนิดน้ำมัน</th>
                  <th>ความจุ</th>
                  <th>ปริมาณปัจจุบัน</th>
                  <th>%</th>
                  <th>สถานะ</th>
                  <th>วัดล่าสุด</th>
                </tr>
              </thead>
              <tbody>
                {filteredTanks.map((tank) => {
                  const percentage = (tank.currentLevel / tank.capacity) * 100;
                  return (
                    <tr key={tank.id}>
                      <td className="font-medium">{tank.tankNumber}</td>
                      <td>
                        <span className="badge badge-info">{tank.fuelType}</span>
                      </td>
                      <td>{formatNumber(tank.capacity)} ลิตร</td>
                      <td>{formatNumber(tank.currentLevel)} ลิตร</td>
                      <td>{percentage.toFixed(1)}%</td>
                      <td>
                        {tank.status === 'critical' && (
                          <span className="badge badge-danger flex items-center gap-1 w-fit">
                            <AlertTriangle className="w-3 h-3" />
                            วิกฤต
                          </span>
                        )}
                        {tank.status === 'low' && (
                          <span className="badge badge-warning">ต่ำ</span>
                        )}
                        {tank.status === 'normal' && (
                          <span className="badge badge-success flex items-center gap-1 w-fit">
                            <CheckCircle className="w-3 h-3" />
                            ปกติ
                          </span>
                        )}
                      </td>
                      <td>{new Date(tank.lastMeasured).toLocaleDateString('th-TH')}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Stock History */}
      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-4">ประวัติสต๊อก</h3>
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>วันที่</th>
                <th>สาขา</th>
                <th>ชนิดน้ำมัน</th>
                <th>สต๊อกเปิด</th>
                <th>ซื้อเข้า</th>
                <th>ขายออก</th>
                <th>โอนย้าย</th>
                <th>สต๊อกปิด</th>
              </tr>
            </thead>
            <tbody>
              {filteredStocks.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-8 text-gray-500">
                    ไม่มีข้อมูล - กรุณานำเข้าข้อมูลจาก Excel
                  </td>
                </tr>
              ) : (
                filteredStocks.map((stock) => (
                  <tr key={stock.id}>
                    <td>{new Date(stock.date).toLocaleDateString('th-TH')}</td>
                    <td>{stations.find(s => s.id === stock.stationId)?.code || '-'}</td>
                    <td>
                      <span className="badge badge-info">{stock.fuelType}</span>
                    </td>
                    <td>{formatNumber(stock.openingStock)}</td>
                    <td className="text-green-600">+{formatNumber(stock.purchased)}</td>
                    <td className="text-red-600">-{formatNumber(stock.sold)}</td>
                    <td>{formatNumber(stock.transferred)}</td>
                    <td className="font-medium">{formatNumber(stock.closingStock)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
