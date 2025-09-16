
import { createContext, useContext, useState, useEffect } from 'react';

export const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Verificar si hay un token guardado al cargar la aplicación
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (token && userData) {
      try {
        let parsedUser = JSON.parse(userData);
        // Normalizar el campo tipo_usuario si viene como tipoUsuario
        if (parsedUser.tipoUsuario && !parsedUser.tipo_usuario) {
          parsedUser.tipo_usuario = parsedUser.tipoUsuario;
        }
        setUser(parsedUser);
      } catch (error) {
        console.error('Error al parsear datos del usuario:', error);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
    setLoading(false);
  }, []);

  const login = async (username, password, tipo_usuario) => {
  try {
    const response = await fetch('http://localhost:3001/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, password, tipo_usuario }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Error en el login');
    }

    const data = await response.json();
    
    // Debug: ver qué está devolviendo el servidor
    console.log('Datos del servidor:', data);
    console.log('Usuario del servidor:', data.usuario);
    
    let usuario = data.usuario;
    
    // Asegurar que tipo_usuario esté presente
    if (!usuario.tipo_usuario) {
      // Si no viene del servidor, usar el tipo_usuario que seleccionó el usuario
      usuario.tipo_usuario = tipo_usuario;
    }
    
      // Normalizar y asegurar todos los campos relevantes del estudiante
      if (usuario.tipo_usuario === 'estudiante') {
        usuario.matricula = usuario.matricula || usuario.username;
        usuario.nombre = usuario.nombre || '';
        usuario.apellidos = usuario.apellidos || '';
        usuario.carrera = usuario.carrera || '';
        usuario.cuatrimestre = usuario.cuatrimestre || '';
        usuario.idTutor = usuario.idTutor || usuario.id_tutor || '';
        usuario.id_tutor = usuario.id_tutor || usuario.idTutor || '';
        usuario.permisosRestantes = usuario.permisosRestantes ?? usuario.permisos_restantes ?? 0;
        usuario.permisosUsados = usuario.permisosUsados ?? usuario.permisos_usados ?? 0;
        usuario.permisosTotal = usuario.permisosTotal ?? usuario.permisos_total ?? 8;
        usuario.tutor = usuario.tutor || '';
      }
    // Debug: ver el usuario final
    console.log('Usuario final:', usuario);
    
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(usuario));
    setUser(usuario);
    
    return { success: true, user: usuario };
  } catch (error) {
    console.error('Error en login:', error);
    return { success: false, error: error.message };
  }
};

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    
  };

  const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

const isAuthenticated = !!user; 


const value = {
  user,
  setUser, 
  isAuthenticated, 
  loading,
  login,
  logout,
  getAuthHeaders,
};

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

