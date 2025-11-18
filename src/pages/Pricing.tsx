import React, { useState } from 'react';
import { TrendingUp, TrendingDown, DollarSign, Calculator, History } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';
import { useAppStore } from '../store/appStore';
import { v4 as uuidv4 } from 'uuid';
import { FUEL_TYPES } from '../types';

export const Pricing: React.FC = () => {
  const {
    stations,
    sales,
    purchases,
    priceHistory,
    addPriceChange,
    selectedStationId
  } = useAppStore();

  const [showPriceForm, setShowPriceForm] = useState(false);
  const [priceForm, setPriceForm] = useState({
    fuelType: 'Diesel' as any,
    newPrice: 0,
    stationId: ''
  });

  const filteredSales = selectedStationId
    ? sales.filter(s => s.stationId === selectedStationId)
    : sales;

  const filteredPurchases = selectedStationId
    ? purchases.filter(p => p.stationId === selectedStationId)
    : purchases;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('th-TH', {
      style: 'currency',
      currency: 'THB'
    }).format(value);
  };

  // Calculate profit/loss
  const totalSales = filteredSales.reduce((sum, s) => sum + s.totalAmount, 0);
  const totalPurchases = filteredPurchases.reduce((sum, p) => sum + p.totalAmount, 0);
  const totalProfit = totalSales - totalPurchases;
  const profitMargin = totalSales > 0 ? (totalProfit / totalSales) * 100 : 0;

  // Calculate by fuel type
  const profitByFuel = FUEL_TYPES.map(fuel => {
    const fuelSales = filteredSales
      .filter(s => s.fuelType === fuel)
      .reduce((sum, s) => sum + s.totalAmount, 0);
    const fuelPurchases = filteredPurchases
      .filter(p => p.fuelType === fuel)
      .reduce((sum, p) => sum + p.totalAmount, 0);
    return {
      fuel,
      sales: fuelSales,
      purchases: fuelPurchases,
      profit: fuelSales - fuelPurchases
    };
  }).filter(item => item.sales > 0 || item.purchases > 0);

  // Mock daily profit data
  const dailyProfitData = [
    { date: '1', profit: 25000 },
    { date: '2', profit: 28000 },
    { date: '3', profit: 22000 },
    { date: '4', profit: 31000 },
    { date: '5', profit: 27000 },
    { date: '6', profit: 35000 },
    { date: '7', profit: 33000 },
    { date: '8', profit: 29000 },
    { date: '9', profit: 32000 },
    { date: '10', profit: 38000 }
  ];

  // Get current prices (mock)
  const currentPrices = FUEL_TYPES.map(fuel => ({
    fuel,
    price: 35.50 + Math.random() * 5
  }));

  const handlePriceChange = (e: React.FormEvent) => {
    e.preventDefault();

    const currentPrice = currentPrices.find(p => p.fuel === priceForm.fuelType)?.price || 0;

    addPriceChange({
      id: uuidv4(),
      stationId: priceForm.stationId,
      fuelType: priceForm.fuelType,
      oldPrice: currentPrice,
      newPrice: priceForm.newPrice,
      effectiveDate: new Date(),
      updatedBy: 'Admin'
    });

    alert('อัพเดทราคาสำเร็จ');
    setShowPriceForm(false);
    setPriceForm({ fuelType: 'Diesel', newPrice: 0, stationId: '' });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">ราคาและกำไร</h1>
        <button
          onClick={() => setShowPriceForm(true)}
          className="btn-primary flex items-center gap-2"
        >
          <DollarSign className="w-4 h-4" />
          ปรับราคาน้ำมัน
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalSales || 1500000)}</p>
              <p className="text-sm text-gray-500">ยอดขายรวม</p>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-100 rounded-lg">
              <TrendingDown className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalPurchases || 1200000)}</p>
              <p className="text-sm text-gray-500">ต้นทุนรวม</p>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${totalProfit >= 0 ? 'bg-green-100' : 'bg-red-100'}`}>
              <Calculator className={`w-6 h-6 ${totalProfit >= 0 ? 'text-green-600' : 'text-red-600'}`} />
            </div>
            <div>
              <p className={`text-2xl font-bold ${totalProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {formatCurrency(totalProfit || 300000)}
              </p>
              <p className="text-sm text-gray-500">กำไร/ขาดทุน</p>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <DollarSign className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-blue-600">{(profitMargin || 20).toFixed(1)}%</p>
              <p className="text-sm text-gray-500">อัตรากำไร</p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Profit Chart */}
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">กำไรรายวัน (10 วันล่าสุด)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dailyProfitData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip
                  formatter={(value: number) => formatCurrency(value)}
                  contentStyle={{ borderRadius: '8px' }}
                />
                <Line
                  type="monotone"
                  dataKey="profit"
                  stroke="#10B981"
                  strokeWidth={2}
                  dot={{ fill: '#10B981' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Profit by Fuel Type */}
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">กำไรแยกตามชนิดน้ำมัน</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={profitByFuel.length > 0 ? profitByFuel : [
                  { fuel: 'Diesel', profit: 150000 },
                  { fuel: 'Gasohol 95', profit: 80000 },
                  { fuel: 'Gasohol 91', profit: 45000 },
                  { fuel: 'E20', profit: 25000 }
                ]}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="fuel" fontSize={10} />
                <YAxis fontSize={12} />
                <Tooltip
                  formatter={(value: number) => formatCurrency(value)}
                  contentStyle={{ borderRadius: '8px' }}
                />
                <Bar dataKey="profit" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Current Prices */}
      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-4">ราคาน้ำมันปัจจุบัน</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
          {currentPrices.map((item) => (
            <div key={item.fuel} className="p-4 bg-gray-50 rounded-lg text-center">
              <p className="text-xs text-gray-500 mb-1">{item.fuel}</p>
              <p className="text-xl font-bold text-gray-900">{item.price.toFixed(2)}</p>
              <p className="text-xs text-gray-500">บาท/ลิตร</p>
            </div>
          ))}
        </div>
      </div>

      {/* Profit Detail Table */}
      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-4">รายละเอียดกำไร-ขาดทุน</h3>
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>ชนิดน้ำมัน</th>
                <th>ยอดขาย</th>
                <th>ต้นทุน</th>
                <th>กำไร/ขาดทุน</th>
                <th>อัตรากำไร</th>
              </tr>
            </thead>
            <tbody>
              {(profitByFuel.length > 0 ? profitByFuel : [
                { fuel: 'Diesel', sales: 600000, purchases: 480000, profit: 120000 },
                { fuel: 'Gasohol 95', sales: 400000, purchases: 320000, profit: 80000 },
                { fuel: 'Gasohol 91', sales: 300000, purchases: 255000, profit: 45000 },
                { fuel: 'E20', sales: 200000, purchases: 175000, profit: 25000 }
              ]).map((item) => {
                const margin = item.sales > 0 ? (item.profit / item.sales) * 100 : 0;
                return (
                  <tr key={item.fuel}>
                    <td>
                      <span className="badge badge-info">{item.fuel}</span>
                    </td>
                    <td>{formatCurrency(item.sales)}</td>
                    <td>{formatCurrency(item.purchases)}</td>
                    <td className={`font-medium ${item.profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {formatCurrency(item.profit)}
                    </td>
                    <td>{margin.toFixed(1)}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Price History */}
      {priceHistory.length > 0 && (
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <History className="w-5 h-5" />
            ประวัติการปรับราคา
          </h3>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>วันที่</th>
                  <th>สาขา</th>
                  <th>ชนิดน้ำมัน</th>
                  <th>ราคาเดิม</th>
                  <th>ราคาใหม่</th>
                  <th>การเปลี่ยนแปลง</th>
                  <th>ผู้อัพเดท</th>
                </tr>
              </thead>
              <tbody>
                {priceHistory.map((history) => {
                  const change = history.newPrice - history.oldPrice;
                  return (
                    <tr key={history.id}>
                      <td>{new Date(history.effectiveDate).toLocaleDateString('th-TH')}</td>
                      <td>{stations.find(s => s.id === history.stationId)?.code || '-'}</td>
                      <td>
                        <span className="badge badge-info">{history.fuelType}</span>
                      </td>
                      <td>{history.oldPrice.toFixed(2)}</td>
                      <td className="font-medium">{history.newPrice.toFixed(2)}</td>
                      <td className={change >= 0 ? 'text-red-600' : 'text-green-600'}>
                        {change >= 0 ? '+' : ''}{change.toFixed(2)}
                      </td>
                      <td>{history.updatedBy}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Price Change Modal */}
      {showPriceForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
            <h2 className="text-xl font-bold text-gray-900 mb-4">ปรับราคาน้ำมัน</h2>

            <form onSubmit={handlePriceChange} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  สาขา
                </label>
                <select
                  value={priceForm.stationId}
                  onChange={(e) => setPriceForm({ ...priceForm, stationId: e.target.value })}
                  className="select"
                  required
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
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ชนิดน้ำมัน
                </label>
                <select
                  value={priceForm.fuelType}
                  onChange={(e) => setPriceForm({ ...priceForm, fuelType: e.target.value })}
                  className="select"
                >
                  {FUEL_TYPES.map((fuel) => (
                    <option key={fuel} value={fuel}>{fuel}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ราคาใหม่ (บาท/ลิตร)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={priceForm.newPrice}
                  onChange={(e) => setPriceForm({ ...priceForm, newPrice: Number(e.target.value) })}
                  className="input"
                  min="0"
                  required
                />
              </div>

              <div className="flex gap-3 mt-6">
                <button type="submit" className="btn-primary flex-1">
                  บันทึก
                </button>
                <button
                  type="button"
                  onClick={() => setShowPriceForm(false)}
                  className="btn-secondary flex-1"
                >
                  ยกเลิก
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
