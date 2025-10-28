import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import './App.css';

// Importar componentes
import LoginScreen from './components/LoginScreen';
import StudentDashboard from './components/StudentDashboard';
import TutorDashboard from './components/TutorDashboard';
import TeacherDashboard from './components/TeacherDashboard';
import CriteriaManagerDashboard from './components/CriteriaManagerDashboard';

// Context para el estado global
import { AuthProvider, useAuth } from './context/AuthContext';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
          <Routes>
            <Route path="/login" element={<LoginScreen />} />
            <Route path="/estudiante" element={
              <ProtectedRoute allowedRoles={['estudiante']}>
                <StudentDashboard />
              </ProtectedRoute>
            } />
            <Route path="/tutor" element={
              <ProtectedRoute allowedRoles={['tutor']}>
                <TutorDashboard />
              </ProtectedRoute>
            } />
            <Route path="/docente" element={
              <ProtectedRoute allowedRoles={['docente']}>
                <TeacherDashboard />
              </ProtectedRoute>
            } />
            <Route path="/encargado-criterio" element={
              <ProtectedRoute allowedRoles={['encargado_criterio']}>
                <CriteriaManagerDashboard />
              </ProtectedRoute>
            } />
            <Route path="/" element={<Navigate to="/login" replace />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

// Componente para proteger rutas
function ProtectedRoute({ children, allowedRoles }) {
  const { user, isAuthenticated, loading } = useAuth();
  // Log de depuración para ver el estado del contexto
  console.log('ProtectedRoute:', { isAuthenticated, user, loading, allowedRoles });

  if (loading) {
    // Puedes mostrar un spinner o pantalla de carga si lo prefieres
    return <div className="flex items-center justify-center h-screen text-xl">Cargando...</div>;
  }

  if (!isAuthenticated) {
    console.log('No autenticado, redirigiendo a login');
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.tipo_usuario)) {
    console.log('Rol no permitido:', user?.tipo_usuario, 'Permitidos:', allowedRoles);
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default App;

