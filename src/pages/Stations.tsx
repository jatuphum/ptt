import React, { useState } from 'react';
import { Building2, Plus, Edit2, Phone, MapPin, Star } from 'lucide-react';
import { useAppStore } from '../store/appStore';
import { v4 as uuidv4 } from 'uuid';
import type { GasStation } from '../types';

export const Stations: React.FC = () => {
  const { stations, addStation, updateStation } = useAppStore();
  const [showForm, setShowForm] = useState(false);
  const [editingStation, setEditingStation] = useState<GasStation | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    address: '',
    phone: '',
    isHeadquarters: false
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (editingStation) {
      updateStation(editingStation.id, formData);
    } else {
      addStation({
        id: uuidv4(),
        ...formData,
        createdAt: new Date()
      });
    }

    setFormData({ name: '', code: '', address: '', phone: '', isHeadquarters: false });
    setShowForm(false);
    setEditingStation(null);
  };

  const handleEdit = (station: GasStation) => {
    setEditingStation(station);
    setFormData({
      name: station.name,
      code: station.code,
      address: station.address,
      phone: station.phone,
      isHeadquarters: station.isHeadquarters
    });
    setShowForm(true);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">จัดการปั๊มน้ำมัน</h1>
        <button
          onClick={() => setShowForm(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          เพิ่มปั๊ม
        </button>
      </div>

      {/* Station Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {stations.map((station) => (
          <div key={station.id} className="card relative">
            {station.isHeadquarters && (
              <div className="absolute top-4 right-4">
                <span className="badge badge-info flex items-center gap-1">
                  <Star className="w-3 h-3" />
                  สำนักงานใหญ่
                </span>
              </div>
            )}

            <div className="flex items-start gap-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Building2 className="w-8 h-8 text-blue-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900">{station.name}</h3>
                <p className="text-sm text-blue-600 font-medium">{station.code}</p>
              </div>
            </div>

            <div className="mt-4 space-y-2">
              <div className="flex items-start gap-2 text-sm text-gray-600">
                <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>{station.address}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Phone className="w-4 h-4" />
                <span>{station.phone}</span>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-gray-100 flex justify-end">
              <button
                onClick={() => handleEdit(station)}
                className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1"
              >
                <Edit2 className="w-4 h-4" />
                แก้ไข
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              {editingStation ? 'แก้ไขปั๊ม' : 'เพิ่มปั๊มใหม่'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ชื่อปั๊ม
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="input"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  รหัสปั๊ม
                </label>
                <input
                  type="text"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  className="input"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ที่อยู่
                </label>
                <textarea
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="input"
                  rows={3}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  โทรศัพท์
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="input"
                  required
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isHQ"
                  checked={formData.isHeadquarters}
                  onChange={(e) => setFormData({ ...formData, isHeadquarters: e.target.checked })}
                  className="w-4 h-4 text-blue-600 rounded"
                />
                <label htmlFor="isHQ" className="text-sm text-gray-700">
                  เป็นสำนักงานใหญ่
                </label>
              </div>

              <div className="flex gap-3 mt-6">
                <button type="submit" className="btn-primary flex-1">
                  {editingStation ? 'บันทึก' : 'เพิ่ม'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingStation(null);
                    setFormData({ name: '', code: '', address: '', phone: '', isHeadquarters: false });
                  }}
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
