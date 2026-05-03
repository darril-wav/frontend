import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const cards = [
    {
        route: '/management',
        icon: '📁',
        title: 'Gestión',
        desc: 'Administrar proyectos, bloques y piezas',
        color: '#003087',
    },
    {
        route: '/form',
        icon: '⚙️',
        title: 'Registrar Pieza',
        desc: 'Registrar peso real y estado de fabricación',
        color: '#0050b3',
    },
    {
        route: '/report',
        icon: '📊',
        title: 'Informes',
        desc: 'Ver piezas pendientes vs fabricadas por proyecto',
        color: '#096dd9',
    },
];

export default function Dashboard() {
    const { logout, user } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => { logout(); navigate('/login'); };

    return (
        <div style={styles.container}>
            {/* Navbar */}
            <div style={styles.navbar}>
                <div style={styles.navLeft}>
                    <img src="/cotecmar.png" alt="Cotecmar" style={styles.navLogo} />
                    <span style={styles.navTitle}>COTECMAR — Sistema de Gestión de Piezas</span>
                </div>
                <div style={styles.navRight}>
                    <span style={styles.navUser}>👤 {user?.name || 'Usuario'}</span>
                    <button onClick={handleLogout} style={styles.logoutBtn}>Cerrar Sesión</button>
                </div>
            </div>

            {/* Content */}
            <div style={styles.content}>
                <h2 style={styles.welcome}>Panel Principal</h2>
                <p style={styles.welcomeSub}>Selecciona una opción para comenzar</p>

                <div style={styles.cards}>
                    {cards.map(c => (
                        <div key={c.route} style={styles.card} onClick={() => navigate(c.route)}>
                            <div style={{ ...styles.cardIcon, backgroundColor: c.color }}>
                                {c.icon}
                            </div>
                            <div style={styles.cardBody}>
                                <h3 style={styles.cardTitle}>{c.title}</h3>
                                <p style={styles.cardDesc}>{c.desc}</p>
                            </div>
                            <span style={styles.cardArrow}>→</span>
                        </div>
                    ))}
                </div>
            </div>

            <div style={styles.footerBar}>
                © 2024 Cotecmar — Corporación de Ciencia y Tecnología para el Desarrollo de la Industria Naval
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
    navRight: { display: 'flex', alignItems: 'center', gap: '1rem' },
    navUser: { color: 'rgba(255,255,255,0.85)', fontSize: '0.9rem' },
    logoutBtn: {
        padding: '0.4rem 1rem', backgroundColor: 'rgba(255,255,255,0.15)',
        color: 'white', border: '1px solid rgba(255,255,255,0.3)',
        borderRadius: '4px', cursor: 'pointer', fontSize: '0.9rem',
    },
    content: { flex: 1, padding: '3rem 2rem', maxWidth: '900px', margin: '0 auto', width: '100%' },
    welcome: { margin: '0 0 0.25rem', color: '#003087', fontSize: '1.6rem' },
    welcomeSub: { margin: '0 0 2.5rem', color: '#888', fontSize: '0.95rem' },
    cards: { display: 'flex', flexDirection: 'column', gap: '1rem' },
    card: {
        background: 'white', borderRadius: '10px', padding: '1.25rem 1.5rem',
        display: 'flex', alignItems: 'center', gap: '1.25rem',
        cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.07)',
        border: '1px solid #e8edf5', transition: 'transform 0.15s',
    },
    cardIcon: {
        width: '52px', height: '52px', borderRadius: '10px',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '1.5rem', flexShrink: 0,
    },
    cardBody: { flex: 1 },
    cardTitle: { margin: '0 0 0.25rem', color: '#003087', fontSize: '1.05rem' },
    cardDesc: { margin: 0, color: '#666', fontSize: '0.9rem' },
    cardArrow: { color: '#003087', fontSize: '1.2rem', fontWeight: 'bold' },
    footerBar: {
        backgroundColor: '#003087', color: 'rgba(255,255,255,0.6)',
        textAlign: 'center', padding: '0.75rem', fontSize: '0.78rem',
    },
};