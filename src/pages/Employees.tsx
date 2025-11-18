import React, { useState } from 'react';
import { Plus, Edit2, UserCheck, UserX, Users } from 'lucide-react';
import { useAppStore } from '../store/appStore';
import { v4 as uuidv4 } from 'uuid';
import type { Employee } from '../types';

export const Employees: React.FC = () => {
  const { stations, employees, sales, addEmployee, updateEmployee, selectedStationId } = useAppStore();
  const [showForm, setShowForm] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    stationId: '',
    position: '',
    phone: '',
    isActive: true
  });

  const filteredEmployees = selectedStationId
    ? employees.filter(e => e.stationId === selectedStationId)
    : employees;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('th-TH', {
      style: 'currency',
      currency: 'THB'
    }).format(value);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (editingEmployee) {
      updateEmployee(editingEmployee.id, formData);
    } else {
      addEmployee({
        id: uuidv4(),
        ...formData
      });
    }

    setShowForm(false);
    setEditingEmployee(null);
    setFormData({ name: '', stationId: '', position: '', phone: '', isActive: true });
  };

  const handleEdit = (employee: Employee) => {
    setEditingEmployee(employee);
    setFormData({
      name: employee.name,
      stationId: employee.stationId,
      position: employee.position,
      phone: employee.phone,
      isActive: employee.isActive
    });
    setShowForm(true);
  };

  const toggleActive = (employee: Employee) => {
    updateEmployee(employee.id, { isActive: !employee.isActive });
  };

  // Calculate employee performance
  const employeePerformance = filteredEmployees.map(emp => {
    const empSales = sales.filter(s => s.employeeId === emp.id);
    const totalSales = empSales.reduce((sum, s) => sum + s.totalAmount, 0);
    const totalQuantity = empSales.reduce((sum, s) => sum + s.quantity, 0);
    return {
      ...emp,
      totalSales,
      totalQuantity,
      transactionCount: empSales.length
    };
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">จัดการพนักงาน</h1>
        <button
          onClick={() => setShowForm(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          เพิ่มพนักงาน
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{filteredEmployees.length}</p>
              <p className="text-sm text-gray-500">พนักงานทั้งหมด</p>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <UserCheck className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {filteredEmployees.filter(e => e.isActive).length}
              </p>
              <p className="text-sm text-gray-500">ใช้งาน</p>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gray-100 rounded-lg">
              <UserX className="w-6 h-6 text-gray-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {filteredEmployees.filter(e => !e.isActive).length}
              </p>
              <p className="text-sm text-gray-500">ไม่ใช้งาน</p>
            </div>
          </div>
        </div>
      </div>

      {/* Employee Table */}
      <div className="card p-0">
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>ชื่อ-นามสกุล</th>
                <th>สาขา</th>
                <th>ตำแหน่ง</th>
                <th>โทรศัพท์</th>
                <th>ยอดขาย</th>
                <th>รายการ</th>
                <th>สถานะ</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {employeePerformance.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-8 text-gray-500">
                    ยังไม่มีข้อมูลพนักงาน
                  </td>
                </tr>
              ) : (
                employeePerformance.map((employee) => (
                  <tr key={employee.id}>
                    <td className="font-medium">{employee.name}</td>
                    <td>{stations.find(s => s.id === employee.stationId)?.code || '-'}</td>
                    <td>{employee.position}</td>
                    <td>{employee.phone}</td>
                    <td className="font-medium text-green-600">
                      {formatCurrency(employee.totalSales)}
                    </td>
                    <td>{employee.transactionCount}</td>
                    <td>
                      {employee.isActive ? (
                        <span className="badge badge-success">ใช้งาน</span>
                      ) : (
                        <span className="badge bg-gray-100 text-gray-800">ไม่ใช้งาน</span>
                      )}
                    </td>
                    <td>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(employee)}
                          className="text-blue-600 hover:text-blue-700"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => toggleActive(employee)}
                          className={employee.isActive ? 'text-gray-600' : 'text-green-600'}
                        >
                          {employee.isActive ? (
                            <UserX className="w-4 h-4" />
                          ) : (
                            <UserCheck className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              {editingEmployee ? 'แก้ไขข้อมูลพนักงาน' : 'เพิ่มพนักงานใหม่'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ชื่อ-นามสกุล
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
                  สาขา
                </label>
                <select
                  value={formData.stationId}
                  onChange={(e) => setFormData({ ...formData, stationId: e.target.value })}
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
                  ตำแหน่ง
                </label>
                <input
                  type="text"
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                  className="input"
                  placeholder="เช่น พนักงานเติมน้ำมัน, แคชเชียร์"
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
                  id="isActive"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="w-4 h-4 text-blue-600 rounded"
                />
                <label htmlFor="isActive" className="text-sm text-gray-700">
                  ใช้งาน
                </label>
              </div>

              <div className="flex gap-3 mt-6">
                <button type="submit" className="btn-primary flex-1">
                  {editingEmployee ? 'บันทึก' : 'เพิ่ม'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingEmployee(null);
                    setFormData({ name: '', stationId: '', position: '', phone: '', isActive: true });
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
