import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usuariosApi } from '../../api/usuarios';
import type { Usuario } from '../../types';

const ROL_BADGE: Record<string, { bg: string; color: string }> = {
  Investigador: { bg: '#DBEAFE', color: '#1D4ED8' },
  Administrador: { bg: '#EDE9FE', color: '#7C3AED' },
  AutoridadIndigena: { bg: '#F3F4F6', color: '#6B7280' },
};

export default function GestionUsuarios() {
  const navigate = useNavigate();
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [total, setTotal] = useState(0);
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(false);

  const cargarUsuarios = () => {
    setCargando(true);
    usuariosApi.listar().then((r) => { setUsuarios(r.resultados); setTotal(r.total); }).catch(() => null).finally(() => setCargando(false));
  };

  useEffect(() => { cargarUsuarios(); }, []);

  const handleDarDeBaja = async (id: string) => {
    if (!window.confirm('¿Confirmas dar de baja a este usuario?')) return;
    await usuariosApi.darDeBaja(id).catch(() => null);
    cargarUsuarios();
  };

  const handleDarDeAlta = async (id: string) => {
    if (!window.confirm('¿Confirmas reactivar a este usuario?')) return;
    await usuariosApi.darDeAlta(id).catch(() => null);
    cargarUsuarios();
  };

  const handleEliminar = async (id: string, nombre: string) => {
    if (!window.confirm(`¿Eliminar permanentemente a "${nombre}"? Esta acción no se puede deshacer.`)) return;
    await usuariosApi.eliminar(id).catch(() => null);
    cargarUsuarios();
  };

  const filtrados = usuarios.filter((u) =>
    u.nombreCompleto.toLowerCase().includes(busqueda.toLowerCase()) ||
    u.email.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, flex: 1 }}>Gestión de Usuarios</h1>
        <button className="btn btn-primary" onClick={() => navigate('/usuarios/nuevo')}>
          <span className="material-icons" style={{ fontSize: 14 }}>person_add</span>
          Crear usuario
        </button>
      </div>

      <div style={{ display: 'flex', gap: 12 }}>
        <div style={{ position: 'relative', flex: 1, maxWidth: 320 }}>
          <span className="material-icons" style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', fontSize: 14, color: 'var(--color-text-muted)' }}>search</span>
          <input
            className="input"
            style={{ paddingLeft: 32 }}
            placeholder="Buscar por nombre o correo..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>
        <select className="select" style={{ width: 180 }}>
          <option>Todos los roles</option>
          <option>Investigador</option>
          <option>Administrador</option>
          <option>AutoridadIndigena</option>
        </select>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="table">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Correo electrónico</th>
              <th>Rol</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {cargando && (
              <tr><td colSpan={5} style={{ textAlign: 'center', padding: 24 }}><span className="spinner" style={{ margin: '0 auto' }} /></td></tr>
            )}
            {!cargando && filtrados.map((u) => {
              const rolStyle = ROL_BADGE[u.rol] ?? ROL_BADGE.AutoridadIndigena;
              return (
                <tr key={u.id}>
                  <td style={{ fontWeight: 500 }}>{u.nombreCompleto}</td>
                  <td style={{ color: 'var(--color-text-secondary)' }}>{u.email}</td>
                  <td>
                    <span className="badge" style={{ background: rolStyle.bg, color: rolStyle.color }}>{u.rol}</span>
                  </td>
                  <td>
                    <span className={`badge ${u.activo ? 'badge-completo' : 'badge-eliminado'}`}>
                      {u.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn-icon" title="Editar" onClick={() => navigate(`/usuarios/${u.id}/editar`)}>
                        <span className="material-icons" style={{ fontSize: 16, color: 'var(--color-text-secondary)' }}>edit</span>
                      </button>
                      {u.activo ? (
                        <button
                          className="btn-icon"
                          title="Dar de baja"
                          onClick={() => handleDarDeBaja(u.id)}
                        >
                          <span className="material-icons" style={{ fontSize: 16, color: 'var(--color-text-secondary)' }}>person_off</span>
                        </button>
                      ) : (
                        <button
                          className="btn-icon"
                          title="Dar de alta"
                          onClick={() => handleDarDeAlta(u.id)}
                        >
                          <span className="material-icons" style={{ fontSize: 16, color: '#16A34A' }}>person</span>
                        </button>
                      )}
                      <button
                        className="btn-icon"
                        title="Eliminar usuario"
                        onClick={() => handleEliminar(u.id, u.nombreCompleto)}
                      >
                        <span className="material-icons" style={{ fontSize: 16, color: '#DC2626' }}>delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {!cargando && filtrados.length === 0 && (
              <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: 24 }}>No se encontraron usuarios.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>Mostrando {filtrados.length} de {total} usuarios</span>
      </div>
    </div>
  );
}
