import React from 'react';
import {
  Fuel,
  TrendingUp,
  DollarSign,
  Package,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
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
  Cell,
  LineChart,
  Line
} from 'recharts';
import { useAppStore } from '../store/appStore';
import { FUEL_TYPES } from '../types';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FFC658'];

export const Dashboard: React.FC = () => {
  const { stations, sales, purchases, selectedStationId } = useAppStore();

  // Filter data by selected station
  const filteredSales = selectedStationId
    ? sales.filter(s => s.stationId === selectedStationId)
    : sales;

  const filteredPurchases = selectedStationId
    ? purchases.filter(p => p.stationId === selectedStationId)
    : purchases;

  // Calculate totals
  const totalSales = filteredSales.reduce((sum, s) => sum + s.totalAmount, 0);
  const totalPurchases = filteredPurchases.reduce((sum, p) => sum + p.totalAmount, 0);
  const profit = totalSales - totalPurchases;
  const totalVolume = filteredSales.reduce((sum, s) => sum + s.quantity, 0);

  // Sales by fuel type
  const salesByFuel = FUEL_TYPES.map(fuel => ({
    name: fuel,
    value: filteredSales
      .filter(s => s.fuelType === fuel)
      .reduce((sum, s) => sum + s.totalAmount, 0)
  })).filter(item => item.value > 0);

  // Mock weekly data for demo
  const weeklyData = [
    { day: 'จันทร์', sales: 125000, purchases: 100000 },
    { day: 'อังคาร', sales: 132000, purchases: 95000 },
    { day: 'พุธ', sales: 141000, purchases: 110000 },
    { day: 'พฤหัส', sales: 138000, purchases: 102000 },
    { day: 'ศุกร์', sales: 155000, purchases: 120000 },
    { day: 'เสาร์', sales: 175000, purchases: 130000 },
    { day: 'อาทิตย์', sales: 168000, purchases: 125000 }
  ];

  // Station performance
  const stationPerformance = stations.map(station => ({
    name: station.code,
    sales: sales
      .filter(s => s.stationId === station.id)
      .reduce((sum, s) => sum + s.totalAmount, 0)
  }));

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('th-TH', {
      style: 'currency',
      currency: 'THB',
      minimumFractionDigits: 0
    }).format(value);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">แดชบอร์ด</h1>
        <p className="text-sm text-gray-500">
          อัพเดทล่าสุด: {new Date().toLocaleDateString('th-TH')}
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div className="p-2 bg-blue-100 rounded-lg">
              <DollarSign className="w-6 h-6 text-blue-600" />
            </div>
            <span className="flex items-center text-sm text-green-600">
              <ArrowUpRight className="w-4 h-4" />
              12%
            </span>
          </div>
          <p className="mt-4 text-2xl font-bold text-gray-900">
            {formatCurrency(totalSales || 1234567)}
          </p>
          <p className="text-sm text-gray-500">ยอดขายรวม</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div className="p-2 bg-orange-100 rounded-lg">
              <Package className="w-6 h-6 text-orange-600" />
            </div>
            <span className="flex items-center text-sm text-red-600">
              <ArrowDownRight className="w-4 h-4" />
              5%
            </span>
          </div>
          <p className="mt-4 text-2xl font-bold text-gray-900">
            {formatCurrency(totalPurchases || 987654)}
          </p>
          <p className="text-sm text-gray-500">ยอดซื้อรวม</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div className="p-2 bg-green-100 rounded-lg">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
            <span className="flex items-center text-sm text-green-600">
              <ArrowUpRight className="w-4 h-4" />
              8%
            </span>
          </div>
          <p className="mt-4 text-2xl font-bold text-gray-900">
            {formatCurrency(profit || 246913)}
          </p>
          <p className="text-sm text-gray-500">กำไรสุทธิ</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Fuel className="w-6 h-6 text-purple-600" />
            </div>
            <span className="flex items-center text-sm text-green-600">
              <ArrowUpRight className="w-4 h-4" />
              15%
            </span>
          </div>
          <p className="mt-4 text-2xl font-bold text-gray-900">
            {(totalVolume || 45678).toLocaleString()} ลิตร
          </p>
          <p className="text-sm text-gray-500">ปริมาณขาย</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Sales Chart */}
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">ยอดขาย-ซื้อ รายสัปดาห์</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="day" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip
                  formatter={(value: number) => formatCurrency(value)}
                  contentStyle={{ borderRadius: '8px' }}
                />
                <Bar dataKey="sales" name="ยอดขาย" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="purchases" name="ยอดซื้อ" fill="#F97316" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sales by Fuel Type */}
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">สัดส่วนยอดขายตามชนิดน้ำมัน</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={salesByFuel.length > 0 ? salesByFuel : [
                    { name: 'Diesel', value: 45 },
                    { name: 'Gasohol 95', value: 25 },
                    { name: 'Gasohol 91', value: 15 },
                    { name: 'E20', value: 10 },
                    { name: 'Other', value: 5 }
                  ]}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {(salesByFuel.length > 0 ? salesByFuel : []).map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Station Performance */}
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">ยอดขายแยกตามสาขา</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stationPerformance} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis type="number" fontSize={12} />
                <YAxis dataKey="name" type="category" fontSize={12} width={60} />
                <Tooltip
                  formatter={(value: number) => formatCurrency(value)}
                  contentStyle={{ borderRadius: '8px' }}
                />
                <Bar dataKey="sales" fill="#10B981" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Monthly Trend */}
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">แนวโน้มยอดขายรายเดือน</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={[
                  { month: 'ม.ค.', sales: 2400000 },
                  { month: 'ก.พ.', sales: 2210000 },
                  { month: 'มี.ค.', sales: 2290000 },
                  { month: 'เม.ย.', sales: 2000000 },
                  { month: 'พ.ค.', sales: 2181000 },
                  { month: 'มิ.ย.', sales: 2500000 }
                ]}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip
                  formatter={(value: number) => formatCurrency(value)}
                  contentStyle={{ borderRadius: '8px' }}
                />
                <Line
                  type="monotone"
                  dataKey="sales"
                  stroke="#3B82F6"
                  strokeWidth={2}
                  dot={{ fill: '#3B82F6' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-4">กิจกรรมล่าสุด</h3>
        <div className="space-y-4">
          {[
            { action: 'นำเข้าข้อมูลการขาย', station: 'สาขารามอินทรา', time: '5 นาทีที่แล้ว' },
            { action: 'อัพเดทราคาน้ำมัน', station: 'สำนักงานใหญ่', time: '1 ชั่วโมงที่แล้ว' },
            { action: 'สร้างคูปองใหม่', station: 'สาขาบางนา', time: '2 ชั่วโมงที่แล้ว' },
            { action: 'ออกรายงานสต๊อก', station: 'สาขาพระราม 2', time: '3 ชั่วโมงที่แล้ว' }
          ].map((activity, index) => (
            <div key={index} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
              <div>
                <p className="font-medium text-gray-900">{activity.action}</p>
                <p className="text-sm text-gray-500">{activity.station}</p>
              </div>
              <span className="text-sm text-gray-400">{activity.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
