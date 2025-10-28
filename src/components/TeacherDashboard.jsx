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
  const [dashboardData, setDashboardData] = useState({
    nombreDocente: user?.nombre || 'Cargando...',
    materia: 'Cargando...',
    estadisticas: {
      total: 0,
      pendientes: 0,
      aprobados: 0,
    }
  });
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
    if (user?.id) {
      cargarDatosDashboard(user.id);
      cargarPermisos(user.id);
    }
  }, [user?.id]);

  useEffect(() => {
    aplicarFiltros();
  }, [permisos, filters]);

  const cargarDatosDashboard = async (idDocente) => {
    try {
      const response = await fetch(`http://localhost:3001/api/docente/dashboard/${idDocente}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setDashboardData(data.data);
        }
      } else {
        console.error("Error al cargar datos del dashboard:", response.status);
      }
    } catch (error) {
      console.error('Error al cargar datos del dashboard:', error);
    }
  };

  const cargarPermisos = async (idDocente) => {
    setLoading(true);
    try {
      // Usamos el endpoint existente para obtener la lista detallada de permisos
      const response = await fetch(`http://localhost:3001/api/permisos/docente/${idDocente}`, {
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

  // Se eliminó la función getEstadisticas ya que los datos vienen del backend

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
                  Prof. {dashboardData.nombreDocente}
                </p>
                <p className="text-sm text-gray-500">
                  Materia: <span className="font-medium text-gray-700">{dashboardData.materia}</span>
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Card className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold">{dashboardData.estadisticas.total}</div>
                  <div className="text-sm opacity-90">Permisos totales</div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-orange-500 to-red-600 text-white">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold">{dashboardData.estadisticas.pendientes}</div>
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

      {/* Estadísticas (Cards más pequeñas) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        {/* Se movió la card de Pendientes al Header para coincidir con la imagen */}
        <Card className="bg-yellow-50 border-yellow-200">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-yellow-700">{dashboardData.estadisticas.pendientes}</div>
            <div className="text-sm text-yellow-600">Pendientes</div>
          </CardContent>
        </Card>
        <Card className="bg-green-50 border-green-200">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-green-700">{dashboardData.estadisticas.aprobados}</div>
            <div className="text-sm text-green-600">Aprobados</div>
          </CardContent>
        </Card>
        {/* Se eliminaron las cards duplicadas o innecesarias para coincidir con la imagen */}
      </div>

      {/* Filtros */}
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
                        {/* Se muestra la materia(s) específica(s) del permiso. 
                            Si el permiso tiene múltiples materias, se mostrarán.
                            Para este ejemplo, asumimos que el backend de `obtenerPermisosPorDocente` 
                            ya está devolviendo la información de la materia de alguna manera, 
                            o se puede inferir del campo `materiasSolicitadas` (que es un JSON string).
                            Para simplificar, usaremos el campo `materia` si existe, o el de `dashboardData`.
                        */}
                        <p className="text-sm text-gray-600">Materia: {permiso.materia || dashboardData.materia}</p>
                      </div>
                      
                      {/* Información del Permiso */}
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-gray-500" />
                          <span className="font-medium text-gray-700">Tipo de Permiso</span>
                        </div>
                        <p className="text-sm text-gray-800 font-medium">{getMotivoText(permiso.motivo)}</p>
                        <p className="text-sm text-gray-600">{permiso.descripcion}</p>
                        
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-gray-500" />
                          <span className="font-medium text-gray-700">Fecha y Hora</span>
                        </div>
                        {/* Asumiendo que `permiso` tiene `fechaPermiso` como campo principal */}
                        <p className="text-sm text-gray-600">Fecha: {new Date(permiso.fechaPermiso).toLocaleDateString()}</p>
                        {/* Se eliminan horaInicio y horaFin ya que no estaban en el código original, y se simplifica la fecha */}
                      </div>

                      {/* Estado y Acciones */}
                      <div className="space-y-1 md:col-span-2 flex flex-col items-end justify-between">
                        {getStatusBadge(permiso.estado)}
                        <div className="flex gap-2 mt-2">
                          {permiso.estado === 'pendiente' && (
                            <>
                              <Button variant="outline" size="sm">Aprobar</Button>
                              <Button variant="destructive" size="sm">Rechazar</Button>
                            </>
                          )}
                          {permiso.estado === 'aprobado' && (
                            <Button variant="secondary" size="sm">Ver Detalles</Button>
                          )}
                        </div>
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
