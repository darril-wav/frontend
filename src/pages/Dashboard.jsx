import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
    const { logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h1>Dashboard</h1>
                <button onClick={handleLogout} style={styles.logoutBtn}>
                    Cerrar Sesión
                </button>
            </div>
            <div style={styles.cards}>
                <div style={styles.card} onClick={() => navigate('/management')}>
                    <h3>Gestión</h3>
                    <p>Administrar proyectos, bloques y piezas</p>
                </div>
                <div style={styles.card} onClick={() => navigate('/form')}>
                    <h3>Registrar Pieza</h3>
                    <p>Registra el peso y estado de una pieza</p>
                </div>
                <div style={styles.card} onClick={() => navigate('/report')}>
                    <h3>Informes</h3>
                    <p>Ver piezas pendientes vs fabricadas</p>
                </div>
            </div>
        </div>
    );
}

const styles = {
    container: { padding: '2rem', backgroundColor: '#f0f2f5', minHeight: '100vh' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' },
    logoutBtn: {
        padding: '0.5rem 1rem', backgroundColor: '#ff4d4f',
        color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer',
    },
    cards: { display: 'flex', gap: '1rem' },
    card: {
        background: 'white', padding: '1.5rem', borderRadius: '8px',
        flex: 1, cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    },
};