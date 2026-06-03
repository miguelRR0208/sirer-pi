import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { expedientesApi } from '../../api/expedientes';
import Badge from '../../components/common/Badge';
import Pagination from '../../components/common/Pagination';
import { useAuth } from '../../hooks/useAuth';
import type { Expediente } from '../../types';

export default function ListaExpedientes() {
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const esAdmin = usuario?.rol === 'Administrador';
  const [expedientes, setExpedientes] = useState<Expediente[]>([]);
  const [total, setTotal] = useState(0);
  const [pagina, setPagina] = useState(1);
  const [busqueda, setBusqueda] = useState('');
  const [estado, setEstado] = useState('');
  const [cargando, setCargando] = useState(false);
  const POR_PAGINA = 20;

  const cargar = (pag: number, q: string, est: string) => {
    setCargando(true);
    expedientesApi.listar(pag, POR_PAGINA, q || undefined, est || undefined)
      .then((res) => { setExpedientes(res.resultados); setTotal(res.total); })
      .catch(() => null)
      .finally(() => setCargando(false));
  };

  useEffect(() => { cargar(1, busqueda, estado); }, []);

  const handleBuscar = (e: React.FormEvent) => {
    e.preventDefault();
    setPagina(1);
    cargar(1, busqueda, estado);
  };

  const handlePagina = (p: number) => {
    setPagina(p);
    cargar(p, busqueda, estado);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, flex: 1 }}>Expedientes</h1>
        {!esAdmin && (
          <button className="btn btn-primary" onClick={() => navigate('/expedientes/nuevo')}>
            <span className="material-icons" style={{ fontSize: 16 }}>add</span>
            Nuevo Registro
          </button>
        )}
      </div>

      <form onSubmit={handleBuscar} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 2, minWidth: 200 }}>
          <span className="material-icons" style={{
            position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)',
            fontSize: 16, color: 'var(--color-text-muted)',
          }}>search</span>
          <input
            className="input"
            style={{ paddingLeft: 34 }}
            placeholder="Buscar por nombre, comunidad, folio o no. levantamiento..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>
        <select
          className="select"
          style={{ flex: 1, minWidth: 160 }}
          value={estado}
          onChange={(e) => { setEstado(e.target.value); setPagina(1); cargar(1, busqueda, e.target.value); }}
        >
          <option value="">Todos los estados</option>
          <option value="Borrador">Borrador</option>
          <option value="Completo">Completo</option>
        </select>
        <button type="submit" className="btn btn-secondary">
          <span className="material-icons" style={{ fontSize: 16 }}>search</span>
          Buscar
        </button>
      </form>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table className="table">
            <thead>
              <tr>
                <th>Folio</th>
                <th>Nombre del Lugar</th>
                <th>Comunidad</th>
                <th>No. Levantamiento</th>
                <th>Tipo</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {cargando && (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: 32 }}>
                    <span className="spinner" style={{ margin: '0 auto' }} />
                  </td>
                </tr>
              )}
              {!cargando && expedientes.map((exp) => (
                <tr key={exp.id}>
                  <td style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--color-text-muted)' }}>{(exp as any).folio ?? '—'}</td>
                  <td style={{ fontWeight: 500 }}>{exp.nombreLugar}</td>
                  <td style={{ color: 'var(--color-text-secondary)' }}>{exp.comunidad}</td>
                  <td style={{ color: 'var(--color-text-secondary)', fontSize: 12 }}>{exp.numeroLevantamiento ?? '—'}</td>
                  <td style={{ color: 'var(--color-text-secondary)', fontSize: 12 }}>{(exp.tipoEspacio ?? '').replace(/_/g, ' ')}</td>
                  <td><Badge estado={exp.estado} /></td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        className="btn-icon"
                        title="Ver detalle"
                        onClick={() => navigate(`/expedientes/${exp.id}`)}
                      >
                        <span className="material-icons" style={{ fontSize: 16, color: 'var(--color-text-secondary)' }}>visibility</span>
                      </button>
                      {!esAdmin && (
                        <button
                          className="btn-icon"
                          title="Editar"
                          onClick={() => navigate(`/expedientes/${exp.id}/editar`)}
                        >
                          <span className="material-icons" style={{ fontSize: 16, color: 'var(--color-text-secondary)' }}>edit</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {!cargando && expedientes.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: 32 }}>
                    No se encontraron expedientes.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Pagination pagina={pagina} total={total} porPagina={POR_PAGINA} onCambiar={handlePagina} />
    </div>
  );
}
