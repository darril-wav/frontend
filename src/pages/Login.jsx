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

        if (!email || !password) {
            setError('Todos los campos son obligatorios.');
            return;
        }

        setLoading(true);
        try {
            await login(email, password);
            navigate('/dashboard');
        } catch (err) {
            setError('Credenciales incorrectas. Intenta de nuevo.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <h2 style={styles.title}>Iniciar Sesión</h2>

                {error && <p style={styles.error}>{error}</p>}

                <form onSubmit={handleSubmit}>
                    <div style={styles.field}>
                        <label>Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            style={styles.input}
                            placeholder="admin@test.com"
                        />
                    </div>

                    <div style={styles.field}>
                        <label>Contraseña</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            style={styles.input}
                            placeholder="password123"
                        />
                    </div>

                    <button type="submit" style={styles.button} disabled={loading}>
                        {loading ? 'Ingresando...' : 'Ingresar'}
                    </button>
                </form>
            </div>
        </div>
    );
}

const styles = {
    container: {
        display: 'flex', justifyContent: 'center',
        alignItems: 'center', height: '100vh',
        backgroundColor: '#f0f2f5',
    },
    card: {
        background: 'white', padding: '2rem',
        borderRadius: '8px', width: '100%',
        maxWidth: '400px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    },
    title: { textAlign: 'center', marginBottom: '1.5rem' },
    field: { marginBottom: '1rem', display: 'flex', flexDirection: 'column', gap: '4px' },
    input: {
        padding: '0.5rem', borderRadius: '4px',
        border: '1px solid #ccc', fontSize: '1rem',
    },
    button: {
        width: '100%', padding: '0.75rem',
        backgroundColor: '#1890ff', color: 'white',
        border: 'none', borderRadius: '4px',
        fontSize: '1rem', cursor: 'pointer', marginTop: '1rem',
    },
    error: { color: 'red', marginBottom: '1rem', textAlign: 'center' },
};