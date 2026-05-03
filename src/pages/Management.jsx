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
        if (!newProject.name) { showError('El nombre es obligatorio.'); return; }
        try { await piecesApi.post('/projects', newProject); setNewProject({ name: '', description: '' }); loadProjects(); showMsg('✓ Proyecto creado.'); }
        catch { showError('Error al crear.'); }
    };
    const deleteProject = async (id) => {
        if (!confirm('¿Eliminar proyecto y todos sus datos?')) return;
        try { await piecesApi.delete(`/projects/${id}`); loadProjects(); showMsg('Proyecto eliminado.'); }
        catch { showError('Error al eliminar.'); }
    };
    const createBlock = async () => {
        if (!newBlock.name || !newBlock.project_id) { showError('Selecciona proyecto y escribe el nombre.'); return; }
        try { await piecesApi.post('/blocks', newBlock); setNewBlock({ project_id: '', name: '' }); loadBlocks(); showMsg('✓ Bloque creado.'); }
        catch { showError('Error al crear.'); }
    };
    const deleteBlock = async (id) => {
        if (!confirm('¿Eliminar bloque y sus piezas?')) return;
        try { await piecesApi.delete(`/blocks/${id}`); loadBlocks(); showMsg('Bloque eliminado.'); }
        catch { showError('Error al eliminar.'); }
    };
    const createPiece = async () => {
        if (!newPiece.name || !newPiece.block_id || !newPiece.peso_teorico) { showError('Todos los campos son obligatorios.'); return; }
        const pesoNum = parsePeso(newPiece.peso_teorico);
        if (isNaN(pesoNum) || pesoNum <= 0) { showError('Peso inválido. Ej: 10 o 10,5'); return; }
        try { await piecesApi.post('/pieces', { ...newPiece, peso_teorico: pesoNum }); setNewPiece({ block_id: '', name: '', peso_teorico: '' }); loadPieces(); showMsg('✓ Pieza creada.'); }
        catch { showError('Error al crear.'); }
    };
    const deletePiece = async (id) => {
        if (!confirm('¿Eliminar pieza?')) return;
        try { await piecesApi.delete(`/pieces/${id}`); loadPieces(); showMsg('Pieza eliminada.'); }
        catch { showError('Error al eliminar.'); }
    };

    const tabs = [
        { key: 'projects', label: '📁 Proyectos' },
        { key: 'blocks', label: '🧱 Bloques' },
        { key: 'pieces', label: '⚙ Piezas' },
    ];

    return (
        <div style={styles.container}>
            <div style={styles.navbar}>
                <div style={styles.navLeft}>
                    <img src="/cotecmar.png" alt="Cotecmar" style={styles.navLogo} />
                    <span style={styles.navTitle}>COTECMAR — Gestión</span>
                </div>
                <button onClick={() => navigate('/dashboard')} style={styles.backBtn}>← Volver</button>
            </div>

            <div style={styles.content}>
                {msg && <div style={styles.alertSuccess}>{msg}</div>}
                {msgError && <div style={styles.alertError}>⚠ {msgError}</div>}

                <div style={styles.tabs}>
                    {tabs.map(t => (
                        <button key={t.key} onClick={() => setTab(t.key)}
                            style={{ ...styles.tab, ...(tab === t.key ? styles.tabActive : {}) }}>
                            {t.label}
                        </button>
                    ))}
                </div>

                <div style={styles.card}>
                    {/* PROJECTS */}
                    {tab === 'projects' && (
                        <div>
                            <h3 style={styles.sectionTitle}>Agregar Proyecto</h3>
                            <div style={styles.form}>
                                <input placeholder="Nombre del proyecto *" value={newProject.name}
                                    onChange={e => setNewProject({ ...newProject, name: e.target.value })}
                                    style={styles.input} />
                                <input placeholder="Descripción (opcional)" value={newProject.description}
                                    onChange={e => setNewProject({ ...newProject, description: e.target.value })}
                                    style={styles.input} />
                                <button onClick={createProject} style={styles.btnAdd}>+ Agregar</button>
                            </div>
                            <h3 style={styles.sectionTitle}>Proyectos registrados</h3>
                            <table style={styles.table}>
                                <thead><tr>
                                    <th style={styles.th}>ID</th><th style={styles.th}>Nombre</th>
                                    <th style={styles.th}>Descripción</th><th style={styles.th}>Acciones</th>
                                </tr></thead>
                                <tbody>{projects.length === 0 ? (
                                    <tr><td colSpan={4} style={styles.empty}>No hay proyectos registrados</td></tr>
                                ) : projects.map(p => (
                                    <tr key={p.id} style={styles.tr}>
                                        <td style={styles.td}>{p.id}</td>
                                        <td style={styles.td}><strong>{p.name}</strong></td>
                                        <td style={styles.td}>{p.description || '-'}</td>
                                        <td style={styles.td}><button onClick={() => deleteProject(p.id)} style={styles.btnDelete}>Eliminar</button></td>
                                    </tr>
                                ))}</tbody>
                            </table>
                        </div>
                    )}

                    {/* BLOCKS */}
                    {tab === 'blocks' && (
                        <div>
                            <h3 style={styles.sectionTitle}>Agregar Bloque</h3>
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
                            <h3 style={styles.sectionTitle}>Bloques registrados</h3>
                            <table style={styles.table}>
                                <thead><tr>
                                    <th style={styles.th}>ID</th><th style={styles.th}>Nombre</th>
                                    <th style={styles.th}>Proyecto</th><th style={styles.th}>Acciones</th>
                                </tr></thead>
                                <tbody>{blocks.length === 0 ? (
                                    <tr><td colSpan={4} style={styles.empty}>No hay bloques registrados</td></tr>
                                ) : blocks.map(b => (
                                    <tr key={b.id} style={styles.tr}>
                                        <td style={styles.td}>{b.id}</td>
                                        <td style={styles.td}><strong>{b.name}</strong></td>
                                        <td style={styles.td}>{b.project?.name}</td>
                                        <td style={styles.td}><button onClick={() => deleteBlock(b.id)} style={styles.btnDelete}>Eliminar</button></td>
                                    </tr>
                                ))}</tbody>
                            </table>
                        </div>
                    )}

                    {/* PIECES */}
                    {tab === 'pieces' && (
                        <div>
                            <h3 style={styles.sectionTitle}>Agregar Pieza</h3>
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
                                <input placeholder="Peso teórico kg (ej: 10,5)" type="text" value={newPiece.peso_teorico}
                                    onChange={e => { const v = e.target.value; if (/^[\d.,]*$/.test(v)) setNewPiece({ ...newPiece, peso_teorico: v }); }}
                                    style={styles.input} />
                                <button onClick={createPiece} style={styles.btnAdd}>+ Agregar</button>
                            </div>
                            <small style={{ color: '#888', display: 'block', marginBottom: '1rem' }}>
                                💡 Usa coma para decimales: 10,5 = diez punto cinco kg
                            </small>
                            <h3 style={styles.sectionTitle}>Piezas registradas</h3>
                            <div style={{ overflowX: 'auto' }}>
                                <table style={styles.table}>
                                    <thead><tr>
                                        <th style={styles.th}>ID</th><th style={styles.th}>Nombre</th>
                                        <th style={styles.th}>Bloque</th><th style={styles.th}>P. Teórico</th>
                                        <th style={styles.th}>P. Real</th><th style={styles.th}>Diferencia</th>
                                        <th style={styles.th}>Estado</th><th style={styles.th}>Fecha Fab.</th>
                                        <th style={styles.th}>Acciones</th>
                                    </tr></thead>
                                    <tbody>{pieces.length === 0 ? (
                                        <tr><td colSpan={9} style={styles.empty}>No hay piezas registradas</td></tr>
                                    ) : pieces.map(p => (
                                        <tr key={p.id} style={styles.tr}>
                                            <td style={styles.td}>{p.id}</td>
                                            <td style={styles.td}><strong>{p.name}</strong></td>
                                            <td style={styles.td}>{p.block?.name}</td>
                                            <td style={styles.td}>{parsePeso(p.peso_teorico).toLocaleString('es-CO')} kg</td>
                                            <td style={styles.td}>{p.peso_real ? parsePeso(p.peso_real).toLocaleString('es-CO') + ' kg' : '-'}</td>
                                            <td style={styles.td}>{p.diferencia_peso ?? '-'}</td>
                                            <td style={styles.td}>
                                                <span style={{
                                                    padding: '0.2rem 0.6rem', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '600',
                                                    backgroundColor: p.estado === 'fabricada' ? '#f6ffed' : '#fff7e6',
                                                    color: p.estado === 'fabricada' ? '#389e0d' : '#d46b08',
                                                    border: `1px solid ${p.estado === 'fabricada' ? '#b7eb8f' : '#ffd591'}`,
                                                }}>
                                                    {p.estado}
                                                </span>
                                            </td>
                                            <td style={styles.td}>{formatFecha(p.fecha_fabricacion)}</td>
                                            <td style={styles.td}><button onClick={() => deletePiece(p.id)} style={styles.btnDelete}>Eliminar</button></td>
                                        </tr>
                                    ))}</tbody>
                                </table>
                            </div>
                        </div>
                    )}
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
    content: { flex: 1, padding: '2rem', maxWidth: '1100px', margin: '0 auto', width: '100%' },
    tabs: { display: 'flex', gap: '0.5rem', marginBottom: '1rem' },
    tab: {
        padding: '0.6rem 1.25rem', border: '1.5px solid #d6e4ff',
        backgroundColor: 'white', cursor: 'pointer', borderRadius: '6px',
        fontSize: '0.95rem', color: '#003087', fontWeight: '500',
    },
    tabActive: { backgroundColor: '#003087', color: 'white', border: '1.5px solid #003087' },
    card: { background: 'white', borderRadius: '10px', padding: '2rem', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' },
    sectionTitle: { color: '#003087', fontSize: '1rem', marginBottom: '0.75rem', marginTop: '0' },
    form: { display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' },
    input: { padding: '0.6rem 0.75rem', borderRadius: '6px', border: '1.5px solid #ddd', fontSize: '0.9rem', flex: 1, minWidth: '150px' },
    btnAdd: { padding: '0.6rem 1.25rem', backgroundColor: '#003087', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', whiteSpace: 'nowrap' },
    btnDelete: { padding: '0.3rem 0.75rem', backgroundColor: '#ff4d4f', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem' },
    table: { width: '100%', borderCollapse: 'collapse' },
    th: { backgroundColor: '#f0f5ff', padding: '0.75rem', borderBottom: '2px solid #d6e4ff', textAlign: 'left', fontSize: '0.85rem', color: '#003087', fontWeight: '600', whiteSpace: 'nowrap' },
    td: { padding: '0.75rem', borderBottom: '1px solid #f0f0f0', fontSize: '0.85rem' },
    tr: { transition: 'background 0.15s' },
    empty: { padding: '2rem', textAlign: 'center', color: '#aaa', fontSize: '0.9rem' },
    alertSuccess: { backgroundColor: '#f6ffed', border: '1px solid #b7eb8f', color: '#389e0d', padding: '0.75rem', borderRadius: '6px', marginBottom: '1rem' },
    alertError: { backgroundColor: '#fff2f0', border: '1px solid #ffccc7', color: '#cf1322', padding: '0.75rem', borderRadius: '6px', marginBottom: '1rem' },
};