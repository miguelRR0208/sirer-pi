import { useEffect, useState, FormEvent } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { usuariosApi } from '../../api/usuarios';
import type { Usuario, Rol } from '../../types';

export default function EditarUsuario() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const esNuevo = !id || id === 'nuevo';

  const [form, setForm] = useState({
    username: '',
    nombreCompleto: '',
    email: '',
    rol: 'Investigador' as Rol,
    comunidad: '',
    password: '',
  });
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!esNuevo && id) {
      usuariosApi.obtener(id).then((u: Usuario) => {
        setForm({
          username: u.username,
          nombreCompleto: u.nombreCompleto,
          email: u.email,
          rol: u.rol,
          comunidad: (u as any).comunidad ?? '',
          password: '',
        });
      }).catch(() => navigate('/usuarios'));
    }
  }, [id]);

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setGuardando(true);
    try {
      if (esNuevo) {
        await usuariosApi.crear({
          username: form.username,
          email: form.email,
          password: form.password,
          nombreCompleto: form.nombreCompleto,
          rol: form.rol,
          comunidad: form.comunidad || undefined,
        });
      } else {
        const datos: Record<string, string> = {
          nombreCompleto: form.nombreCompleto,
          rol: form.rol,
        };
        if (form.comunidad) datos.comunidad = form.comunidad;
        if (form.password) datos.password = form.password;
        await usuariosApi.editar(id!, datos as any);
      }
      navigate('/usuarios');
    } catch (err: any) {
      const msg: string = err?.response?.data?.message ?? '';
      if (msg.toLowerCase().includes('ya existe') || err?.response?.status === 409) {
        setError('El nombre de usuario ya está en uso. Elige un nombre de usuario diferente.');
      } else {
        setError('Error al guardar. Verifica los datos e intenta de nuevo.');
      }
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 600 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button className="btn-icon" onClick={() => navigate('/usuarios')}>
          <span className="material-icons" style={{ fontSize: 18, color: 'var(--color-text-secondary)' }}>arrow_back</span>
        </button>
        <h1 style={{ fontSize: 20, fontWeight: 700 }}>{esNuevo ? 'Crear Usuario' : 'Editar Usuario'}</h1>
      </div>

      {error && (
        <div className="alert alert-error">
          <span className="material-icons" style={{ fontSize: 16 }}>error_outline</span>
          {error}
        </div>
      )}

      <div className="card">
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {esNuevo && (
            <div className="field">
              <label>Nombre de usuario<span className="required">*</span></label>
              <input className="input" placeholder="usuario.apellido" value={form.username} onChange={(e) => set('username', e.target.value)} required />
            </div>
          )}
          <div className="field">
            <label>Nombre completo<span className="required">*</span></label>
            <input className="input" placeholder="Nombre completo" value={form.nombreCompleto} onChange={(e) => set('nombreCompleto', e.target.value)} required />
          </div>
          <div className="field">
            <label>Correo electrónico<span className="required">*</span></label>
            <input className="input" type="email" placeholder="correo@inah.gob.mx" value={form.email} onChange={(e) => set('email', e.target.value)} required disabled={!esNuevo} />
          </div>
          <div className="field">
            <label>Rol<span className="required">*</span></label>
            <select className="select" value={form.rol} onChange={(e) => set('rol', e.target.value)}>
              <option value="Investigador">Investigador</option>
              <option value="Administrador">Administrador</option>
              <option value="AutoridadIndigena">Autoridad Indígena</option>
            </select>
          </div>
          <div className="field">
            <label>Comunidad</label>
            <input className="input" placeholder="Comunidad (opcional)" value={form.comunidad} onChange={(e) => set('comunidad', e.target.value)} />
          </div>
          <div className="field">
            <label>{esNuevo ? 'Contraseña' : 'Nueva contraseña'}<span className="required">{esNuevo ? '*' : ''}</span></label>
            {!esNuevo && (
              <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginBottom: 4 }}>
                Déjala en blanco para no cambiarla.
              </p>
            )}
            <input
              className="input"
              type="password"
              placeholder={esNuevo ? 'Contraseña' : 'Nueva contraseña (opcional)'}
              value={form.password}
              onChange={(e) => set('password', e.target.value)}
              required={esNuevo}
              minLength={esNuevo ? 8 : undefined}
            />
          </div>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', paddingTop: 8 }}>
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/usuarios')}>Cancelar</button>
            <button type="submit" className="btn btn-primary" disabled={guardando}>
              {guardando && <span className="spinner" style={{ width: 14, height: 14 }} />}
              {esNuevo ? 'Crear usuario' : 'Guardar cambios'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
