import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

interface NavItemDef {
  to: string;
  icon: string;
  label: string;
  soloAdmin?: boolean;
}

const NAV_ITEMS: NavItemDef[] = [
  { to: '/dashboard', icon: 'dashboard', label: 'Dashboard' },
  { to: '/expedientes', icon: 'folder_open', label: 'Expedientes' },
  { to: '/usuarios', icon: 'people', label: 'Usuarios', soloAdmin: true },
  { to: '/catalogos', icon: 'menu_book', label: 'Catálogos', soloAdmin: true },
];

export default function Sidebar() {
  const { usuario, cerrarSesion } = useAuth();
  const navigate = useNavigate();

  const handleCerrarSesion = async () => {
    await cerrarSesion();
    navigate('/login');
  };

  const items = NAV_ITEMS.filter((i) => !i.soloAdmin || usuario?.rol === 'Administrador');

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <span>SIRE-PI</span>
      </div>
      <nav className="sidebar-nav">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
          >
            <span className="material-icons">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
        <NavLink
          to="/portal"
          className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
        >
          <span className="material-icons">public</span>
          Portal Público
        </NavLink>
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
