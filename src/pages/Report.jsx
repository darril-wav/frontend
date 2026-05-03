import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { piecesApi } from '../api/axios';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function Report() {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const projectsRes = await piecesApi.get('/projects');
                const projectsWithPieces = await Promise.all(
                    projectsRes.data.map(async (project) => {
                        const [pend, fab] = await Promise.all([
                            piecesApi.get(`/pieces?project_id=${project.id}&estado=pendiente`),
                            piecesApi.get(`/pieces?project_id=${project.id}&estado=fabricada`),
                        ]);
                        return { ...project, pendientes: pend.data.total, fabricadas: fab.data.total };
                    })
                );
                setProjects(projectsWithPieces);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const total = projects.reduce((acc, p) => acc + p.pendientes + p.fabricadas, 0);
    const totalFab = projects.reduce((acc, p) => acc + p.fabricadas, 0);
    const totalPend = projects.reduce((acc, p) => acc + p.pendientes, 0);

    const chartData = {
        labels: projects.map(p => p.name),
        datasets: [
            { label: 'Pendientes', data: projects.map(p => p.pendientes), backgroundColor: '#fa8c16', borderRadius: 4 },
            { label: 'Fabricadas', data: projects.map(p => p.fabricadas), backgroundColor: '#003087', borderRadius: 4 },
        ],
    };

    return (
        <div style={styles.container}>
            <div style={styles.navbar}>
                <div style={styles.navLeft}>
                    <img src="/cotecmar.png" alt="Cotecmar" style={styles.navLogo} />
                    <span style={styles.navTitle}>COTECMAR — Informes</span>
                </div>
                <button onClick={() => navigate('/dashboard')} style={styles.backBtn}>← Volver</button>
            </div>

            <div style={styles.content}>
                {loading ? (
                    <div style={styles.loading}>Cargando datos...</div>
                ) : (
                    <>
                        {/* Summary cards */}
                        <div style={styles.summaryCards}>
                            <div style={{ ...styles.summaryCard, borderTop: '4px solid #003087' }}>
                                <div style={styles.summaryNum}>{total}</div>
                                <div style={styles.summaryLabel}>Total piezas</div>
                            </div>
                            <div style={{ ...styles.summaryCard, borderTop: '4px solid #52c41a' }}>
                                <div style={{ ...styles.summaryNum, color: '#389e0d' }}>{totalFab}</div>
                                <div style={styles.summaryLabel}>Fabricadas</div>
                            </div>
                            <div style={{ ...styles.summaryCard, borderTop: '4px solid #fa8c16' }}>
                                <div style={{ ...styles.summaryNum, color: '#d46b08' }}>{totalPend}</div>
                                <div style={styles.summaryLabel}>Pendientes</div>
                            </div>
                            <div style={{ ...styles.summaryCard, borderTop: '4px solid #096dd9' }}>
                                <div style={{ ...styles.summaryNum, color: '#096dd9' }}>
                                    {total > 0 ? Math.round((totalFab / total) * 100) : 0}%
                                </div>
                                <div style={styles.summaryLabel}>Completado</div>
                            </div>
                        </div>

                        {/* Chart */}
                        <div style={styles.card}>
                            <h3 style={styles.cardTitle}>Piezas por Proyecto</h3>
                            <Bar data={chartData} options={{
                                responsive: true,
                                plugins: {
                                    legend: { position: 'top' },
                                    title: { display: false },
                                },
                                scales: {
                                    y: { beginAtZero: true, ticks: { stepSize: 1 } }
                                }
                            }} />
                        </div>

                        {/* Table */}
                        <div style={styles.card}>
                            <h3 style={styles.cardTitle}>Detalle por Proyecto</h3>
                            <table style={styles.table}>
                                <thead><tr>
                                    <th style={styles.th}>Proyecto</th>
                                    <th style={styles.th}>Pendientes</th>
                                    <th style={styles.th}>Fabricadas</th>
                                    <th style={styles.th}>Total</th>
                                    <th style={styles.th}>Progreso</th>
                                </tr></thead>
                                <tbody>{projects.map(p => {
                                    const tot = p.pendientes + p.fabricadas;
                                    const pct = tot > 0 ? Math.round((p.fabricadas / tot) * 100) : 0;
                                    return (
                                        <tr key={p.id}>
                                            <td style={styles.td}><strong>{p.name}</strong></td>
                                            <td style={styles.td}>
                                                <span style={{ color: '#d46b08', fontWeight: '600' }}>{p.pendientes}</span>
                                            </td>
                                            <td style={styles.td}>
                                                <span style={{ color: '#389e0d', fontWeight: '600' }}>{p.fabricadas}</span>
                                            </td>
                                            <td style={styles.td}>{tot}</td>
                                            <td style={styles.td}>
                                                <div style={styles.progressBar}>
                                                    <div style={{ ...styles.progressFill, width: `${pct}%` }} />
                                                </div>
                                                <span style={{ fontSize: '0.8rem', color: '#666' }}>{pct}%</span>
                                            </td>
                                        </tr>
                                    );
                                })}</tbody>
                            </table>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

const styles = {
    container: { minHeight: '100vh', backgroundColor: '#f4f6fb', display: 'flex', flexDirection: 'column' },
    navbar: {
        backgroundColor: '#003087', padding: '0 2rem', height: '64px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
    },
    navLeft: { display: 'flex', alignItems: 'center', gap: '0.75rem' },
    navLogo: { width: '36px', filter: 'brightness(0) invert(1)' },
    navTitle: { color: 'white', fontWeight: '600', fontSize: '1rem' },
    backBtn: {
        padding: '0.4rem 1rem', backgroundColor: 'rgba(255,255,255,0.15)',
        color: 'white', border: '1px solid rgba(255,255,255,0.3)',
        borderRadius: '4px', cursor: 'pointer', fontSize: '0.9rem',
    },
    content: { flex: 1, padding: '2rem', maxWidth: '900px', margin: '0 auto', width: '100%' },
    loading: { textAlign: 'center', padding: '4rem', color: '#888' },
    summaryCards: { display: 'flex', gap: '1rem', marginBottom: '1.5rem' },
    summaryCard: {
        flex: 1, background: 'white', borderRadius: '10px', padding: '1.25rem',
        boxShadow: '0 2px 8px rgba(0,0,0,0.07)', textAlign: 'center',
    },
    summaryNum: { fontSize: '2rem', fontWeight: '700', color: '#003087' },
    summaryLabel: { fontSize: '0.85rem', color: '#888', marginTop: '0.25rem' },
    card: { background: 'white', borderRadius: '10px', padding: '1.5rem', boxShadow: '0 2px 8px rgba(0,0,0,0.07)', marginBottom: '1.5rem' },
    cardTitle: { color: '#003087', margin: '0 0 1rem', fontSize: '1rem' },
    table: { width: '100%', borderCollapse: 'collapse' },
    th: { backgroundColor: '#f0f5ff', padding: '0.75rem', borderBottom: '2px solid #d6e4ff', textAlign: 'left', fontSize: '0.85rem', color: '#003087', fontWeight: '600' },
    td: { padding: '0.75rem', borderBottom: '1px solid #f0f0f0', fontSize: '0.9rem' },
    progressBar: { height: '8px', backgroundColor: '#f0f0f0', borderRadius: '4px', marginBottom: '2px', overflow: 'hidden' },
    progressFill: { height: '100%', backgroundColor: '#003087', borderRadius: '4px', transition: 'width 0.3s' },
};