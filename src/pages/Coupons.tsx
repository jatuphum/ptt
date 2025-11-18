import React, { useState } from 'react';
import { Plus, Search, Ticket, Gift, CheckCircle, XCircle } from 'lucide-react';
import { useAppStore } from '../store/appStore';
import { v4 as uuidv4 } from 'uuid';
import { FUEL_TYPES } from '../types';
import type { Coupon, Customer } from '../types';

export const Coupons: React.FC = () => {
  const {
    stations,
    coupons,
    customers,
    campaigns,
    addCoupon,
    addCustomer,
    useCoupon,
    selectedStationId
  } = useAppStore();

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showUseForm, setShowUseForm] = useState(false);
  const [searchPhone, setSearchPhone] = useState('');
  const [activeTab, setActiveTab] = useState<'coupons' | 'customers' | 'campaigns'>('coupons');

  const [couponForm, setCouponForm] = useState({
    customerPhone: '',
    customerName: '',
    fuelType: 'Diesel' as any,
    amount: 500,
    expiryDays: 30,
    stationId: ''
  });

  const [useForm, setUseForm] = useState({
    couponCode: '',
    amount: 0
  });

  // Filter coupons
  const filteredCoupons = selectedStationId
    ? coupons.filter(c => c.stationId === selectedStationId)
    : coupons;

  const searchedCustomers = searchPhone
    ? customers.filter(c => c.phone.includes(searchPhone) || c.memberId.includes(searchPhone))
    : customers;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('th-TH', {
      style: 'currency',
      currency: 'THB'
    }).format(value);
  };

  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();

    // Find or create customer
    let customer = customers.find(c => c.phone === couponForm.customerPhone);
    if (!customer) {
      const newCustomer: Customer = {
        id: uuidv4(),
        name: couponForm.customerName,
        phone: couponForm.customerPhone,
        memberId: `M${Date.now().toString().slice(-6)}`,
        totalCouponBalance: 0,
        coupons: [],
        createdAt: new Date()
      };
      addCustomer(newCustomer);
      customer = newCustomer;
    }

    // Create coupon
    const coupon: Coupon = {
      id: uuidv4(),
      code: `CP${Date.now().toString().slice(-8)}`,
      customerId: customer.id,
      stationId: couponForm.stationId,
      fuelType: couponForm.fuelType,
      amount: couponForm.amount,
      remainingAmount: couponForm.amount,
      issuedDate: new Date(),
      expiryDate: new Date(Date.now() + couponForm.expiryDays * 24 * 60 * 60 * 1000),
      status: 'active'
    };

    addCoupon(coupon);
    alert(`สร้างคูปองสำเร็จ: ${coupon.code}`);
    setShowCreateForm(false);
    setCouponForm({
      customerPhone: '',
      customerName: '',
      fuelType: 'Diesel',
      amount: 500,
      expiryDays: 30,
      stationId: ''
    });
  };

  const handleUseCoupon = (e: React.FormEvent) => {
    e.preventDefault();

    const coupon = coupons.find(c => c.code === useForm.couponCode);
    if (!coupon) {
      alert('ไม่พบคูปอง');
      return;
    }

    if (coupon.status !== 'active') {
      alert('คูปองไม่สามารถใช้งานได้');
      return;
    }

    if (useForm.amount > coupon.remainingAmount) {
      alert(`ยอดคงเหลือไม่เพียงพอ (เหลือ ${formatCurrency(coupon.remainingAmount)})`);
      return;
    }

    useCoupon(coupon.id, useForm.amount);
    alert('ใช้คูปองสำเร็จ');
    setShowUseForm(false);
    setUseForm({ couponCode: '', amount: 0 });
  };

  // Summary stats
  const activeCoupons = filteredCoupons.filter(c => c.status === 'active');
  const totalActive = activeCoupons.reduce((sum, c) => sum + c.remainingAmount, 0);
  const usedCoupons = filteredCoupons.filter(c => c.status === 'used');
  const expiredCoupons = filteredCoupons.filter(c => c.status === 'expired');

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">ระบบคูปองน้ำมัน</h1>
        <div className="flex gap-2">
          <button
            onClick={() => setShowUseForm(true)}
            className="btn-secondary flex items-center gap-2"
          >
            <CheckCircle className="w-4 h-4" />
            ใช้คูปอง
          </button>
          <button
            onClick={() => setShowCreateForm(true)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            สร้างคูปอง
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <Ticket className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{activeCoupons.length}</p>
              <p className="text-sm text-gray-500">คูปองใช้งานได้</p>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Gift className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalActive)}</p>
              <p className="text-sm text-gray-500">มูลค่าคงเหลือ</p>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gray-100 rounded-lg">
              <CheckCircle className="w-6 h-6 text-gray-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{usedCoupons.length}</p>
              <p className="text-sm text-gray-500">ใช้แล้ว</p>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-100 rounded-lg">
              <XCircle className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{expiredCoupons.length}</p>
              <p className="text-sm text-gray-500">หมดอายุ</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex gap-8">
          {[
            { key: 'coupons', label: 'คูปองทั้งหมด' },
            { key: 'customers', label: 'ลูกค้า' },
            { key: 'campaigns', label: 'แคมเปญ' }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`py-3 border-b-2 font-medium text-sm ${
                activeTab === tab.key
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Coupons Tab */}
      {activeTab === 'coupons' && (
        <div className="card p-0">
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>รหัสคูปอง</th>
                  <th>ลูกค้า</th>
                  <th>ชนิดน้ำมัน</th>
                  <th>มูลค่า</th>
                  <th>คงเหลือ</th>
                  <th>วันหมดอายุ</th>
                  <th>สถานะ</th>
                </tr>
              </thead>
              <tbody>
                {filteredCoupons.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-8 text-gray-500">
                      ยังไม่มีคูปอง
                    </td>
                  </tr>
                ) : (
                  filteredCoupons.map((coupon) => {
                    const customer = customers.find(c => c.id === coupon.customerId);
                    return (
                      <tr key={coupon.id}>
                        <td className="font-mono font-medium">{coupon.code}</td>
                        <td>{customer?.name || '-'}</td>
                        <td>
                          <span className="badge badge-info">{coupon.fuelType}</span>
                        </td>
                        <td>{formatCurrency(coupon.amount)}</td>
                        <td className="font-medium">{formatCurrency(coupon.remainingAmount)}</td>
                        <td>{new Date(coupon.expiryDate).toLocaleDateString('th-TH')}</td>
                        <td>
                          {coupon.status === 'active' && (
                            <span className="badge badge-success">ใช้งานได้</span>
                          )}
                          {coupon.status === 'used' && (
                            <span className="badge bg-gray-100 text-gray-800">ใช้แล้ว</span>
                          )}
                          {coupon.status === 'expired' && (
                            <span className="badge badge-danger">หมดอายุ</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Customers Tab */}
      {activeTab === 'customers' && (
        <div className="space-y-4">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="ค้นหาด้วยเบอร์โทร หรือรหัสสมาชิก"
              value={searchPhone}
              onChange={(e) => setSearchPhone(e.target.value)}
              className="input pl-10"
            />
          </div>

          <div className="card p-0">
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>รหัสสมาชิก</th>
                    <th>ชื่อ</th>
                    <th>โทรศัพท์</th>
                    <th>คูปองคงเหลือ</th>
                    <th>วันที่สมัคร</th>
                  </tr>
                </thead>
                <tbody>
                  {searchedCustomers.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center py-8 text-gray-500">
                        ไม่พบข้อมูลลูกค้า
                      </td>
                    </tr>
                  ) : (
                    searchedCustomers.map((customer) => {
                      const customerCoupons = coupons.filter(
                        c => c.customerId === customer.id && c.status === 'active'
                      );
                      const totalBalance = customerCoupons.reduce(
                        (sum, c) => sum + c.remainingAmount,
                        0
                      );
                      return (
                        <tr key={customer.id}>
                          <td className="font-mono">{customer.memberId}</td>
                          <td className="font-medium">{customer.name}</td>
                          <td>{customer.phone}</td>
                          <td className="font-medium text-green-600">
                            {formatCurrency(totalBalance)}
                          </td>
                          <td>{new Date(customer.createdAt).toLocaleDateString('th-TH')}</td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Campaigns Tab */}
      {activeTab === 'campaigns' && (
        <div className="card p-0">
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>ชื่อแคมเปญ</th>
                  <th>รายละเอียด</th>
                  <th>ส่วนลด</th>
                  <th>ระยะเวลา</th>
                  <th>สถานะ</th>
                </tr>
              </thead>
              <tbody>
                {campaigns.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-8 text-gray-500">
                      ยังไม่มีแคมเปญ
                    </td>
                  </tr>
                ) : (
                  campaigns.map((campaign) => (
                    <tr key={campaign.id}>
                      <td className="font-medium">{campaign.name}</td>
                      <td>{campaign.description}</td>
                      <td>{campaign.discountPercent}%</td>
                      <td>
                        {new Date(campaign.startDate).toLocaleDateString('th-TH')} -{' '}
                        {new Date(campaign.endDate).toLocaleDateString('th-TH')}
                      </td>
                      <td>
                        {campaign.isActive ? (
                          <span className="badge badge-success">ใช้งาน</span>
                        ) : (
                          <span className="badge bg-gray-100 text-gray-800">ปิด</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create Coupon Modal */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
            <h2 className="text-xl font-bold text-gray-900 mb-4">สร้างคูปองใหม่</h2>

            <form onSubmit={handleCreateCoupon} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  เบอร์โทรลูกค้า
                </label>
                <input
                  type="tel"
                  value={couponForm.customerPhone}
                  onChange={(e) => setCouponForm({ ...couponForm, customerPhone: e.target.value })}
                  className="input"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ชื่อลูกค้า
                </label>
                <input
                  type="text"
                  value={couponForm.customerName}
                  onChange={(e) => setCouponForm({ ...couponForm, customerName: e.target.value })}
                  className="input"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  สาขา
                </label>
                <select
                  value={couponForm.stationId}
                  onChange={(e) => setCouponForm({ ...couponForm, stationId: e.target.value })}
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
                  value={couponForm.fuelType}
                  onChange={(e) => setCouponForm({ ...couponForm, fuelType: e.target.value })}
                  className="select"
                >
                  {FUEL_TYPES.map((fuel) => (
                    <option key={fuel} value={fuel}>{fuel}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  มูลค่า (บาท)
                </label>
                <input
                  type="number"
                  value={couponForm.amount}
                  onChange={(e) => setCouponForm({ ...couponForm, amount: Number(e.target.value) })}
                  className="input"
                  min="100"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  อายุคูปอง (วัน)
                </label>
                <input
                  type="number"
                  value={couponForm.expiryDays}
                  onChange={(e) => setCouponForm({ ...couponForm, expiryDays: Number(e.target.value) })}
                  className="input"
                  min="1"
                  required
                />
              </div>

              <div className="flex gap-3 mt-6">
                <button type="submit" className="btn-primary flex-1">
                  สร้างคูปอง
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="btn-secondary flex-1"
                >
                  ยกเลิก
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Use Coupon Modal */}
      {showUseForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
            <h2 className="text-xl font-bold text-gray-900 mb-4">ใช้คูปอง</h2>

            <form onSubmit={handleUseCoupon} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  รหัสคูปอง
                </label>
                <input
                  type="text"
                  value={useForm.couponCode}
                  onChange={(e) => setUseForm({ ...useForm, couponCode: e.target.value })}
                  className="input"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  จำนวนเงินที่ใช้ (บาท)
                </label>
                <input
                  type="number"
                  value={useForm.amount}
                  onChange={(e) => setUseForm({ ...useForm, amount: Number(e.target.value) })}
                  className="input"
                  min="1"
                  required
                />
              </div>

              <div className="flex gap-3 mt-6">
                <button type="submit" className="btn-success flex-1">
                  ยืนยันใช้คูปอง
                </button>
                <button
                  type="button"
                  onClick={() => setShowUseForm(false)}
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
