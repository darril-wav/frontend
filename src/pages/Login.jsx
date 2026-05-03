import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (!email || !password) { setError('Todos los campos son obligatorios.'); return; }
        setLoading(true);
        try {
            await login(email, password);
            navigate('/dashboard');
        } catch {
            setError('Credenciales incorrectas. Intenta de nuevo.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <div style={styles.logoArea}>
                    <img src="/cotecmar.png" alt="Cotecmar" style={styles.logo} />
                    <h1 style={styles.brand}>COTECMAR</h1>
                    <p style={styles.subtitle}>Sistema de Gestión de Piezas</p>
                </div>

                <div style={styles.divider} />

                {error && <div style={styles.alertError}>⚠ {error}</div>}

                <form onSubmit={handleSubmit}>
                    <div style={styles.field}>
                        <label style={styles.label}>Correo electrónico</label>
                        <input
                            type="email"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            style={styles.input}
                            placeholder="correo@cotecmar.com"
                        />
                    </div>
                    <div style={styles.field}>
                        <label style={styles.label}>Contraseña</label>
                        <input
                            type="password"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            style={styles.input}
                            placeholder="••••••••"
                        />
                    </div>
                    <button type="submit" style={{
                        ...styles.button,
                        opacity: loading ? 0.7 : 1,
                        cursor: loading ? 'not-allowed' : 'pointer',
                    }} disabled={loading}>
                        {loading ? 'Ingresando...' : 'Iniciar Sesión'}
                    </button>
                </form>

                <p style={styles.footer}>© 2024 Cotecmar — Todos los derechos reservados</p>
            </div>
        </div>
    );
}

const styles = {
    container: {
        display: 'flex', justifyContent: 'center', alignItems: 'center',
        minHeight: '100vh', backgroundColor: '#001f5b',
        backgroundImage: 'linear-gradient(135deg, #001f5b 0%, #003087 100%)',
    },
    card: {
        background: 'white', padding: '2.5rem', borderRadius: '12px',
        width: '100%', maxWidth: '420px',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
    },
    logoArea: { textAlign: 'center', marginBottom: '1.5rem' },
    logo: { width: '80px', marginBottom: '0.75rem' },
    brand: { margin: 0, fontSize: '1.6rem', color: '#003087', fontWeight: '700', letterSpacing: '2px' },
    subtitle: { margin: '0.25rem 0 0', color: '#666', fontSize: '0.9rem' },
    divider: { height: '1px', backgroundColor: '#eee', margin: '1.5rem 0' },
    field: { marginBottom: '1rem', display: 'flex', flexDirection: 'column', gap: '6px' },
    label: { fontSize: '0.85rem', fontWeight: '600', color: '#444' },
    input: {
        padding: '0.75rem 1rem', borderRadius: '6px',
        border: '1.5px solid #ddd', fontSize: '0.95rem',
        outline: 'none', transition: 'border-color 0.2s',
    },
    button: {
        width: '100%', padding: '0.85rem',
        backgroundColor: '#003087', color: 'white',
        border: 'none', borderRadius: '6px',
        fontSize: '1rem', fontWeight: '600',
        marginTop: '0.5rem', letterSpacing: '0.5px',
    },
    alertError: {
        backgroundColor: '#fff2f0', border: '1px solid #ffccc7',
        color: '#cf1322', padding: '0.75rem', borderRadius: '6px',
        marginBottom: '1rem', fontSize: '0.9rem',
    },
    footer: { textAlign: 'center', color: '#aaa', fontSize: '0.75rem', marginTop: '2rem', marginBottom: 0 },
};