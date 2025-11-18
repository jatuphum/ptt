import React from 'react';
import { Settings as SettingsIcon, Database, Trash2, Download } from 'lucide-react';
import { useAppStore } from '../store/appStore';

export const Settings: React.FC = () => {
  const { stations, sales, purchases, stocks, coupons } = useAppStore();

  const handleClearData = () => {
    if (confirm('ต้องการล้างข้อมูลทั้งหมดหรือไม่? การดำเนินการนี้ไม่สามารถยกเลิกได้')) {
      localStorage.removeItem('ptt-gas-station-storage');
      window.location.reload();
    }
  };

  const handleExportBackup = () => {
    const data = {
      stations,
      sales,
      purchases,
      stocks,
      coupons,
      exportDate: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ptt_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <SettingsIcon className="w-8 h-8 text-gray-700" />
        <h1 className="text-2xl font-bold text-gray-900">ตั้งค่าระบบ</h1>
      </div>

      {/* Data Statistics */}
      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Database className="w-5 h-5" />
          สถิติข้อมูล
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-500">สาขา</p>
            <p className="text-2xl font-bold text-gray-900">{stations.length}</p>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-500">รายการซื้อ</p>
            <p className="text-2xl font-bold text-gray-900">{purchases.length}</p>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-500">รายการขาย</p>
            <p className="text-2xl font-bold text-gray-900">{sales.length}</p>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-500">สต๊อก</p>
            <p className="text-2xl font-bold text-gray-900">{stocks.length}</p>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-500">คูปอง</p>
            <p className="text-2xl font-bold text-gray-900">{coupons.length}</p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-4">การดำเนินการ</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <p className="font-medium text-gray-900">สำรองข้อมูล</p>
              <p className="text-sm text-gray-500">ส่งออกข้อมูลทั้งหมดเป็นไฟล์ JSON</p>
            </div>
            <button onClick={handleExportBackup} className="btn-primary flex items-center gap-2">
              <Download className="w-4 h-4" />
              สำรองข้อมูล
            </button>
          </div>

          <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg">
            <div>
              <p className="font-medium text-red-900">ล้างข้อมูลทั้งหมด</p>
              <p className="text-sm text-red-600">ลบข้อมูลทั้งหมดและรีเซ็ตระบบ</p>
            </div>
            <button onClick={handleClearData} className="btn-danger flex items-center gap-2">
              <Trash2 className="w-4 h-4" />
              ล้างข้อมูล
            </button>
          </div>
        </div>
      </div>

      {/* System Info */}
      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-4">ข้อมูลระบบ</h3>
        <div className="space-y-2 text-sm">
          <p><span className="text-gray-500">เวอร์ชัน:</span> 1.0.0</p>
          <p><span className="text-gray-500">พัฒนาโดย:</span> PTT Gas Station Management</p>
          <p><span className="text-gray-500">อัพเดทล่าสุด:</span> {new Date().toLocaleDateString('th-TH')}</p>
        </div>
      </div>
    </div>
  );
};
