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
        <span>SIRER-PI</span>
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
        <span
          className="nav-item"
          title="Portal Público — disponible en la siguiente iteración (CU-09)"
          style={{ opacity: 0.45, cursor: 'not-allowed', userSelect: 'none' }}
        >
          <span className="material-icons">public</span>
          Portal Público
          <span style={{ fontSize: 9, marginLeft: 4, background: '#FCD34D', color: '#78350F', borderRadius: 3, padding: '1px 4px', fontWeight: 700 }}>S2</span>
        </span>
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
