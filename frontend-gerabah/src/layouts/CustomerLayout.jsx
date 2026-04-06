// src/layouts/CustomerLayout.jsx
import { Outlet } from 'react-router-dom';

export default function CustomerLayout() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* HAPUS CustomerNavbar DARI SINI */}
      <main className="container mx-auto px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}