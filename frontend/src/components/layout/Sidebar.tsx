import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

interface Props {
  onNavClick?: () => void;
}

export default function Sidebar({ onNavClick }: Props) {
  const { usuario, cerrarSesion } = useAuth();
  const navigate = useNavigate();
  const rol = usuario?.rol;
  const esAdmin = rol === 'Administrador';

  const handleCerrarSesion = async () => {
    onNavClick?.();
    await cerrarSesion();
    navigate('/login');
  };

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `nav-item${isActive ? ' active' : ''}`;

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <span>SIRER-PI</span>
      </div>

      <nav className="sidebar-nav">
        {esAdmin && (
          <NavLink to="/usuarios" className={navClass} onClick={onNavClick}>
            <span className="material-icons">people</span>
            Gestión de Usuarios
          </NavLink>
        )}

        {!esAdmin && (
          <>
            <NavLink to="/dashboard" className={navClass} onClick={onNavClick}>
              <span className="material-icons">dashboard</span>
              Dashboard
            </NavLink>
            <NavLink to="/expedientes" className={navClass} onClick={onNavClick}>
              <span className="material-icons">folder_open</span>
              Expedientes
            </NavLink>
            <NavLink to="/rutas" className={navClass} onClick={onNavClick}>
              <span className="material-icons">route</span>
              Rutas
            </NavLink>
            {(rol === 'Investigador' || rol === 'AutoridadIndigena') && (
              <NavLink to="/catalogo-excel" className={navClass} onClick={onNavClick}>
                <span className="material-icons">table_view</span>
                Catálogo Excel
              </NavLink>
            )}
          </>
        )}

        <a
          href="/portal"
          target="_blank"
          rel="noopener noreferrer"
          className="nav-item"
          onClick={onNavClick}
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
