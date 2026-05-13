import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { expedientesApi } from '../api/expedientes';
import Badge from '../components/common/Badge';
import type { Expediente } from '../types';

interface Stats {
  total: number;
  borradores: number;
  completos: number;
  publicados: number;
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [recientes, setRecientes] = useState<Expediente[]>([]);
  const [stats, setStats] = useState<Stats>({ total: 0, borradores: 0, completos: 0, publicados: 0 });

  useEffect(() => {
    expedientesApi.listar(1, 5).then((res) => {
      setRecientes(res.resultados);
      setStats({
        total: res.total,
        borradores: res.resultados.filter((e) => e.estado === 'Borrador').length,
        completos: res.resultados.filter((e) => e.estado === 'Completo').length,
        publicados: 0,
      });
    }).catch(() => null);
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <h1 style={{ fontSize: 22, fontWeight: 700 }}>Panel Principal</h1>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
        {[
          { label: 'Total Expedientes', value: stats.total, color: 'var(--color-text)' },
          { label: 'Borradores', value: stats.borradores, color: '#D97706' },
          { label: 'Completos', value: stats.completos, color: 'var(--color-status-completo)' },
          { label: 'Publicados', value: stats.publicados, color: '#2563EB' },
        ].map((card) => (
          <div key={card.label} className="card" style={{ gap: 8, display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>{card.label}</span>
            <span style={{ fontSize: 28, fontWeight: 700, color: card.color }}>{card.value}</span>
          </div>
        ))}
      </div>

      <div className="card">
        <h2 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>Registros Recientes</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Nombre del Lugar</th>
              <th>Comunidad</th>
              <th>Tipo</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {recientes.map((exp) => (
              <tr
                key={exp.id}
                style={{ cursor: 'pointer' }}
                onClick={() => navigate(`/expedientes/${exp.id}`)}
              >
                <td style={{ fontWeight: 500 }}>{exp.nombreLugar}</td>
                <td style={{ color: 'var(--color-text-secondary)' }}>{exp.comunidad}</td>
                <td style={{ color: 'var(--color-text-secondary)' }}>{(exp.tipoEspacio ?? '').replace(/_/g, ' ')}</td>
                <td><Badge estado={exp.estado} /></td>
              </tr>
            ))}
            {recientes.length === 0 && (
              <tr>
                <td colSpan={4} style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: 24 }}>
                  No hay expedientes registrados aún.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
