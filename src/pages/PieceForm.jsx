import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { piecesApi } from '../api/axios';

const parsePeso = (valor) => {
    if (!valor && valor !== 0) return NaN;
    const str = valor.toString().trim();
    if (str.includes(',')) return parseFloat(str.replace(/\./g, '').replace(',', '.'));
    return parseFloat(str);
};

const formatFecha = (fecha) => {
    if (!fecha) return '-';
    return new Date(fecha).toLocaleString('es-CO', {
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit',
    });
};

export default function PieceForm() {
    const [projects, setProjects] = useState([]);
    const [blocks, setBlocks] = useState([]);
    const [pieces, setPieces] = useState([]);
    const [selectedPiece, setSelectedPiece] = useState(null);
    const [projectId, setProjectId] = useState('');
    const [blockId, setBlockId] = useState('');
    const [pieceId, setPieceId] = useState('');
    const [pesoReal, setPesoReal] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => { piecesApi.get('/projects').then(r => setProjects(r.data)); }, []);

    useEffect(() => {
        if (projectId) {
            piecesApi.get(`/blocks?project_id=${projectId}`).then(r => setBlocks(r.data));
            setBlockId(''); setPieces([]); setPieceId(''); setSelectedPiece(null); setPesoReal('');
        }
    }, [projectId]);

    useEffect(() => {
        if (blockId) {
            piecesApi.get(`/pieces?block_id=${blockId}`).then(r => setPieces(r.data.data));
            setPieceId(''); setSelectedPiece(null); setPesoReal('');
        }
    }, [blockId]);

    const handlePieceChange = (e) => {
        const id = e.target.value;
        setPieceId(id);
        setPesoReal('');
        setError('');
        setSelectedPiece(id ? pieces.find(p => p.id === parseInt(id)) || null : null);
    };

    const handlePesoReal = (e) => {
        const valor = e.target.value;
        if (!/^[\d.,]*$/.test(valor)) return;
        setPesoReal(valor);
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(''); setSuccess('');
        if (!projectId) { setError('Selecciona un proyecto.'); return; }
        if (!blockId) { setError('Selecciona un bloque.'); return; }
        if (!pieceId) { setError('Selecciona una pieza.'); return; }
        const pesoRealNum = parsePeso(pesoReal);
        if (!pesoReal || isNaN(pesoRealNum) || pesoRealNum <= 0) {
            setError('El peso real debe ser un número válido mayor a 0. Ej: 10 o 10,5');
            return;
        }
        setLoading(true);
        try {
            const response = await piecesApi.put(`/pieces/${pieceId}`, {
                peso_real: pesoRealNum, estado: 'fabricada',
            });
            const pieza = response.data;
            setSuccess(`✓ Pieza "${pieza.name}" registrada. Fecha: ${formatFecha(pieza.fecha_fabricacion)}`);
            setPesoReal('');
            setSelectedPiece(pieza);
        } catch (err) {
            setError(err.response?.data?.message || 'Error al registrar la pieza.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.navbar}>
                <div style={styles.navLeft}>
                    <img src="/cotecmar.png" alt="Cotecmar" style={styles.navLogo} />
                    <span style={styles.navTitle}>COTECMAR — Registrar Fabricación</span>
                </div>
                <button onClick={() => navigate('/dashboard')} style={styles.backBtn}>← Volver</button>
            </div>

            <div style={styles.content}>
                <div style={styles.card}>
                    <h2 style={styles.cardTitle}>Registrar Fabricación de Pieza</h2>
                    <p style={styles.cardSub}>Selecciona la pieza y registra el peso real de fabricación</p>

                    {error && <div style={styles.alertError}>⚠ {error}</div>}
                    {success && <div style={styles.alertSuccess}>{success}</div>}

                    <form onSubmit={handleSubmit}>
                        <div style={styles.row}>
                            <div style={styles.field}>
                                <label style={styles.label}>Proyecto</label>
                                <select value={projectId} onChange={e => setProjectId(e.target.value)} style={styles.input}>
                                    <option value="">— Selecciona —</option>
                                    {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                                </select>
                            </div>
                            <div style={styles.field}>
                                <label style={styles.label}>Bloque</label>
                                <select value={blockId} onChange={e => setBlockId(e.target.value)} style={styles.input} disabled={!projectId}>
                                    <option value="">— Selecciona —</option>
                                    {blocks.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                                </select>
                            </div>
                        </div>

                        <div style={styles.field}>
                            <label style={styles.label}>Pieza</label>
                            <select value={pieceId} onChange={handlePieceChange} style={styles.input} disabled={!blockId}>
                                <option value="">— Selecciona una pieza —</option>
                                {pieces.map(p => (
                                    <option key={p.id} value={p.id}>
                                        {p.name} — teórico: {parsePeso(p.peso_teorico).toLocaleString('es-CO')} kg
                                        {p.estado === 'fabricada' ? ' ✓' : ''}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {selectedPiece && (
                            <div style={styles.infoBox}>
                                <div style={styles.infoRow}>
                                    <span><strong>Peso teórico:</strong> {parsePeso(selectedPiece.peso_teorico).toLocaleString('es-CO')} kg</span>
                                    <span><strong>Estado:</strong> <span style={{ color: selectedPiece.estado === 'fabricada' ? '#52c41a' : '#fa8c16', fontWeight: '600' }}>{selectedPiece.estado}</span></span>
                                </div>
                                {selectedPiece.fecha_fabricacion && (
                                    <div><strong>Fecha fabricación:</strong> {formatFecha(selectedPiece.fecha_fabricacion)}</div>
                                )}
                            </div>
                        )}

                        <div style={styles.field}>
                            <label style={styles.label}>Peso Real (kg)</label>
                            <input
                                type="text"
                                value={pesoReal}
                                onChange={handlePesoReal}
                                style={styles.input}
                                placeholder="Ej: 10 o 10,5 (coma para decimales)"
                                disabled={!pieceId}
                            />
                            <small style={styles.hint}>Usa coma para decimales: 10,5 = diez con cinco kg</small>
                        </div>

                        <button type="submit" style={{
                            ...styles.button,
                            opacity: loading ? 0.7 : 1,
                            cursor: loading ? 'not-allowed' : 'pointer',
                        }} disabled={!pieceId || loading}>
                            {loading ? 'Registrando...' : '✓ Registrar Fabricación'}
                        </button>
                    </form>
                </div>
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
    content: { flex: 1, padding: '2rem', maxWidth: '700px', margin: '0 auto', width: '100%' },
    card: { background: 'white', borderRadius: '10px', padding: '2rem', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' },
    cardTitle: { margin: '0 0 0.25rem', color: '#003087', fontSize: '1.3rem' },
    cardSub: { margin: '0 0 1.5rem', color: '#888', fontSize: '0.9rem' },
    row: { display: 'flex', gap: '1rem' },
    field: { marginBottom: '1rem', display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 },
    label: { fontSize: '0.85rem', fontWeight: '600', color: '#444' },
    input: { padding: '0.7rem 1rem', borderRadius: '6px', border: '1.5px solid #ddd', fontSize: '0.95rem', outline: 'none' },
    button: {
        width: '100%', padding: '0.85rem', backgroundColor: '#003087',
        color: 'white', border: 'none', borderRadius: '6px',
        fontSize: '1rem', fontWeight: '600', marginTop: '0.5rem',
    },
    alertError: { backgroundColor: '#fff2f0', border: '1px solid #ffccc7', color: '#cf1322', padding: '0.75rem', borderRadius: '6px', marginBottom: '1rem' },
    alertSuccess: { backgroundColor: '#f6ffed', border: '1px solid #b7eb8f', color: '#389e0d', padding: '0.75rem', borderRadius: '6px', marginBottom: '1rem' },
    infoBox: { backgroundColor: '#f0f5ff', border: '1px solid #d6e4ff', borderRadius: '6px', padding: '0.75rem 1rem', marginBottom: '1rem', fontSize: '0.9rem' },
    infoRow: { display: 'flex', gap: '2rem', marginBottom: '0.25rem' },
    hint: { color: '#888', fontSize: '0.8rem' },
};