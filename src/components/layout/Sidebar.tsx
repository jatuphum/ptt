import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  ShoppingCart,
  DollarSign,
  Package,
  Ticket,
  TrendingUp,
  FileText,
  Truck,
  Users,
  Settings
} from 'lucide-react';

const menuItems = [
  { path: '/', icon: LayoutDashboard, label: 'แดชบอร์ด' },
  { path: '/stations', icon: Building2, label: 'จัดการปั๊ม' },
  { path: '/purchases', icon: ShoppingCart, label: 'ซื้อเข้าน้ำมัน' },
  { path: '/sales', icon: DollarSign, label: 'ขายน้ำมัน' },
  { path: '/stock', icon: Package, label: 'สต๊อกน้ำมัน' },
  { path: '/coupons', icon: Ticket, label: 'คูปอง' },
  { path: '/pricing', icon: TrendingUp, label: 'ราคา/กำไร' },
  { path: '/transfers', icon: Truck, label: 'โอนน้ำมัน' },
  { path: '/employees', icon: Users, label: 'พนักงาน' },
  { path: '/reports', icon: FileText, label: 'รายงาน' },
];

export const Sidebar: React.FC = () => {
  return (
    <aside className="w-64 bg-white border-r border-gray-200 min-h-screen flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-lg">ปตท</span>
          </div>
          <div>
            <h1 className="font-bold text-gray-900">PTT Station</h1>
            <p className="text-xs text-gray-500">Management System</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'active' : ''}`
            }
          >
            <item.icon className="w-5 h-5" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Settings */}
      <div className="p-4 border-t border-gray-200">
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? 'active' : ''}`
          }
        >
          <Settings className="w-5 h-5" />
          <span>ตั้งค่า</span>
        </NavLink>
      </div>
    </aside>
  );
};
