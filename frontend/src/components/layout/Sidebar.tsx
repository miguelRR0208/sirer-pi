import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export default function Sidebar() {
  const { usuario, cerrarSesion } = useAuth();
  const navigate = useNavigate();
  const rol = usuario?.rol;
  const esAdmin = rol === 'Administrador';

  const handleCerrarSesion = async () => {
    await cerrarSesion();
    navigate('/login');
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <span>SIRER-PI</span>
      </div>
      <nav className="sidebar-nav">
        {/* Administrador: solo gestión de usuarios */}
        {esAdmin && (
          <NavLink to="/usuarios" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
            <span className="material-icons">people</span>
            Gestión de Usuarios
          </NavLink>
        )}

        {/* Investigador y AutoridadIndigena */}
        {!esAdmin && (
          <>
            <NavLink to="/dashboard" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
              <span className="material-icons">dashboard</span>
              Dashboard
            </NavLink>
            <NavLink to="/expedientes" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
              <span className="material-icons">folder_open</span>
              Expedientes
            </NavLink>
            {(rol === 'Investigador' || rol === 'AutoridadIndigena') && (
              <NavLink to="/catalogo-excel" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
                <span className="material-icons">table_view</span>
                Catálogo Excel
              </NavLink>
            )}
          </>
        )}

        {/* Portal público: todos los roles internos */}
        <a
          href="/portal"
          target="_blank"
          rel="noopener noreferrer"
          className="nav-item"
          style={{ cursor: 'pointer' }}
        >
          <span className="material-icons">public</span>
          Portal Público
        </a>
      </nav>
      <div style={{ padding: '16px 8px' }}>
        <button
          className="nav-item"
          style={{ width: '100%', border: 'none' }}
          onClick={handleCerrarSesion}
        >
          <span className="material-icons">logout</span>
          Cerrar sesión
        </button>
      </div>
    </aside>
  );
}
