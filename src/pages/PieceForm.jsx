import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { piecesApi } from '../api/axios';

// Convierte "10,5" o "10.500" a número correcto
const parsePeso = (valor) => {
    if (!valor && valor !== 0) return NaN;
    const str = valor.toString().trim();
    // Si tiene coma, la coma es decimal
    if (str.includes(',')) {
        return parseFloat(str.replace(/\./g, '').replace(',', '.'));
    }
    // Si no tiene coma, el punto es decimal normal (ej: 10.5)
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
    const [diferencia, setDiferencia] = useState(null);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    useEffect(() => {
        piecesApi.get('/projects').then(r => setProjects(r.data));
    }, []);

    useEffect(() => {
        if (projectId) {
            piecesApi.get(`/blocks?project_id=${projectId}`)
                .then(r => setBlocks(r.data));
            setBlockId('');
            setPieces([]);
            setPieceId('');
            setSelectedPiece(null);
            setPesoReal('');
            setDiferencia(null);
        }
    }, [projectId]);

    useEffect(() => {
        if (blockId) {
            piecesApi.get(`/pieces?block_id=${blockId}`)
                .then(r => setPieces(r.data.data));
            setPieceId('');
            setSelectedPiece(null);
            setPesoReal('');
            setDiferencia(null);
        }
    }, [blockId]);

    const handlePieceChange = (e) => {
        const id = e.target.value;
        setPieceId(id);
        setPesoReal('');
        setDiferencia(null);
        setError('');
        if (id) {
            const found = pieces.find(p => p.id === parseInt(id));
            setSelectedPiece(found || null);
        } else {
            setSelectedPiece(null);
        }
    };

    const handlePesoReal = (e) => {
        const valor = e.target.value;
        if (!/^[\d.,]*$/.test(valor)) return;
        setPesoReal(valor);
        setError('');

        if (selectedPiece && valor !== '') {
            const pesoT = parsePeso(selectedPiece.peso_teorico);
            const pesoR = parsePeso(valor);
            if (!isNaN(pesoT) && !isNaN(pesoR)) {
                setDiferencia((pesoR - pesoT).toFixed(3));
            } else {
                setDiferencia(null);
            }
        } else {
            setDiferencia(null);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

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
                peso_real: pesoRealNum,
                estado: 'fabricada',
            });
            const pieza = response.data;
            setSuccess(
                `✓ Pieza "${pieza.name}" registrada correctamente. ` +
                `Fecha: ${formatFecha(pieza.fecha_fabricacion)}`
            );
            setPesoReal('');
            setDiferencia(null);
            setSelectedPiece(pieza);
        } catch (err) {
            setError(err.response?.data?.message || 'Error al registrar la pieza.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <div style={styles.header}>
                    <h2 style={styles.title}>Registrar Fabricación</h2>
                    <button onClick={() => navigate('/dashboard')} style={styles.backBtn}>
                        ← Volver
                    </button>
                </div>

                {error && (
                    <div style={styles.alertError}>
                        ⚠ {error}
                    </div>
                )}
                {success && (
                    <div style={styles.alertSuccess}>
                        {success}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div style={styles.field}>
                        <label style={styles.label}>Proyecto</label>
                        <select value={projectId} onChange={e => setProjectId(e.target.value)} style={styles.input}>
                            <option value="">— Selecciona un proyecto —</option>
                            {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                    </div>

                    <div style={styles.field}>
                        <label style={styles.label}>Bloque</label>
                        <select value={blockId} onChange={e => setBlockId(e.target.value)} style={styles.input} disabled={!projectId}>
                            <option value="">— Selecciona un bloque —</option>
                            {blocks.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                        </select>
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
                            <div><strong>Peso teórico:</strong> {parsePeso(selectedPiece.peso_teorico).toLocaleString('es-CO')} kg</div>
                            <div><strong>Estado:</strong> <span style={{ color: selectedPiece.estado === 'fabricada' ? 'green' : 'orange' }}>{selectedPiece.estado}</span></div>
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
                            style={{
                                ...styles.input,
                                borderColor: error && !pesoReal ? '#ff4d4f' : '#ccc'
                            }}
                            placeholder="Ej: 10 o 10,5 (coma para decimales)"
                            disabled={!pieceId}
                        />
                        <small style={styles.hint}>Usa coma para decimales: 10,5 = diez con cinco kg</small>
                    </div>

                    <button type="submit" style={{
                        ...styles.button,
                        backgroundColor: loading ? '#aaa' : '#1890ff',
                        cursor: loading ? 'not-allowed' : 'pointer',
                    }} disabled={!pieceId || loading}>
                        {loading ? 'Registrando...' : 'Registrar Fabricación'}
                    </button>
                </form>
            </div>
        </div>
    );
}

const styles = {
    container: { padding: '2rem', backgroundColor: '#f0f2f5', minHeight: '100vh' },
    card: { background: 'white', padding: '2rem', borderRadius: '8px', maxWidth: '600px', margin: '0 auto', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' },
    title: { margin: 0 },
    backBtn: { padding: '0.4rem 0.8rem', backgroundColor: '#f0f0f0', border: '1px solid #ccc', borderRadius: '4px', cursor: 'pointer' },
    field: { marginBottom: '1rem', display: 'flex', flexDirection: 'column', gap: '4px' },
    label: { fontWeight: '500', fontSize: '0.9rem', color: '#555' },
    input: { padding: '0.6rem', borderRadius: '4px', border: '1px solid #ccc', fontSize: '1rem', outline: 'none' },
    button: { width: '100%', padding: '0.75rem', color: 'white', border: 'none', borderRadius: '4px', fontSize: '1rem', marginTop: '1rem' },
    alertError: { backgroundColor: '#fff2f0', border: '1px solid #ffccc7', color: '#cf1322', padding: '0.75rem', borderRadius: '4px', marginBottom: '1rem' },
    alertSuccess: { backgroundColor: '#f6ffed', border: '1px solid #b7eb8f', color: '#389e0d', padding: '0.75rem', borderRadius: '4px', marginBottom: '1rem' },
    diff: { padding: '0.75rem', borderRadius: '4px', border: '1px solid', marginBottom: '1rem', fontWeight: '500' },
    infoBox: { padding: '0.75rem', backgroundColor: '#f0f7ff', borderRadius: '4px', marginBottom: '1rem', fontSize: '0.9rem', display: 'flex', flexDirection: 'column', gap: '4px' },
    hint: { color: '#888', fontSize: '0.8rem' },
};