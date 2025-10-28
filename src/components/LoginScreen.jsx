import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Alert, AlertDescription } from './ui/alert';
import { GraduationCap, Loader2 } from 'lucide-react';

const LoginScreen = () => {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    tipo_usuario: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!formData.username || !formData.password || !formData.tipo_usuario) {
      setError('Todos los campos son requeridos');
      setLoading(false);
      return;
    }

    const result = await login(formData.username, formData.password, formData.tipo_usuario);
    console.log('Resultado del login:', result);
    setLoading(false);
    if (!result.success) {
      setError(result.error);
    }
  };

  // Redirigir automáticamente cuando el usuario esté autenticado y el contexto tenga el tipo de usuario
  useEffect(() => {
    console.log('useEffect ejecutado:', { isAuthenticated, user });
    if (isAuthenticated && user?.tipo_usuario) {
      console.log('Redirigiendo a:', user.tipo_usuario);
      switch (user.tipo_usuario) {
        case 'estudiante':
          navigate('/estudiante');
          break;
        case 'tutor':
          navigate('/tutor');
          break;
        case 'docente':
          navigate('/docente');
          break;
        case 'encargado_criterio':
          navigate('/encargado-criterio');
          break;
        default:
          navigate('/');
      }
    }
  }, [isAuthenticated, user, navigate]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-800 p-4">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
            <GraduationCap className="w-10 h-10 text-white" />
          </div>
          <div>
            <CardTitle className="text-2xl font-bold text-gray-800">
              Sistema de Gestión
            </CardTitle>
            <CardDescription className="text-gray-600">
              Permisos y Tutorías Académicas
            </CardDescription>
          </div>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            
            <div className="space-y-2">
              <Label htmlFor="tipo_usuario" className="text-sm font-semibold text-gray-700">
                Tipo de Usuario
              </Label>
              <Select onValueChange={(value) => handleInputChange('tipo_usuario', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="estudiante">Estudiante</SelectItem>
                  <SelectItem value="tutor">Tutor</SelectItem>
                  <SelectItem value="docente">Docente</SelectItem>
                  <SelectItem value="encargado_criterio">Encargado de Criterio</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="username" className="text-sm font-semibold text-gray-700">
                Usuario
              </Label>
              <Input
                id="username"
                type="text"
                placeholder="Matrícula o ID de usuario"
                value={formData.username}
                onChange={(e) => handleInputChange('username', e.target.value)}
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-semibold text-gray-700">
                Contraseña
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="Contraseña"
                value={formData.password}
                onChange={(e) => handleInputChange('password', e.target.value)}
                required
              />
            </div>
            
            <Button 
              type="submit" 
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-3 text-lg"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Iniciando sesión...
                </>
              ) : (
                'Iniciar Sesión'
              )}
            </Button>
          </form>
          
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h4 className="font-semibold text-blue-800 mb-2">Usuarios de prueba:</h4>
            <div className="text-sm text-blue-700 space-y-1">
              <p><strong>Estudiante:</strong> 2023010001 / estudiante123</p>
              <p><strong>Tutor:</strong> tutor001 / tutor123</p>
              <p><strong>Docente:</strong> docente001 / docente123</p>
              <p><strong>Encargado:</strong> criterio001 / criterio123</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default LoginScreen;

