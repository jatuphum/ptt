import React, { useState } from 'react';
import { Truck, Plus, Clock, AlertCircle } from 'lucide-react';
import { useAppStore } from '../store/appStore';
import { v4 as uuidv4 } from 'uuid';
import { FUEL_TYPES } from '../types';
import type { FuelTransfer } from '../types';

export const Transfers: React.FC = () => {
  const { stations, transfers, addTransfer, updateTransfer } = useAppStore();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    fromStationId: '',
    toStationId: '',
    fuelType: 'Diesel' as any,
    quantity: 0,
    pricePerLiter: 0
  });

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('th-TH', {
      style: 'currency',
      currency: 'THB'
    }).format(value);
  };

  const headquarters = stations.find(s => s.isHeadquarters);
  const subStations = stations.filter(s => !s.isHeadquarters);

  // Summary
  const pendingTransfers = transfers.filter(t => t.status === 'pending');
  const deliveredTransfers = transfers.filter(t => t.status === 'delivered');
  const totalReceivables = deliveredTransfers.reduce((sum, t) => sum + t.totalAmount, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const transfer: FuelTransfer = {
      id: uuidv4(),
      fromStationId: formData.fromStationId,
      toStationId: formData.toStationId,
      date: new Date(),
      fuelType: formData.fuelType,
      quantity: formData.quantity,
      pricePerLiter: formData.pricePerLiter,
      totalAmount: formData.quantity * formData.pricePerLiter,
      status: 'pending',
      invoiceNumber: `TR${Date.now().toString().slice(-8)}`
    };

    addTransfer(transfer);
    alert('บันทึกการโอนน้ำมันสำเร็จ');
    setShowForm(false);
    setFormData({
      fromStationId: '',
      toStationId: '',
      fuelType: 'Diesel',
      quantity: 0,
      pricePerLiter: 0
    });
  };

  const handleStatusChange = (id: string, status: FuelTransfer['status']) => {
    updateTransfer(id, {
      status,
      paymentDate: status === 'paid' ? new Date() : undefined
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">โอนน้ำมันระหว่างปั๊ม</h1>
        <button
          onClick={() => setShowForm(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          สร้างรายการโอน
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{pendingTransfers.length}</p>
              <p className="text-sm text-gray-500">รอส่งมอบ</p>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Truck className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{deliveredTransfers.length}</p>
              <p className="text-sm text-gray-500">ส่งมอบแล้ว (รอชำระ)</p>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-100 rounded-lg">
              <AlertCircle className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-red-600">{formatCurrency(totalReceivables)}</p>
              <p className="text-sm text-gray-500">ลูกหนี้คงค้าง</p>
            </div>
          </div>
        </div>
      </div>

      {/* Receivables by Station */}
      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-4">ลูกหนี้แยกตามสาขา</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {subStations.map((station) => {
            const stationDebt = transfers
              .filter(t => t.toStationId === station.id && t.status === 'delivered')
              .reduce((sum, t) => sum + t.totalAmount, 0);

            return (
              <div key={station.id} className="p-4 border border-gray-200 rounded-lg">
                <p className="font-medium text-gray-700">{station.name}</p>
                <p className="text-xl font-bold text-red-600 mt-1">
                  {formatCurrency(stationDebt)}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Transfers Table */}
      <div className="card p-0">
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>เลขที่</th>
                <th>วันที่</th>
                <th>จาก</th>
                <th>ไปยัง</th>
                <th>ชนิดน้ำมัน</th>
                <th>ปริมาณ</th>
                <th>ยอดรวม</th>
                <th>สถานะ</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {transfers.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-8 text-gray-500">
                    ยังไม่มีรายการโอนน้ำมัน
                  </td>
                </tr>
              ) : (
                transfers.map((transfer) => (
                  <tr key={transfer.id}>
                    <td className="font-mono">{transfer.invoiceNumber}</td>
                    <td>{new Date(transfer.date).toLocaleDateString('th-TH')}</td>
                    <td>{stations.find(s => s.id === transfer.fromStationId)?.code || '-'}</td>
                    <td>{stations.find(s => s.id === transfer.toStationId)?.code || '-'}</td>
                    <td>
                      <span className="badge badge-info">{transfer.fuelType}</span>
                    </td>
                    <td>{transfer.quantity.toLocaleString()} ลิตร</td>
                    <td className="font-medium">{formatCurrency(transfer.totalAmount)}</td>
                    <td>
                      {transfer.status === 'pending' && (
                        <span className="badge badge-warning">รอส่งมอบ</span>
                      )}
                      {transfer.status === 'delivered' && (
                        <span className="badge badge-info">รอชำระ</span>
                      )}
                      {transfer.status === 'paid' && (
                        <span className="badge badge-success">ชำระแล้ว</span>
                      )}
                    </td>
                    <td>
                      <div className="flex gap-1">
                        {transfer.status === 'pending' && (
                          <button
                            onClick={() => handleStatusChange(transfer.id, 'delivered')}
                            className="text-blue-600 hover:text-blue-700 text-xs"
                          >
                            ส่งมอบ
                          </button>
                        )}
                        {transfer.status === 'delivered' && (
                          <button
                            onClick={() => handleStatusChange(transfer.id, 'paid')}
                            className="text-green-600 hover:text-green-700 text-xs"
                          >
                            รับชำระ
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Transfer Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
            <h2 className="text-xl font-bold text-gray-900 mb-4">สร้างรายการโอนน้ำมัน</h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  จากสาขา (ต้นทาง)
                </label>
                <select
                  value={formData.fromStationId}
                  onChange={(e) => setFormData({ ...formData, fromStationId: e.target.value })}
                  className="select"
                  required
                >
                  <option value="">-- เลือกสาขา --</option>
                  {headquarters && (
                    <option value={headquarters.id}>{headquarters.name} (HQ)</option>
                  )}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ไปยังสาขา (ปลายทาง)
                </label>
                <select
                  value={formData.toStationId}
                  onChange={(e) => setFormData({ ...formData, toStationId: e.target.value })}
                  className="select"
                  required
                >
                  <option value="">-- เลือกสาขา --</option>
                  {subStations.map((station) => (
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
                  value={formData.fuelType}
                  onChange={(e) => setFormData({ ...formData, fuelType: e.target.value })}
                  className="select"
                >
                  {FUEL_TYPES.map((fuel) => (
                    <option key={fuel} value={fuel}>{fuel}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ปริมาณ (ลิตร)
                </label>
                <input
                  type="number"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: Number(e.target.value) })}
                  className="input"
                  min="1"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ราคา/ลิตร (บาท)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.pricePerLiter}
                  onChange={(e) => setFormData({ ...formData, pricePerLiter: Number(e.target.value) })}
                  className="input"
                  min="0"
                  required
                />
              </div>

              {formData.quantity > 0 && formData.pricePerLiter > 0 && (
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600">ยอดรวม:</p>
                  <p className="text-xl font-bold text-gray-900">
                    {formatCurrency(formData.quantity * formData.pricePerLiter)}
                  </p>
                </div>
              )}

              <div className="flex gap-3 mt-6">
                <button type="submit" className="btn-primary flex-1">
                  บันทึก
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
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
