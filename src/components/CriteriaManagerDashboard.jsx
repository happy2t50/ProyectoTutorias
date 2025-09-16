import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Alert, AlertDescription } from './ui/alert';
import { 
  Settings, 
  Users, 
  BookOpen, 
  BarChart3, 
  LogOut,
  Plus,
  Edit,
  Trash2,
  Calendar,
  FileText,
  CheckCircle,
  AlertTriangle,
  TrendingUp,
  Activity,
  Download
} from 'lucide-react';

const CriteriaManagerDashboard = () => {
  const { user, logout } = useAuth();
  const [temasActividades, setTemasActividades] = useState([]);
  const [periodos, setPeriodos] = useState([]);
  const [estadisticas, setEstadisticas] = useState({});
  const [loading, setLoading] = useState(false);
  const [reportLoading, setReportLoading] = useState({});
  const [message, setMessage] = useState({ type: '', text: '' });
  
  // Estado para formularios
  const [temaForm, setTemaForm] = useState({
    nombreTema: '',
    nombreActividad: '',
    tipoActividad: '',
    periodoEscolar: '',
    descripcion: ''
  });
  
  const [periodoForm, setPeriodoForm] = useState({
    nombrePeriodo: '',
    fechaInicio: '',
    fechaFin: '',
    activo: false
  });

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      await Promise.all([
        cargarTemasActividades(),
        cargarPeriodos(),
        cargarEstadisticas()
      ]);
    } catch (error) {
      console.error('Error al cargar datos:', error);
    }
  };

  const cargarTemasActividades = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/temas-actividades', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (response.ok) {
        const data = await response.json();
        setTemasActividades(data);
      }
    } catch (error) {
      console.error('Error al cargar temas y actividades:', error);
    }
  };

  const cargarPeriodos = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/periodos', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (response.ok) {
        const data = await response.json();
        setPeriodos(data);
      }
    } catch (error) {
      console.error('Error al cargar periodos:', error);
    }
  };

  const cargarEstadisticas = async () => {
  try {

    const response = await fetch('http://localhost:3001/api/estadisticas/general', {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token' )}` }
    });
    if (response.ok) {
      const responseData = await response.json();

      if (responseData.success && responseData.data) {
        setEstadisticas(responseData.data);
      }
    }
  } catch (error) {
    console.error('Error al cargar estadísticas:', error);
    setEstadisticas({ totalEstudiantes: 0, totalTutores: 0, totalDocentes: 0 });
  }
};

  const descargarReporte = async (tipoReporte) => {
    setReportLoading(prev => ({ ...prev, [tipoReporte]: true }));
    setMessage({ type: '', text: '' });

    try {
      const response = await fetch(`http://localhost:3001/api/reportes/${tipoReporte}/pdf`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        // Obtener el nombre del archivo desde el header Content-Disposition
        const contentDisposition = response.headers.get('Content-Disposition');
        let filename = `reporte_${tipoReporte}_${Date.now()}.pdf`;
        
        if (contentDisposition) {
          const filenameMatch = contentDisposition.match(/filename\*?=['"]?([^'";]+)['"]?/);
          if (filenameMatch) {
            filename = decodeURIComponent(filenameMatch[1]);
          }
        }

        // Crear blob y descargar archivo
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);

        setMessage({ 
          type: 'success', 
          text: `Reporte de ${tipoReporte} descargado exitosamente` 
        });
      } else {
        const errorData = await response.json();
        setMessage({ 
          type: 'error', 
          text: errorData.message || `Error al generar reporte de ${tipoReporte}` 
        });
      }
    } catch (error) {
      console.error(`Error al descargar reporte de ${tipoReporte}:`, error);
      setMessage({ 
        type: 'error', 
        text: `Error de conexión al generar reporte de ${tipoReporte}` 
      });
    }

    setReportLoading(prev => ({ ...prev, [tipoReporte]: false }));
  };

  const crearTemaActividad = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await fetch('http://localhost:3001/api/temas-actividades', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(temaForm)
      });

      if (response.ok) {
        setMessage({ type: 'success', text: 'Tema y actividad creados exitosamente' });
        setTemaForm({
          nombreTema: '',
          nombreActividad: '',
          tipoActividad: '',
          periodoEscolar: '',
          descripcion: ''
        });
        cargarTemasActividades();
      } else {
        const errorData = await response.json();
        setMessage({ type: 'error', text: errorData.message || 'Error al crear tema y actividad' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Error de conexión' });
    }

    setLoading(false);
  };

  const crearPeriodo = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await fetch('http://localhost:3001/api/periodos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(periodoForm)
      });

      if (response.ok) {
        setMessage({ type: 'success', text: 'Periodo escolar creado exitosamente' });
        setPeriodoForm({
          nombrePeriodo: '',
          fechaInicio: '',
          fechaFin: '',
          activo: false
        });
        cargarPeriodos();
      } else {
        const errorData = await response.json();
        setMessage({ type: 'error', text: errorData.message || 'Error al crear periodo' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Error de conexión' });
    }

    setLoading(false);
  };

  const activarPeriodo = async (idPeriodo) => {
    try {
      const response = await fetch(`http://localhost:3001/api/periodos/${idPeriodo}/activar`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        setMessage({ type: 'success', text: 'Periodo activado exitosamente' });
        cargarPeriodos();
      } else {
        const errorData = await response.json();
        setMessage({ type: 'error', text: errorData.message || 'Error al activar periodo' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Error de conexión' });
    }
  };

  const eliminarTemaActividad = async (id) => {
    if (!confirm('¿Estás seguro de que deseas eliminar este tema y actividad?')) {
      return;
    }

    try {
      const response = await fetch(`http://localhost:3001/api/temas-actividades/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        setMessage({ type: 'success', text: 'Tema y actividad eliminados exitosamente' });
        cargarTemasActividades();
      } else {
        const errorData = await response.json();
        setMessage({ type: 'error', text: errorData.message || 'Error al eliminar' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Error de conexión' });
    }
  };

  const temasDisponibles = [
    'TEMA 1. Unidad de Igualdad de Género',
    'TEMA 2. Inclusión',
    'TEMA 3. Salud, Cultura y Deporte',
    'TEMA 4. Tutorías'
  ];

  return (
    <div className="container mx-auto px-4 py-6">
      {/* Header */}
      <Card className="mb-8">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="bg-gradient-to-br from-purple-500 to-pink-600 p-4 rounded-full">
                <Settings className="text-white w-8 h-8" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">Panel de Administración</h1>
                <p className="text-gray-600">
                  {user?.nombre} - Encargado de Criterio
                </p>
                <p className="text-sm text-gray-500">
                  Gestión de temas, actividades y periodos escolares
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Card className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold">{temasActividades.length}</div>
                  <div className="text-sm opacity-90">Temas configurados</div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-green-500 to-emerald-600 text-white">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold">{periodos.length}</div>
                  <div className="text-sm opacity-90">Periodos escolares</div>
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

      {/* Tabs Navigation */}
      <Tabs defaultValue="temas" className="space-y-8">
        <Card>
          <CardContent className="p-0">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="temas" className="flex items-center gap-2">
                <BookOpen className="w-4 h-4" />
                Temas y Actividades
              </TabsTrigger>
              <TabsTrigger value="periodos" className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Periodos Escolares
              </TabsTrigger>
              <TabsTrigger value="usuarios" className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                Gestión de Usuarios
              </TabsTrigger>
              <TabsTrigger value="reportes" className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4" />
                Reportes Generales
              </TabsTrigger>
            </TabsList>
          </CardContent>
        </Card>

        {/* Temas y Actividades Tab */}
        <TabsContent value="temas">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Formulario para Crear Tema/Actividad */}
            <Card>
              <CardHeader>
                <div className="flex items-center space-x-4">
                  <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-3 rounded-full">
                    <Plus className="text-white w-5 h-5" />
                  </div>
                  <CardTitle>Nuevo Tema y Actividad</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <form onSubmit={crearTemaActividad} className="space-y-4">
                  {message.text && (
                    <Alert variant={message.type === 'error' ? 'destructive' : 'default'}>
                      <AlertDescription>{message.text}</AlertDescription>
                    </Alert>
                  )}
                  
                  <div className="space-y-2">
                    <Label htmlFor="nombreTema">Tema</Label>
                    <Select onValueChange={(value) => setTemaForm(prev => ({ ...prev, nombreTema: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccionar tema" />
                      </SelectTrigger>
                      <SelectContent>
                        {temasDisponibles.map((tema) => (
                          <SelectItem key={tema} value={tema}>{tema}</SelectItem>
                        ))}
                        <SelectItem value="otro">Otro (personalizado)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {temaForm.nombreTema === 'otro' && (
                    <div className="space-y-2">
                      <Label htmlFor="temaPersonalizado">Tema personalizado</Label>
                      <Input
                        id="temaPersonalizado"
                        placeholder="Ingresa el nombre del tema"
                        value={temaForm.temaPersonalizado || ''}
                        onChange={(e) => setTemaForm(prev => ({ ...prev, temaPersonalizado: e.target.value }))}
                      />
                    </div>
                  )}
                  
                  <div className="space-y-2">
                    <Label htmlFor="nombreActividad">Nombre de la actividad</Label>
                    <Input
                      id="nombreActividad"
                      placeholder="Ej: 1.1 Derechos y obligaciones"
                      value={temaForm.nombreActividad}
                      onChange={(e) => setTemaForm(prev => ({ ...prev, nombreActividad: e.target.value }))}
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="tipoActividad">Tipo de actividad</Label>
                    <Select onValueChange={(value) => setTemaForm(prev => ({ ...prev, tipoActividad: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccionar tipo" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="individual">Individual</SelectItem>
                        <SelectItem value="grupal">Grupal</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="periodoEscolar">Periodo escolar</Label>
                    <Select onValueChange={(value) => setTemaForm(prev => ({ ...prev, periodoEscolar: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccionar periodo" />
                      </SelectTrigger>
                      <SelectContent>
                        {periodos.map((periodo) => (
                          <SelectItem key={periodo.id} value={periodo.nombrePeriodo}>
                            {periodo.nombrePeriodo}
                            {periodo.activo && <Badge className="ml-2">Activo</Badge>}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="descripcion">Descripción</Label>
                    <Textarea
                      id="descripcion"
                      rows={3}
                      placeholder="Descripción de la actividad"
                      value={temaForm.descripcion}
                      onChange={(e) => setTemaForm(prev => ({ ...prev, descripcion: e.target.value }))}
                    />
                  </div>
                  
                  <Button 
                    type="submit" 
                    className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                    disabled={loading}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    {loading ? 'Creando...' : 'Crear Tema y Actividad'}
                  </Button>
                </form>
              </CardContent>
            </Card>
            
            {/* Lista de Temas y Actividades */}
            <Card>
              <CardHeader>
                <div className="flex items-center space-x-4">
                  <div className="bg-gradient-to-br from-green-500 to-emerald-600 p-3 rounded-full">
                    <BookOpen className="text-white w-5 h-5" />
                  </div>
                  <CardTitle>Temas y Actividades Configurados</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {temasActividades.length === 0 ? (
                    <div className="text-center py-8">
                      <BookOpen className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                      <h3 className="text-lg font-semibold text-gray-500 mb-2">No hay temas configurados</h3>
                      <p className="text-gray-400">Crea el primer tema y actividad</p>
                    </div>
                  ) : (
                    temasActividades.map((item) => (
                      <Card key={item.id} className="border-l-4 border-l-blue-500">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h4 className="font-semibold text-gray-800">{item.nombreTema}</h4>
                              <p className="text-sm text-gray-600">{item.nombreActividad}</p>
                              <div className="flex items-center gap-2 mt-2">
                                <Badge variant={item.tipoActividad === 'individual' ? 'outline' : 'default'}>
                                  {item.tipoActividad}
                                </Badge>
                                <Badge variant="secondary">{item.periodoEscolar}</Badge>
                              </div>
                              {item.descripcion && (
                                <p className="text-xs text-gray-500 mt-2">{item.descripcion}</p>
                              )}
                            </div>
                            <div className="flex gap-2">
                              <Button size="sm" variant="outline">
                                <Edit className="w-3 h-3" />
                              </Button>
                              <Button 
                                size="sm" 
                                variant="destructive"
                                onClick={() => eliminarTemaActividad(item.id)}
                              >
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Periodos Escolares Tab */}
        <TabsContent value="periodos">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Formulario para Crear Periodo */}
            <Card>
              <CardHeader>
                <div className="flex items-center space-x-4">
                  <div className="bg-gradient-to-br from-purple-500 to-pink-600 p-3 rounded-full">
                    <Calendar className="text-white w-5 h-5" />
                  </div>
                  <CardTitle>Nuevo Periodo Escolar</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <form onSubmit={crearPeriodo} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="nombrePeriodo">Nombre del periodo</Label>
                    <Input
                      id="nombrePeriodo"
                      placeholder="Ej: Cuatrimestre Enero-Abril 2025"
                      value={periodoForm.nombrePeriodo}
                      onChange={(e) => setPeriodoForm(prev => ({ ...prev, nombrePeriodo: e.target.value }))}
                      required
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="fechaInicio">Fecha de inicio</Label>
                      <Input
                        id="fechaInicio"
                        type="date"
                        value={periodoForm.fechaInicio}
                        onChange={(e) => setPeriodoForm(prev => ({ ...prev, fechaInicio: e.target.value }))}
                        required
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="fechaFin">Fecha de fin</Label>
                      <Input
                        id="fechaFin"
                        type="date"
                        value={periodoForm.fechaFin}
                        onChange={(e) => setPeriodoForm(prev => ({ ...prev, fechaFin: e.target.value }))}
                        required
                      />
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="activo"
                      checked={periodoForm.activo}
                      onChange={(e) => setPeriodoForm(prev => ({ ...prev, activo: e.target.checked }))}
                      className="rounded border-gray-300"
                    />
                    <Label htmlFor="activo">Activar inmediatamente</Label>
                  </div>
                  
                  <Button 
                    type="submit" 
                    className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                    disabled={loading}
                  >
                    <Calendar className="w-4 h-4 mr-2" />
                    {loading ? 'Creando...' : 'Crear Periodo'}
                  </Button>
                </form>
              </CardContent>
            </Card>
            
            {/* Lista de Periodos */}
            <Card>
              <CardHeader>
                <div className="flex items-center space-x-4">
                  <div className="bg-gradient-to-br from-orange-500 to-red-600 p-3 rounded-full">
                    <Calendar className="text-white w-5 h-5" />
                  </div>
                  <CardTitle>Periodos Escolares</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {periodos.length === 0 ? (
                    <div className="text-center py-8">
                      <Calendar className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                      <h3 className="text-lg font-semibold text-gray-500 mb-2">No hay periodos configurados</h3>
                      <p className="text-gray-400">Crea el primer periodo escolar</p>
                    </div>
                  ) : (
                    periodos.map((periodo) => (
                      <Card key={periodo.id} className={`border-l-4 ${periodo.activo ? 'border-l-green-500' : 'border-l-gray-300'}`}>
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <h4 className="font-semibold text-gray-800">{periodo.nombrePeriodo}</h4>
                                {periodo.activo && (
                                  <Badge className="bg-green-600">
                                    <CheckCircle className="w-3 h-3 mr-1" />
                                    Activo
                                  </Badge>
                                )}
                              </div>
                              <p className="text-sm text-gray-600">
                                {new Date(periodo.fechaInicio).toLocaleDateString()} - {new Date(periodo.fechaFin).toLocaleDateString()}
                              </p>
                            </div>
                            <div className="flex gap-2">
                              {!periodo.activo && (
                                <Button 
                                  size="sm" 
                                  onClick={() => activarPeriodo(periodo.id)}
                                  className="bg-green-600 hover:bg-green-700"
                                >
                                  <CheckCircle className="w-3 h-3 mr-1" />
                                  Activar
                                </Button>
                              )}
                              <Button size="sm" variant="outline">
                                <Edit className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Gestión de Usuarios Tab */}
        <TabsContent value="usuarios">
          <Card>
            <CardHeader>
              <CardTitle>Gestión de Usuarios</CardTitle>
              <CardDescription>Administración de estudiantes, tutores y docentes totales</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="bg-blue-50 border-blue-200">
                  <CardContent className="p-6 text-center">
                    <Users className="mx-auto h-12 w-12 text-blue-600 mb-4" />
                    <h3 className="text-lg font-semibold text-blue-800 mb-2">Estudiantes</h3>
                    <p className="text-2xl font-bold text-blue-700">{estadisticas.totalEstudiantes || 0}</p>
                 
                  </CardContent>
                </Card>
                
                <Card className="bg-green-50 border-green-200">
                  <CardContent className="p-6 text-center">
                    <Users className="mx-auto h-12 w-12 text-green-600 mb-4" />
                    <h3 className="text-lg font-semibold text-green-800 mb-2">Tutores</h3>
                    <p className="text-2xl font-bold text-green-700">{estadisticas.totalTutores || 0}</p>
                    
                  </CardContent>
                </Card>
                
                <Card className="bg-purple-50 border-purple-200">
                  <CardContent className="p-6 text-center">
                    <Users className="mx-auto h-12 w-12 text-purple-600 mb-4" />
                    <h3 className="text-lg font-semibold text-purple-800 mb-2">Docentes</h3>
                    <p className="text-2xl font-bold text-purple-700">{estadisticas.totalDocentes || 0}</p>
                   
                  </CardContent>
                </Card>
              </div>
              
          
            </CardContent>
          </Card>
        </TabsContent>

        {/* Reportes Generales Tab */}
        <TabsContent value="reportes">
          <div className="space-y-8">
            {/* Estadísticas Generales */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card className="bg-blue-50 border-blue-200">
                <CardContent className="p-4 text-center">
                  <TrendingUp className="mx-auto h-8 w-8 text-blue-600 mb-2" />
                  <div className="text-2xl font-bold text-blue-700">{estadisticas.totalPermisos || 0}</div>
                  <div className="text-sm text-blue-600">Permisos Totales</div>
                </CardContent>
              </Card>
              
              <Card className="bg-green-50 border-green-200">
                <CardContent className="p-4 text-center">
                  <CheckCircle className="mx-auto h-8 w-8 text-green-600 mb-2" />
                  <div className="text-2xl font-bold text-green-700">{estadisticas.permisosAprobados || 0}</div>
                  <div className="text-sm text-green-600">Permisos Aprobados</div>
                </CardContent>
              </Card>
              
              <Card className="bg-orange-50 border-orange-200">
                <CardContent className="p-4 text-center">
                  <Activity className="mx-auto h-8 w-8 text-orange-600 mb-2" />
                  <div className="text-2xl font-bold text-orange-700">{estadisticas.totalActividades || 0}</div>
                  <div className="text-sm text-orange-600">Actividades Registradas</div>
                </CardContent>
              </Card>
              
              <Card className="bg-purple-50 border-purple-200">
                <CardContent className="p-4 text-center">
                  <Users className="mx-auto h-8 w-8 text-purple-600 mb-2" />
                  <div className="text-2xl font-bold text-purple-700">{estadisticas.usuariosActivos || 0}</div>
                  <div className="text-sm text-purple-600">Usuarios Activos</div>
                </CardContent>
              </Card>
            </div>
            
            {/* Mensajes de estado para reportes */}
            {message.text && (
              <Alert variant={message.type === 'error' ? 'destructive' : 'default'}>
                <AlertDescription>{message.text}</AlertDescription>
              </Alert>
            )}
            
            {/* Acciones de Reportes */}
            <Card>
              <CardHeader>
                <CardTitle>Generar Reportes</CardTitle>
                <CardDescription>Exportar datos y estadísticas del sistema</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Button 
                    variant="outline" 
                    className="h-auto p-4 flex flex-col items-center space-y-2"
                    onClick={() => descargarReporte('permisos')}
                    disabled={reportLoading.permisos}
                  >
                    {reportLoading.permisos ? (
                      <Download className="w-6 h-6 animate-spin" />
                    ) : (
                      <FileText className="w-6 h-6" />
                    )}
                    <span>Reporte de Permisos</span>
                    <span className="text-xs text-gray-500">Exportar todos los permisos del periodo actual</span>
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    className="h-auto p-4 flex flex-col items-center space-y-2"
                    onClick={() => descargarReporte('actividades')}
                    disabled={reportLoading.actividades}
                  >
                    {reportLoading.actividades ? (
                      <Download className="w-6 h-6 animate-spin" />
                    ) : (
                      <BookOpen className="w-6 h-6" />
                    )}
                    <span>Reporte de Actividades</span>
                    <span className="text-xs text-gray-500">Exportar actividades tutoriales registradas</span>
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    className="h-auto p-4 flex flex-col items-center space-y-2"
                    onClick={() => descargarReporte('usuarios')}
                    disabled={reportLoading.usuarios}
                  >
                    {reportLoading.usuarios ? (
                      <Download className="w-6 h-6 animate-spin" />
                    ) : (
                      <Users className="w-6 h-6" />
                    )}
                    <span>Reporte de Usuarios</span>
                    <span className="text-xs text-gray-500">Exportar lista de usuarios del sistema</span>
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    className="h-auto p-4 flex flex-col items-center space-y-2"
                    onClick={() => descargarReporte('estadisticas')}
                    disabled={reportLoading.estadisticas}
                  >
                    {reportLoading.estadisticas ? (
                      <Download className="w-6 h-6 animate-spin" />
                    ) : (
                      <BarChart3 className="w-6 h-6" />
                    )}
                    <span>Estadísticas Generales</span>
                    <span className="text-xs text-gray-500">Exportar resumen estadístico completo</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default CriteriaManagerDashboard;

