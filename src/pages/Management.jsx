import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { piecesApi } from '../api/axios';

const parsePeso = (valor) => {
    if (!valor && valor !== 0) return NaN;
    const str = valor.toString().trim();
    if (str.includes(',')) {
        return parseFloat(str.replace(/\./g, '').replace(',', '.'));
    }
    return parseFloat(str);
};

const formatFecha = (fecha) => {
    if (!fecha) return '-';
    return new Date(fecha).toLocaleString('es-CO', {
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit',
    });
};

export default function Management() {
    const [tab, setTab] = useState('projects');
    const [projects, setProjects] = useState([]);
    const [blocks, setBlocks] = useState([]);
    const [pieces, setPieces] = useState([]);
    const [msg, setMsg] = useState('');
    const [msgError, setMsgError] = useState('');
    const navigate = useNavigate();

    const [newProject, setNewProject] = useState({ name: '', description: '' });
    const [newBlock, setNewBlock] = useState({ project_id: '', name: '' });
    const [newPiece, setNewPiece] = useState({ block_id: '', name: '', peso_teorico: '' });

    useEffect(() => { loadProjects(); }, []);
    useEffect(() => {
        if (tab === 'blocks') loadBlocks();
        if (tab === 'pieces') { loadBlocks(); loadPieces(); }
    }, [tab]);

    const loadProjects = () => piecesApi.get('/projects').then(r => setProjects(r.data));
    const loadBlocks = () => piecesApi.get('/blocks').then(r => setBlocks(r.data));
    const loadPieces = () => piecesApi.get('/pieces').then(r => setPieces(r.data.data));

    const showMsg = (text) => { setMsg(text); setTimeout(() => setMsg(''), 3000); };
    const showError = (text) => { setMsgError(text); setTimeout(() => setMsgError(''), 4000); };

    const createProject = async () => {
        if (!newProject.name) { showError('El nombre del proyecto es obligatorio.'); return; }
        try {
            await piecesApi.post('/projects', newProject);
            setNewProject({ name: '', description: '' });
            loadProjects();
            showMsg('✓ Proyecto creado correctamente.');
        } catch { showError('Error al crear el proyecto.'); }
    };

    const deleteProject = async (id) => {
        if (!confirm('¿Eliminar proyecto? Se eliminarán todos sus bloques y piezas.')) return;
        try {
            await piecesApi.delete(`/projects/${id}`);
            loadProjects();
            showMsg('Proyecto eliminado.');
        } catch { showError('Error al eliminar.'); }
    };

    const createBlock = async () => {
        if (!newBlock.name || !newBlock.project_id) { showError('Selecciona un proyecto y escribe el nombre del bloque.'); return; }
        try {
            await piecesApi.post('/blocks', newBlock);
            setNewBlock({ project_id: '', name: '' });
            loadBlocks();
            showMsg('✓ Bloque creado correctamente.');
        } catch { showError('Error al crear el bloque.'); }
    };

    const deleteBlock = async (id) => {
        if (!confirm('¿Eliminar bloque? Se eliminarán todas sus piezas.')) return;
        try {
            await piecesApi.delete(`/blocks/${id}`);
            loadBlocks();
            showMsg('Bloque eliminado.');
        } catch { showError('Error al eliminar.'); }
    };

    const createPiece = async () => {
        if (!newPiece.name || !newPiece.block_id || !newPiece.peso_teorico) {
            showError('Todos los campos son obligatorios.');
            return;
        }
        const pesoNum = parsePeso(newPiece.peso_teorico);
        if (isNaN(pesoNum) || pesoNum <= 0) {
            showError('Peso inválido. Usa número entero (10) o decimal con coma (10,5).');
            return;
        }
        try {
            await piecesApi.post('/pieces', { ...newPiece, peso_teorico: pesoNum });
            setNewPiece({ block_id: '', name: '', peso_teorico: '' });
            loadPieces();
            showMsg('✓ Pieza creada correctamente.');
        } catch { showError('Error al crear la pieza.'); }
    };

    const deletePiece = async (id) => {
        if (!confirm('¿Eliminar pieza?')) return;
        try {
            await piecesApi.delete(`/pieces/${id}`);
            loadPieces();
            showMsg('Pieza eliminada.');
        } catch { showError('Error al eliminar.'); }
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <div style={styles.header}>
                    <h2 style={{ margin: 0 }}>Gestión</h2>
                    <button onClick={() => navigate('/dashboard')} style={styles.backBtn}>← Volver</button>
                </div>

                {msg && <div style={styles.alertSuccess}>{msg}</div>}
                {msgError && <div style={styles.alertError}>⚠ {msgError}</div>}

                <div style={styles.tabs}>
                    {['projects', 'blocks', 'pieces'].map(t => (
                        <button key={t} onClick={() => setTab(t)}
                            style={{ ...styles.tab, ...(tab === t ? styles.tabActive : {}) }}>
                            {t === 'projects' ? '📁 Proyectos' : t === 'blocks' ? '🧱 Bloques' : '⚙ Piezas'}
                        </button>
                    ))}
                </div>

                {/* PROJECTS */}
                {tab === 'projects' && (
                    <div>
                        <div style={styles.form}>
                            <input placeholder="Nombre del proyecto *" value={newProject.name}
                                onChange={e => setNewProject({ ...newProject, name: e.target.value })}
                                style={styles.input} />
                            <input placeholder="Descripción (opcional)" value={newProject.description}
                                onChange={e => setNewProject({ ...newProject, description: e.target.value })}
                                style={styles.input} />
                            <button onClick={createProject} style={styles.btnAdd}>+ Agregar</button>
                        </div>
                        <table style={styles.table}>
                            <thead><tr>
                                <th style={styles.th}>ID</th>
                                <th style={styles.th}>Nombre</th>
                                <th style={styles.th}>Descripción</th>
                                <th style={styles.th}>Acciones</th>
                            </tr></thead>
                            <tbody>{projects.length === 0 ? (
                                <tr><td colSpan={4} style={{ ...styles.td, textAlign: 'center', color: '#aaa' }}>No hay proyectos</td></tr>
                            ) : projects.map(p => (
                                <tr key={p.id}>
                                    <td style={styles.td}>{p.id}</td>
                                    <td style={styles.td}>{p.name}</td>
                                    <td style={styles.td}>{p.description || '-'}</td>
                                    <td style={styles.td}>
                                        <button onClick={() => deleteProject(p.id)} style={styles.btnDelete}>Eliminar</button>
                                    </td>
                                </tr>
                            ))}</tbody>
                        </table>
                    </div>
                )}

                {/* BLOCKS */}
                {tab === 'blocks' && (
                    <div>
                        <div style={styles.form}>
                            <select value={newBlock.project_id}
                                onChange={e => setNewBlock({ ...newBlock, project_id: e.target.value })}
                                style={styles.input}>
                                <option value="">— Selecciona proyecto —</option>
                                {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                            </select>
                            <input placeholder="Nombre del bloque *" value={newBlock.name}
                                onChange={e => setNewBlock({ ...newBlock, name: e.target.value })}
                                style={styles.input} />
                            <button onClick={createBlock} style={styles.btnAdd}>+ Agregar</button>
                        </div>
                        <table style={styles.table}>
                            <thead><tr>
                                <th style={styles.th}>ID</th>
                                <th style={styles.th}>Nombre</th>
                                <th style={styles.th}>Proyecto</th>
                                <th style={styles.th}>Acciones</th>
                            </tr></thead>
                            <tbody>{blocks.length === 0 ? (
                                <tr><td colSpan={4} style={{ ...styles.td, textAlign: 'center', color: '#aaa' }}>No hay bloques</td></tr>
                            ) : blocks.map(b => (
                                <tr key={b.id}>
                                    <td style={styles.td}>{b.id}</td>
                                    <td style={styles.td}>{b.name}</td>
                                    <td style={styles.td}>{b.project?.name}</td>
                                    <td style={styles.td}>
                                        <button onClick={() => deleteBlock(b.id)} style={styles.btnDelete}>Eliminar</button>
                                    </td>
                                </tr>
                            ))}</tbody>
                        </table>
                    </div>
                )}

                {/* PIECES */}
                {tab === 'pieces' && (
                    <div>
                        <div style={styles.form}>
                            <select value={newPiece.block_id}
                                onChange={e => setNewPiece({ ...newPiece, block_id: e.target.value })}
                                style={styles.input}>
                                <option value="">— Selecciona bloque —</option>
                                {blocks.map(b => <option key={b.id} value={b.id}>{b.name} ({b.project?.name})</option>)}
                            </select>
                            <input placeholder="Nombre de la pieza *" value={newPiece.name}
                                onChange={e => setNewPiece({ ...newPiece, name: e.target.value })}
                                style={styles.input} />
                            <input
                                placeholder="Peso teórico kg (ej: 10 o 10,5)"
                                type="text"
                                value={newPiece.peso_teorico}
                                onChange={e => {
                                    const v = e.target.value;
                                    if (/^[\d.,]*$/.test(v)) setNewPiece({ ...newPiece, peso_teorico: v });
                                }}
                                style={styles.input} />
                            <button onClick={createPiece} style={styles.btnAdd}>+ Agregar</button>
                        </div>
                        <small style={{ color: '#888', display: 'block', marginBottom: '1rem' }}>
                            💡 Peso: usa número entero (10) o coma para decimales (10,5). No uses punto.
                        </small>
                        <div style={{ overflowX: 'auto' }}>
                            <table style={styles.table}>
                                <thead><tr>
                                    <th style={styles.th}>ID</th>
                                    <th style={styles.th}>Nombre</th>
                                    <th style={styles.th}>Bloque</th>
                                    <th style={styles.th}>Peso teórico</th>
                                    <th style={styles.th}>Peso real</th>
                                    <th style={styles.th}>Diferencia</th>
                                    <th style={styles.th}>Estado</th>
                                    <th style={styles.th}>Fecha fabricación</th>
                                    <th style={styles.th}>Acciones</th>
                                </tr></thead>
                                <tbody>{pieces.length === 0 ? (
                                    <tr><td colSpan={9} style={{ ...styles.td, textAlign: 'center', color: '#aaa' }}>No hay piezas</td></tr>
                                ) : pieces.map(p => (
                                    <tr key={p.id}>
                                        <td style={styles.td}>{p.id}</td>
                                        <td style={styles.td}>{p.name}</td>
                                        <td style={styles.td}>{p.block?.name}</td>
                                        <td style={styles.td}>{parsePeso(p.peso_teorico).toLocaleString('es-CO')} kg</td>
                                        <td style={styles.td}>{p.peso_real ? parsePeso(p.peso_real).toLocaleString('es-CO') + ' kg' : '-'}</td>
                                        <td style={styles.td}>{p.diferencia_peso ?? '-'}</td>
                                        <td style={styles.td}>
                                            <span style={{ color: p.estado === 'fabricada' ? 'green' : 'orange', fontWeight: '500' }}>
                                                {p.estado}
                                            </span>
                                        </td>
                                        <td style={styles.td}>{formatFecha(p.fecha_fabricacion)}</td>
                                        <td style={styles.td}>
                                            <button onClick={() => deletePiece(p.id)} style={styles.btnDelete}>Eliminar</button>
                                        </td>
                                    </tr>
                                ))}</tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

const styles = {
    container: { padding: '2rem', backgroundColor: '#f0f2f5', minHeight: '100vh' },
    card: { background: 'white', padding: '2rem', borderRadius: '8px', maxWidth: '1000px', margin: '0 auto', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' },
    backBtn: { padding: '0.4rem 0.8rem', backgroundColor: '#f0f0f0', border: '1px solid #ccc', borderRadius: '4px', cursor: 'pointer' },
    tabs: { display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', borderBottom: '2px solid #f0f0f0', paddingBottom: '0.5rem' },
    tab: { padding: '0.5rem 1rem', border: 'none', backgroundColor: 'transparent', cursor: 'pointer', borderRadius: '4px', fontSize: '0.95rem' },
    tabActive: { backgroundColor: '#1890ff', color: 'white' },
    form: { display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' },
    input: { padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc', fontSize: '0.9rem', flex: 1, minWidth: '150px' },
    btnAdd: { padding: '0.5rem 1rem', backgroundColor: '#52c41a', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', whiteSpace: 'nowrap' },
    btnDelete: { padding: '0.3rem 0.6rem', backgroundColor: '#ff4d4f', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' },
    table: { width: '100%', borderCollapse: 'collapse' },
    th: { backgroundColor: '#fafafa', padding: '0.75rem', borderBottom: '2px solid #f0f0f0', textAlign: 'left', fontSize: '0.85rem', whiteSpace: 'nowrap' },
    td: { padding: '0.75rem', borderBottom: '1px solid #f0f0f0', fontSize: '0.85rem' },
    alertSuccess: { backgroundColor: '#f6ffed', border: '1px solid #b7eb8f', color: '#389e0d', padding: '0.75rem', borderRadius: '4px', marginBottom: '1rem' },
    alertError: { backgroundColor: '#fff2f0', border: '1px solid #ffccc7', color: '#cf1322', padding: '0.75rem', borderRadius: '4px', marginBottom: '1rem' },
};