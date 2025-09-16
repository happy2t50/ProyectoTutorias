import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { 
  BookOpen, 
  LogOut,
  Search,
  Filter,
  Calendar,
  User,
  GraduationCap,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle
} from 'lucide-react';

const TeacherDashboard = () => {
  const { user, logout } = useAuth();
  const [permisos, setPermisos] = useState([]);
  const [filteredPermisos, setFilteredPermisos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    busqueda: '',
    estado: ''
  });

  // Normalización de texto
  const normalizarTexto = (texto) => {
    if (!texto) return '';
    return texto
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, ' ')
      .trim();
  };

  useEffect(() => {
    cargarPermisos();
  }, []);

  useEffect(() => {
    aplicarFiltros();
  }, [permisos, filters]);

  const cargarPermisos = async () => {
    setLoading(true);
    try {
      const response = await fetch(`http://localhost:3001/api/permisos/docente/${user.id}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setPermisos(data);
      } else {
        console.error("Error en la respuesta:", response.status);
      }
    } catch (error) {
      console.error('Error al cargar permisos:', error);
    }
    setLoading(false);
  };

  const aplicarFiltros = () => {
    let permisosFiltered = [...permisos];

    // Filtro por búsqueda
    if (filters.busqueda) {
      const busquedaNormalizada = normalizarTexto(filters.busqueda);
      permisosFiltered = permisosFiltered.filter(permiso =>
        normalizarTexto(permiso.nombreEstudiante).includes(busquedaNormalizada) ||
        normalizarTexto(permiso.matriculaEstudiante).includes(busquedaNormalizada)
      );
    }

    // Filtro por estado
    if (filters.estado && filters.estado !== 'todos_estados') {
      permisosFiltered = permisosFiltered.filter(permiso => permiso.estado === filters.estado);
    }

    setFilteredPermisos(permisosFiltered);
  };

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const getStatusBadge = (estado) => {
    const variants = {
      pendiente: { variant: 'secondary', icon: Clock, text: 'Pendiente' },
      aprobado: { variant: 'default', icon: CheckCircle, text: 'Aprobado' },
      rechazado: { variant: 'destructive', icon: XCircle, text: 'Rechazado' },
      modificar: { variant: 'outline', icon: AlertTriangle, text: 'Requiere Modificación' }
    };
    
    const config = variants[estado] || variants.pendiente;
    const Icon = config.icon;
    
    return (
      <Badge variant={config.variant} className="flex items-center gap-1">
        <Icon className="w-3 h-3" />
        {config.text}
      </Badge>
    );
  };

  const getMotivoText = (motivo) => {
    const motivos = {
      cita_medica: 'Cita médica',
      tramite_personal: 'Trámite personal',
      emergencia_familiar: 'Emergencia familiar',
      evento_academico: 'Evento académico',
      otro: 'Otro'
    };
    return motivos[motivo] || motivo;
  };

  const getEstadisticas = () => {
    const total = permisos.length;
    const pendientes = permisos.filter(p => p.estado === 'pendiente').length;
    const aprobados = permisos.filter(p => p.estado === 'aprobado').length;
    const rechazados = permisos.filter(p => p.estado === 'rechazado').length;
    const modificar = permisos.filter(p => p.estado === 'modificar').length;

    return { total, pendientes, aprobados, rechazados, modificar };
  };

  const estadisticas = getEstadisticas();

  return (
    <div className="container mx-auto px-4 py-6">
      {/* Header */}
      <Card className="mb-8">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="bg-gradient-to-br from-green-500 to-emerald-600 p-4 rounded-full">
                <BookOpen className="text-white w-8 h-8" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">Panel del Docente</h1>
                <p className="text-gray-600">
                  Prof. {user?.nombre}
                </p>
                <p className="text-sm text-gray-500">
                  Materia: {user?.materia}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Card className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold">{estadisticas.total}</div>
                  <div className="text-sm opacity-90">Permisos totales</div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-orange-500 to-red-600 text-white">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold">{estadisticas.pendientes}</div>
                  <div className="text-sm opacity-90">Pendientes</div>
                </CardContent>
              </Card>
              <Button onClick={logout} variant="outline" size="sm">
                <LogOut className="w-4 h-4 mr-2" />
                Cerrar Sesión
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card className="bg-yellow-50 border-yellow-200">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-yellow-700">{estadisticas.pendientes}</div>
            <div className="text-sm text-yellow-600">Pendientes</div>
          </CardContent>
        </Card>
        <Card className="bg-green-50 border-green-200">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-green-700">{estadisticas.aprobados}</div>
            <div className="text-sm text-green-600">Aprobados</div>
          </CardContent>
        </Card>
        <Card className="bg-red-50 border-red-200">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-red-700">{estadisticas.rechazados}</div>
            <div className="text-sm text-red-600">Rechazados</div>
          </CardContent>
        </Card>
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-blue-700">{estadisticas.modificar}</div>
            <div className="text-sm text-blue-600">Requieren Modificación</div>
          </CardContent>
        </Card>
      </div>

      {/* Filtros (sin materia ni grupo) */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5" />
            Filtros de Búsqueda
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="busqueda">Buscar estudiante</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  id="busqueda"
                  placeholder="Nombre o matrícula..."
                  value={filters.busqueda}
                  onChange={(e) => handleFilterChange('busqueda', e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="estado">Estado del permiso</Label>
              <Select value={filters.estado} onValueChange={(value) => handleFilterChange('estado', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Todos los estados" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos_estados">Todos los estados</SelectItem>
                  <SelectItem value="pendiente">Pendientes</SelectItem>
                  <SelectItem value="aprobado">Aprobados</SelectItem>
                  <SelectItem value="rechazado">Rechazados</SelectItem>
                  <SelectItem value="modificar">Requieren Modificación</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Lista de Permisos */}
      <Card>
        <CardHeader>
          <CardTitle>Permisos de Estudiantes</CardTitle>
          <CardDescription>
            Visualización de permisos solicitados por los estudiantes
            {filteredPermisos.length > 0 && ` - Mostrando ${filteredPermisos.length} de ${permisos.length} permisos`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-2 text-gray-500">Cargando permisos...</p>
            </div>
          ) : filteredPermisos.length === 0 ? (
            <div className="text-center py-8">
              <GraduationCap className="mx-auto h-12 w-12 text-gray-300 mb-4" />
              <h3 className="text-lg font-semibold text-gray-500 mb-2">
                {permisos.length === 0 ? 'No hay permisos registrados' : 'No se encontraron permisos'}
              </h3>
              <p className="text-gray-400">
                {permisos.length === 0 
                  ? 'Aún no hay permisos solicitados por estudiantes' 
                  : 'Intenta ajustar los filtros de búsqueda'
                }
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredPermisos.map((permiso) => (
                <Card key={permiso.id} className="border-l-4 border-l-green-500 hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      {/* Información del Estudiante */}
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-gray-500" />
                          <h4 className="font-semibold text-gray-800">{permiso.nombreEstudiante}</h4>
                        </div>
                        <p className="text-sm text-gray-600">Matrícula: {permiso.matriculaEstudiante}</p>
                        <p className="text-sm text-gray-600">Grupo: {permiso.grupo || '5to A'}</p>
                        <p className="text-sm text-gray-600">Materia: {permiso.materia || user?.materia}</p>
                      </div>
                      
                      {/* Información del Permiso */}
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-gray-500" />
                          <span className="font-medium text-gray-700">Tipo de Permiso</span>
                        </div>
                        <p className="text-sm text-gray-800 font-medium">{getMotivoText(permiso.motivo)}</p>
                        <p className="text-sm text-gray-600">{permiso.descripcion}</p>
                      </div>
                      
                      {/* Fechas */}
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-gray-500" />
                          <span className="font-medium text-gray-700">Fechas</span>
                        </div>
                        <p className="text-sm text-gray-600">
                          Permiso: {new Date(permiso.fechaPermiso).toLocaleDateString()}
                        </p>
                        <p className="text-sm text-gray-600">
                          Solicitado: {new Date(permiso.fechaSolicitud).toLocaleDateString()}
                        </p>
                        {permiso.fechaRespuesta && (
                          <p className="text-sm text-gray-600">
                            Respondido: {new Date(permiso.fechaRespuesta).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                      
                      {/* Estado y Comentarios */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-gray-700">Estado</span>
                          {getStatusBadge(permiso.estado)}
                        </div>
                        
                        {permiso.comentarioTutor && (
                          <div className="p-3 bg-gray-50 rounded-lg">
                            <p className="text-sm font-medium text-gray-700 mb-1">Comentario del tutor:</p>
                            <p className="text-sm text-gray-600">{permiso.comentarioTutor}</p>
                          </div>
                        )}
                        
                        {permiso.estado === 'pendiente' && (
                          <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                            <p className="text-sm text-yellow-700">
                              <AlertTriangle className="w-4 h-4 inline mr-1" />
                              Pendiente de revisión por el tutor
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default TeacherDashboard;
