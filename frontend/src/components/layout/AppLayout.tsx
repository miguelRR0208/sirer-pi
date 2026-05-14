import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import { useAuth } from '../../hooks/useAuth';

export default function AppLayout() {
  const { usuario } = useAuth();

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-area">
        <header className="topbar">
          <span className="material-icons" style={{ color: '#fff', fontSize: 20 }}>menu</span>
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
