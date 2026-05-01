import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import PieceForm from './pages/PieceForm';
import Report from './pages/Report';
import Management from './pages/Management';

function PrivateRoute({ children }) {
    const { token } = useAuth();
    return token ? children : <Navigate to="/login" />;
}

export default function App() {
    return (
        <Routes>
          <Route path="/management" element={
      <PrivateRoute><Management /></PrivateRoute>
} />
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard" element={
                <PrivateRoute><Dashboard /></PrivateRoute>
            } />
            <Route path="/form" element={
                <PrivateRoute><PieceForm /></PrivateRoute>
            } />
            <Route path="/report" element={
                <PrivateRoute><Report /></PrivateRoute>
            } />
            <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
    );
}