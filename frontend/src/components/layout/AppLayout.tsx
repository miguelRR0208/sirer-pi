import { useState, useCallback } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import { useAuth } from '../../hooks/useAuth';

export default function AppLayout() {
  const { usuario } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const cerrarSidebar = useCallback(() => setSidebarOpen(false), []);
  const toggleSidebar = useCallback(() => setSidebarOpen((v) => !v), []);

  return (
    <div className={`app-layout${sidebarOpen ? ' sidebar-open' : ''}`}>
      {/* Backdrop para cerrar sidebar en móvil */}
      <div className="sidebar-backdrop" onClick={cerrarSidebar} />

      <Sidebar onNavClick={cerrarSidebar} />

      <div className="main-area">
        <header className="topbar">
          <button
            className="btn-hamburger btn btn-icon"
            onClick={toggleSidebar}
            aria-label="Abrir menú"
            style={{ color: '#fff' }}
          >
            <span className="material-icons">menu</span>
          </button>

          <span className="topbar-brand">SIRER-PI</span>
          <div className="topbar-spacer" />
          <div className="topbar-user">
            <span className="material-icons">person</span>
            <span>{usuario?.nombreCompleto ?? 'Usuario'}</span>
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
