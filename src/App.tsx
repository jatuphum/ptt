import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import {
  Dashboard,
  Stations,
  Purchases,
  Sales,
  Stock,
  Coupons,
  Pricing,
  Transfers,
  Employees,
  Reports,
  Settings
} from './pages';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="stations" element={<Stations />} />
          <Route path="purchases" element={<Purchases />} />
          <Route path="sales" element={<Sales />} />
          <Route path="stock" element={<Stock />} />
          <Route path="coupons" element={<Coupons />} />
          <Route path="pricing" element={<Pricing />} />
          <Route path="transfers" element={<Transfers />} />
          <Route path="employees" element={<Employees />} />
          <Route path="reports" element={<Reports />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
