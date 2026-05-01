import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { piecesApi } from '../api/axios';
import { Bar } from 'react-chartjs-2';
import {
    Chart as ChartJS, CategoryScale, LinearScale,
    BarElement, Title, Tooltip, Legend
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function Report() {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const projectsRes = await piecesApi.get('/projects');
                const projectsData = projectsRes.data;

                const projectsWithPieces = await Promise.all(
                    projectsData.map(async (project) => {
                        const pendientes = await piecesApi.get(`/pieces?project_id=${project.id}&estado=pendiente`);
                        const fabricadas = await piecesApi.get(`/pieces?project_id=${project.id}&estado=fabricada`);
                        return {
                            ...project,
                            pendientes: pendientes.data.total,
                            fabricadas: fabricadas.data.total,
                        };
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

    const chartData = {
        labels: projects.map(p => p.name),
        datasets: [
            {
                label: 'Pendientes',
                data: projects.map(p => p.pendientes),
                backgroundColor: '#ff7875',
            },
            {
                label: 'Fabricadas',
                data: projects.map(p => p.fabricadas),
                backgroundColor: '#95de64',
            },
        ],
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <div style={styles.header}>
                    <h2>Reporte de Piezas</h2>
                    <button onClick={() => navigate('/dashboard')} style={styles.backBtn}>
                        ← Volver
                    </button>
                </div>

                {loading ? (
                    <p>Cargando datos...</p>
                ) : (
                    <>
                        <Bar data={chartData} options={{
                            responsive: true,
                            plugins: {
                                legend: { position: 'top' },
                                title: { display: true, text: 'Piezas por Proyecto' },
                            },
                        }} />

                        <table style={styles.table}>
                            <thead>
                                <tr>
                                    <th style={styles.th}>Proyecto</th>
                                    <th style={styles.th}>Pendientes</th>
                                    <th style={styles.th}>Fabricadas</th>
                                    <th style={styles.th}>Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                {projects.map(p => (
                                    <tr key={p.id}>
                                        <td style={styles.td}>{p.name}</td>
                                        <td style={styles.td}>{p.pendientes}</td>
                                        <td style={styles.td}>{p.fabricadas}</td>
                                        <td style={styles.td}>{p.pendientes + p.fabricadas}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </>
                )}
            </div>
        </div>
    );
}

const styles = {
    container: { padding: '2rem', backgroundColor: '#f0f2f5', minHeight: '100vh' },
    card: { background: 'white', padding: '2rem', borderRadius: '8px', maxWidth: '800px', margin: '0 auto', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' },
    backBtn: { padding: '0.4rem 0.8rem', backgroundColor: '#f0f0f0', border: '1px solid #ccc', borderRadius: '4px', cursor: 'pointer' },
    table: { width: '100%', borderCollapse: 'collapse', marginTop: '2rem' },
    th: { backgroundColor: '#fafafa', padding: '0.75rem', borderBottom: '2px solid #f0f0f0', textAlign: 'left' },
    td: { padding: '0.75rem', borderBottom: '1px solid #f0f0f0' },
};