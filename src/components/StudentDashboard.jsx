import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { MultiSelect } from "@/components/ui/multi-select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Alert, AlertDescription } from './ui/alert';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import {
  Plus,
  History,
  User,
  HelpCircle,
  LogOut,
  Calendar,
  FileText,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  Loader2,
  Edit,
  Trash2,
  RefreshCw,
  Paperclip,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

const StudentDashboard = () => {
  const { user, logout, setUser } = useAuth();
  const [permisos, setPermisos] = useState([]);
  const [materias, setMaterias] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  // Estados para el formulario de solicitud
  const [formData, setFormData] = useState({
    fechaPermiso: '',
    motivo: '',
    tipoPermiso: '', // 'asistencia' o 'actividad'
    descripcion: '',
    materiasSolicitadas: [], // Array de IDs de materias seleccionadas
    evidencia: null
  });

  // Estado para los detalles de cada materia (docente y actividad)
  const [detallesMaterias, setDetallesMaterias] = useState({});
  const [docentesCache, setDocentesCache] = useState({});
  // Estructura: { idMateria: { docentes: [], actividades: [], idDocenteSeleccionado: '', idActividadSeleccionada: '', expanded: true } }

  // Estados para retomar permisos
  const [permisoARetomar, setPermisoARetomar] = useState(null);
  const [modoEdicion, setModoEdicion] = useState(false);

  // Estados para limpiar historial
  const [dialogLimpiarHistorial, setDialogLimpiarHistorial] = useState(false);

  const [message, setMessage] = useState({ type: '', text: '' });
  const [activeTab, setActiveTab] = useState('solicitar');

  useEffect(() => {
    if (user && user.matricula){
      cargarPermisos();
      cargarMaterias();
      // Configurar polling para actualización automática cada 15 segundos
      const interval = setInterval(() => {
        cargarPermisos(true); // true indica que es una actualización automática
        actualizarDatosUsuario();
      }, 15000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const cargarPermisos = async (esActualizacionAutomatica = false) => {
    try {
      if (!esActualizacionAutomatica) {
        setIsRefreshing(true);
      }
      const response = await fetch(`http://localhost:3001/api/permisos/estudiante/${user.matricula}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setPermisos(data);
        setLastUpdate(new Date());
      }
    } catch (error) {
      console.error('Error al cargar permisos:', error);
    } finally {
      if (!esActualizacionAutomatica) {
        setIsRefreshing(false);
      }
    }
  };

  const cargarMaterias = async () => {
    try {
        const response = await fetch('http://localhost:3001/api/materias', {
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token' )}` }
        });
        if (response.ok) {
            const data = await response.json();
            setMaterias(data);
        }
    } catch (error) {
        console.error('Error al cargar materias:', error);
    }
  };

  const cargarDocentesPorMateria = async (idMateria) => {
    try {
      // Return from cache if available
      if (docentesCache[idMateria]) {
        return docentesCache[idMateria];
      }

      // Mark loading for this materia
      setDetallesMaterias(prev => ({
        ...prev,
        [idMateria]: { ...(prev[idMateria] || {}), loadingDocentes: true }
      }));

      const response = await fetch(`http://localhost:3001/api/materias/${idMateria}/docentes`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (response.ok) {
        const data = await response.json();
        // Cache result
        setDocentesCache(prev => ({ ...prev, [idMateria]: data }));

        // Auto-select if only one docente available and no selection yet
        setDetallesMaterias(prev => {
          const existing = prev[idMateria] || {};
          const autoSelect = (data && data.length === 1 && !existing.idDocenteSeleccionado) ? String(data[0].id) : existing.idDocenteSeleccionado || '';
          return {
            ...prev,
            [idMateria]: {
              ...(existing),
              docentes: data,
              idDocenteSeleccionado: autoSelect,
              loadingDocentes: false
            }
          };
        });

        return data;
      }

      // Clear loading on failure
      setDetallesMaterias(prev => ({
        ...prev,
        [idMateria]: { ...(prev[idMateria] || {}), loadingDocentes: false }
      }));

      return [];
    } catch (error) {
      console.error('Error al cargar docentes:', error);
      setDetallesMaterias(prev => ({
        ...prev,
        [idMateria]: { ...(prev[idMateria] || {}), loadingDocentes: false }
      }));
      return [];
    }
  };

  const cargarActividadesPorMateria = async (idMateria) => {
    try {
      const response = await fetch(`http://localhost:3001/api/materias/${idMateria}/actividades`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (response.ok) {
        const data = await response.json();
        return data;
      }
      return [];
    } catch (error) {
      console.error('Error al cargar actividades:', error);
      return [];
    }
  };

  const actualizarDatosUsuario = async () => {
    try {
      const estudianteRes = await fetch(`http://localhost:3001/api/estudiantes/${user.matricula}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (estudianteRes.ok) {
        const datosNuevos = await estudianteRes.json();
        const estudianteActualizadoConRol = {
          ...datosNuevos,
          tipo_usuario: user.tipo_usuario
        };
        setUser(estudianteActualizadoConRol);
        localStorage.setItem('user', JSON.stringify(estudianteActualizadoConRol));
      }
    } catch (err) {
      console.error('No se pudo refrescar el usuario:', err);
    }
  };

  // Manejar cambio en la selección de materias (MultiSelect)
  const handleMateriasChange = async (materiasSeleccionadas) => {
    setFormData({ ...formData, materiasSolicitadas: materiasSeleccionadas });

    // Crear o actualizar detalles para cada materia seleccionada
    const nuevosDetalles = { ...detallesMaterias };

    // Agregar nuevas materias
    for (const idMateria of materiasSeleccionadas) {
      if (!nuevosDetalles[idMateria]) {
        // Cargar docentes y actividades para esta materia
        const docentes = await cargarDocentesPorMateria(idMateria);
        const actividades = formData.tipoPermiso === 'actividad' ? await cargarActividadesPorMateria(idMateria) : [];
        
        nuevosDetalles[idMateria] = {
          docentes,
          actividades,
          idDocenteSeleccionado: '',
          idActividadSeleccionada: '',
          expanded: true
        };
      }
    }

    // Eliminar materias que ya no están seleccionadas
    Object.keys(nuevosDetalles).forEach(idMateria => {
      if (!materiasSeleccionadas.includes(idMateria)) {
        delete nuevosDetalles[idMateria];
      }
    });

    setDetallesMaterias(nuevosDetalles);
  };

  // Manejar cambio en el tipo de permiso
  const handleTipoPermisoChange = async (tipoPermiso) => {
    setFormData({ ...formData, tipoPermiso });

    // Si cambia a 'actividad', cargar actividades para las materias ya seleccionadas
    if (tipoPermiso === 'actividad') {
      const nuevosDetalles = { ...detallesMaterias };
      for (const idMateria of formData.materiasSolicitadas) {
        if (nuevosDetalles[idMateria] && nuevosDetalles[idMateria].actividades.length === 0) {
          const actividades = await cargarActividadesPorMateria(idMateria);
          nuevosDetalles[idMateria].actividades = actividades;
        }
      }
      setDetallesMaterias(nuevosDetalles);
    }
  };

  // Manejar selección de docente para una materia específica
  const handleDocenteChange = (idMateria, idDocente) => {
    setDetallesMaterias({
      ...detallesMaterias,
      [idMateria]: {
        ...detallesMaterias[idMateria],
        idDocenteSeleccionado: idDocente
      }
    });
  };

  // Manejar selección de actividad para una materia específica
  const handleActividadChange = (idMateria, idActividad) => {
    setDetallesMaterias({
      ...detallesMaterias,
      [idMateria]: {
        ...detallesMaterias[idMateria],
        idActividadSeleccionada: idActividad
      }
    });
  };

  // Toggle expand/collapse de una materia
  const toggleMateriaExpanded = (idMateria) => {
    setDetallesMaterias({
      ...detallesMaterias,
      [idMateria]: {
        ...detallesMaterias[idMateria],
        expanded: !detallesMaterias[idMateria].expanded
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage({ type: '', text: '' });

    // Validar que todas las materias tengan docente seleccionado
    for (const idMateria of formData.materiasSolicitadas) {
      if (!detallesMaterias[idMateria]?.idDocenteSeleccionado) {
        setMessage({ type: 'error', text: `Por favor selecciona un docente para la materia ${getNombreMateria(idMateria)}` });
        setIsSubmitting(false);
        return;
      }
      // Si es por actividad, validar que tengan actividad seleccionada
      if (formData.tipoPermiso === 'actividad' && !detallesMaterias[idMateria]?.idActividadSeleccionada) {
        setMessage({ type: 'error', text: `Por favor selecciona una actividad para la materia ${getNombreMateria(idMateria)}` });
        setIsSubmitting(false);
        return;
      }
    }

    let rutaEvidencia = null;

    if (formData.evidencia) {
      const fileFormData = new FormData();
      fileFormData.append('evidencia', formData.evidencia);
      try {
        const uploadResponse = await fetch('http://localhost:3001/api/upload/evidencia', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${localStorage.getItem('token' )}` },
          body: fileFormData,
        });
        const uploadData = await uploadResponse.json();
        if (!uploadResponse.ok) throw new Error(uploadData.message || 'Error al subir el archivo.');
        rutaEvidencia = uploadData.rutaEvidencia;
      } catch (error) {
        setMessage({ type: 'error', text: `Fallo al subir evidencia: ${error.message}` });
        setIsSubmitting(false);
        return;
      }
    }

    // Construir el array de materias con sus docentes y actividades
    const materiasSolicitadasConDetalles = formData.materiasSolicitadas.map(idMateria => ({
      idMateria: parseInt(idMateria),
      nombreMateria: getNombreMateria(idMateria),
      idDocente: detallesMaterias[idMateria].idDocenteSeleccionado,
      idActividad: formData.tipoPermiso === 'actividad' ? detallesMaterias[idMateria].idActividadSeleccionada : null
    }));

    const dataToSend = {
      fechaPermiso: formData.fechaPermiso,
      motivo: formData.motivo,
      tipoPermiso: formData.tipoPermiso,
      descripcion: formData.descripcion,
      matriculaEstudiante: user.matricula,
      nombreEstudiante: `${user.nombre} ${user.apellidos}`,
      idTutorResponsable: user.id_tutor || user.idTutor || 'tutor001',
      evidencia: rutaEvidencia,
      materiasSolicitadas: materiasSolicitadasConDetalles,
      ...(permisoARetomar && { permisoOriginalId: permisoARetomar.id })
    };

    try {
      const response = await fetch('http://localhost:3001/api/permisos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(dataToSend)
      });
      const responseData = await response.json();
      if (response.ok) {
        const mensajeExito = modoEdicion
          ? 'Permiso corregido y re-enviado exitosamente'
          : 'Permiso solicitado exitosamente';
        setMessage({ type: 'success', text: mensajeExito });
        limpiarFormulario();
        cargarPermisos();
        actualizarDatosUsuario();
      } else {
        setMessage({ type: 'error', text: responseData.message || 'Error al solicitar permiso' });
      }
    } catch (error) {
      console.error('Error de conexión:', error);
      setMessage({ type: 'error', text: 'Error de conexión' });
    }
    setIsSubmitting(false);
  };

  const limpiarFormulario = () => {
    setFormData({
      fechaPermiso: '',
      motivo: '',
      tipoPermiso: '',
      descripcion: '',
      materiasSolicitadas: [],
      evidencia: null
    });
    setDetallesMaterias({});
    const fileInput = document.getElementById('evidencia');
    if (fileInput) fileInput.value = '';
    setPermisoARetomar(null);
    setModoEdicion(false);
  };

  const retomarPermiso = (permiso) => {
    // Pre-llenar el formulario con los datos del permiso a corregir
    setFormData({
      fechaPermiso: permiso.fechaPermiso ? new Date(permiso.fechaPermiso).toISOString().split('T')[0] : '',
      motivo: permiso.motivo || '',
      tipoPermiso: permiso.tipoPermiso || '',
      descripcion: permiso.descripcion || '',
      materiasSolicitadas: Array.isArray(permiso.materiasSolicitadas) 
        ? permiso.materiasSolicitadas.map(m => String(m.idMateria || m))
        : [],
      evidencia: null,
    });

    // Reconstruir detallesMaterias si hay datos previos
    if (Array.isArray(permiso.materiasSolicitadas) && permiso.materiasSolicitadas.length > 0) {
      const detallesReconstruidos = {};
      permiso.materiasSolicitadas.forEach(materia => {
        const idMateria = String(materia.idMateria || materia);
        detallesReconstruidos[idMateria] = {
          docentes: [],
          actividades: [],
          idDocenteSeleccionado: materia.idDocente || '',
          idActividadSeleccionada: materia.idActividad || '',
          expanded: true
        };
        // Cargar docentes y actividades para cada materia
        cargarDocentesPorMateria(idMateria).then(docentes => {
          setDetallesMaterias(prev => ({
            ...prev,
            [idMateria]: { ...prev[idMateria], docentes }
          }));
        });
        if (permiso.tipoPermiso === 'actividad') {
          cargarActividadesPorMateria(idMateria).then(actividades => {
            setDetallesMaterias(prev => ({
              ...prev,
              [idMateria]: { ...prev[idMateria], actividades }
            }));
          });
        }
      });
      setDetallesMaterias(detallesReconstruidos);
    }

    setPermisoARetomar(permiso);
    setModoEdicion(true);
    setMessage({
      type: 'info',
      text: `Retomando permiso para corrección. Comentario del tutor: "${permiso.comentarioTutor}"`
    });
    // Cambiar a la pestaña de solicitar permiso
    setActiveTab('solicitar');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const limpiarHistorial = async () => {
    setIsClearing(true);
    try {
      const response = await fetch(`http://localhost:3001/api/permisos/estudiante/${user.matricula}/limpiar-historial`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (response.ok) {
        setMessage({ type: 'success', text: 'Historial de permisos limpiado exitosamente' });
        cargarPermisos();
        setDialogLimpiarHistorial(false);
      } else {
        const errorData = await response.json();
        setMessage({ type: 'error', text: errorData.message || 'Error al limpiar historial' });
      }
    } catch (error) {
      console.error('Error al limpiar historial:', error);
      setMessage({ type: 'error', text: 'Error de conexión' });
    }
    setIsClearing(false);
  };

  const getNombreMateria = (idMateria) => {
    const materia = materias.find(m => String(m.id) === String(idMateria));
    return materia ? materia.nombre : `Materia ${idMateria}`;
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

  const getTipoPermisoText = (tipoPermiso) => {
    const tipos = {
      asistencia: 'Por Asistencia (Falta)',
      actividad: 'Por Actividad (Recuperación)'
    };
    return tipos[tipoPermiso] || tipoPermiso;
  };

  const progressPercentage = user ? (user.permisosUsados / user.permisosTotal) * 100 : 0;
  const permisosParaModificar = permisos.filter(p => p.estado === 'modificar').length;

  return (
    <div className="container mx-auto px-4 py-6">
      {/* Header */}
      <Card className="mb-8">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-4 rounded-full">
                <User className="text-white w-8 h-8" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">
                  {user?.nombre} {user?.apellidos}
                </h1>
                <p className="text-gray-600">
                  Matrícula: {user?.matricula} | {user?.carrera}
                </p>
                <p className="text-sm text-gray-500">
                  Tutor: {user?.tutor || 'Prof. María González'}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Card className="bg-gradient-to-br from-green-500 to-emerald-600 text-white">
                <CardContent className="p-4 text-center min-w-[120px]">
                  {isRefreshing ? (
                    <div className="flex justify-center items-center h-full">
                      <Loader2 className="w-6 h-6 animate-spin" />
                    </div>
                  ) : (
                    <>
                      <div className="text-2xl font-bold">{typeof user?.permisosRestantes === 'number' ? user.permisosRestantes : 0}</div>
                      <div className="text-sm opacity-90">Permisos restantes</div>
                    </>
                  )}
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-orange-500 to-red-600 text-white">
                <CardContent className="p-4 text-center min-w-[120px]">
                  {isRefreshing ? (
                    <div className="flex justify-center items-center h-full">
                      <Loader2 className="w-6 h-6 animate-spin" />
                    </div>
                  ) : (
                    <>
                      <div className="text-2xl font-bold">{typeof user?.permisosUsados === 'number' ? user.permisosUsados : 0}</div>
                      <div className="text-sm opacity-90">Permisos usados</div>
                    </>
                  )}
                </CardContent>
              </Card>
              <Button onClick={logout} variant="outline" size="sm">
                <LogOut className="w-4 h-4 mr-2" />
                Cerrar Sesión
              </Button>
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="mt-6">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>Progreso del cuatrimestre</span>
              <span>{user?.permisosUsados || 0} de {user?.permisosTotal || 8} permisos utilizados</span>
            </div>
            <Progress value={progressPercentage} className="h-2" />
          </div>

          {/* Notificación de permisos para modificar */}
          {permisosParaModificar > 0 && (
            <Alert className="mt-4 border-orange-200 bg-orange-50">
              <AlertTriangle className="h-4 w-4 text-orange-600" />
              <AlertDescription className="text-orange-800">
                <strong>Tienes {permisosParaModificar} permiso(s) que requieren modificación.</strong>
                Revisa tu historial y haz clic en "Retomar" para corregirlos.
              </AlertDescription>
            </Alert>
          )}

          {/* Información de última actualización */}
          <div className="mt-4 flex items-center justify-between text-xs text-gray-500">
            <span>Última actualización: {lastUpdate.toLocaleTimeString()}</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => cargarPermisos()}
              disabled={isRefreshing}
              className="h-6 px-2"
            >
              <RefreshCw className={`w-3 h-3 mr-1 ${isRefreshing ? 'animate-spin' : ''}`} />
              Actualizar
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Tabs Navigation */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
        <Card>
          <CardContent className="p-0">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="solicitar" className="flex items-center gap-2">
                <Plus className="w-4 h-4" />
                {modoEdicion ? 'Corregir Permiso' : 'Solicitar Permiso'}
              </TabsTrigger>
              <TabsTrigger value="historial" className="flex items-center gap-2">
                <History className="w-4 h-4" />
                Mi Historial
                {permisosParaModificar > 0 && (
                  <Badge variant="destructive" className="ml-1">
                    {permisosParaModificar}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="perfil" className="flex items-center gap-2">
                <User className="w-4 h-4" />
                Mi Perfil
              </TabsTrigger>
              <TabsTrigger value="ayuda" className="flex items-center gap-2">
                <HelpCircle className="w-4 h-4" />
                Ayuda
              </TabsTrigger>
            </TabsList>
          </CardContent>
        </Card>

        {/* Solicitar Permiso Tab */}
        <TabsContent value="solicitar">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Formulario de Solicitud */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-3 rounded-full">
                      <Calendar className="text-white w-5 h-5" />
                    </div>
                    <CardTitle>
                      {modoEdicion ? 'Corregir Solicitud de Permiso' : 'Nueva Solicitud de Permiso'}
                    </CardTitle>
                  </div>
                  {modoEdicion && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={limpiarFormulario}
                    >
                      Cancelar
                    </Button>
                  )}
                </div>
                <CardDescription>
                  {modoEdicion
                    ? 'Corrige los datos solicitados por tu tutor y vuelve a enviar.'
                    : 'Completa el formulario para solicitar un nuevo permiso.'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {message.text && (
                  <Alert variant={message.type === 'error' ? 'destructive' : 'default'} className="mb-4">
                    <AlertDescription>{message.text}</AlertDescription>
                  </Alert>
                )}

                {user?.permisosRestantes <= 0 && !modoEdicion ? (
                  <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      Has utilizado todos tus permisos disponibles para este cuatrimestre.
                      No puedes solicitar más permisos hasta el próximo periodo.
                    </AlertDescription>
                  </Alert>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="fechaPermiso">Fecha del Permiso</Label>
                      <Input
                        id="fechaPermiso"
                        type="date"
                        value={formData.fechaPermiso}
                        onChange={(e) => setFormData({ ...formData, fechaPermiso: e.target.value })}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="motivo">Motivo</Label>
                      <Select onValueChange={(value) => setFormData({ ...formData, motivo: value })} value={formData.motivo}>
                        <SelectTrigger id="motivo">
                          <SelectValue placeholder="Selecciona un motivo..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="cita_medica">Cita médica</SelectItem>
                          <SelectItem value="tramite_personal">Trámite personal</SelectItem>
                          <SelectItem value="emergencia_familiar">Emergencia familiar</SelectItem>
                          <SelectItem value="evento_academico">Evento académico</SelectItem>
                          <SelectItem value="otro">Otro</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="tipoPermiso">Tipo de Permiso</Label>
                      <Select onValueChange={handleTipoPermisoChange} value={formData.tipoPermiso}>
                        <SelectTrigger id="tipoPermiso">
                          <SelectValue placeholder="Selecciona el tipo de permiso..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="asistencia">Por Asistencia (Falta)</SelectItem>
                          <SelectItem value="actividad">Por Actividad (Recuperación)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="materiasSolicitadas">Materias a las que aplica</Label>
                      <MultiSelect
                        options={materias.map(m => ({ label: m.nombre, value: String(m.id) }))}
                        onValueChange={handleMateriasChange}
                        value={formData.materiasSolicitadas}
                        placeholder="Selecciona una o más materias..."
                      />
                    </div>

                    {/* Sub-formularios para cada materia seleccionada */}
                    {formData.materiasSolicitadas.length > 0 && (
                      <div className="space-y-3 mt-4">
                        <Label className="text-base font-semibold">Detalles por Materia</Label>
                        {formData.materiasSolicitadas.map(idMateria => (
                          <Card key={idMateria} className="border-2">
                            <CardHeader className="pb-3">
                              <div className="flex items-center justify-between cursor-pointer" onClick={() => toggleMateriaExpanded(idMateria)}>
                                <CardTitle className="text-sm font-medium">{getNombreMateria(idMateria)}</CardTitle>
                                {detallesMaterias[idMateria]?.expanded ? (
                                  <ChevronUp className="w-4 h-4" />
                                ) : (
                                  <ChevronDown className="w-4 h-4" />
                                )}
                              </div>
                            </CardHeader>
                            {detallesMaterias[idMateria]?.expanded && (
                              <CardContent className="space-y-3">
                                {/* Selección de Docente */}
                                <div className="space-y-2">
                                  <Label htmlFor={`docente-${idMateria}`} className="text-sm">Docente</Label>
                                  <Select 
                                    onValueChange={(value) => handleDocenteChange(idMateria, value)} 
                                    value={detallesMaterias[idMateria]?.idDocenteSeleccionado || ''}
                                  >
                                    <SelectTrigger id={`docente-${idMateria}`} className="h-9">
                                      <SelectValue placeholder="Selecciona un docente..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {detallesMaterias[idMateria]?.docentes.length > 0 ? (
                                        detallesMaterias[idMateria].docentes.map(d => (
                                          <SelectItem key={d.id} value={String(d.id)}>{d.nombre}</SelectItem>
                                        ))
                                      ) : (
                                        <SelectItem value="no-docentes" disabled>No hay docentes disponibles</SelectItem>
                                      )}
                                    </SelectContent>
                                  </Select>
                                </div>

                                {/* Selección de Actividad (solo si tipoPermiso es 'actividad') */}
                                {formData.tipoPermiso === 'actividad' && (
                                  <div className="space-y-2">
                                    <Label htmlFor={`actividad-${idMateria}`} className="text-sm">Actividad a Recuperar</Label>
                                    <Select 
                                      onValueChange={(value) => handleActividadChange(idMateria, value)} 
                                      value={detallesMaterias[idMateria]?.idActividadSeleccionada || ''}
                                    >
                                      <SelectTrigger id={`actividad-${idMateria}`} className="h-9">
                                        <SelectValue placeholder="Selecciona una actividad..." />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {detallesMaterias[idMateria]?.actividades.length > 0 ? (
                                          detallesMaterias[idMateria].actividades.map(act => (
                                            <SelectItem key={act.id} value={String(act.id)}>{act.title}</SelectItem>
                                          ))
                                        ) : (
                                          <SelectItem value="no-actividades" disabled>No hay actividades disponibles</SelectItem>
                                        )}
                                      </SelectContent>
                                    </Select>
                                  </div>
                                )}
                              </CardContent>
                            )}
                          </Card>
                        ))}
                      </div>
                    )}

                    <div className="space-y-2">
                      <Label htmlFor="evidencia">Adjuntar Evidencia (Requerido)</Label>
                      <Input
                        id="evidencia"
                        type="file"
                        accept="image/png, image/jpeg, application/pdf"
                        onChange={(e) => setFormData({ ...formData, evidencia: e.target.files[0] })}
                      />
                      {formData.evidencia && (
                        <p className="text-sm text-muted-foreground flex items-center gap-2 pt-2">
                          <Paperclip className="w-4 h-4" /> {formData.evidencia.name}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="descripcion">Descripción</Label>
                      <Textarea
                        id="descripcion"
                        placeholder="Detalla el motivo de tu permiso..."
                        value={formData.descripcion}
                        onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                        required
                      />
                    </div>

                    <Button type="submit" className="w-full" disabled={isSubmitting}>
                      {isSubmitting ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        modoEdicion ? <Edit className="mr-2 h-4 w-4" /> : <Plus className="mr-2 h-4 w-4" />
                      )}
                      {isSubmitting ? 'Enviando...' : (modoEdicion ? 'Corregir y Enviar Permiso' : 'Solicitar Permiso')}
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>

            {/* Sección de Ayuda Rápida */}
            <Card>
              <CardHeader>
                <CardTitle>Consejos para tu Solicitud</CardTitle>
                <CardDescription>Información útil para solicitar permisos.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start space-x-3">
                  <CheckCircle className="text-green-500 w-5 h-5 flex-shrink-0 mt-1" />
                  <div>
                    <h4 className="font-semibold">Sé específico en la descripción</h4>
                    <p className="text-sm text-gray-600">Cuanta más información proporciones, más rápido podrá ser procesado tu permiso.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <Calendar className="text-blue-500 w-5 h-5 flex-shrink-0 mt-1" />
                  <div>
                    <h4 className="font-semibold">Anticipa tus solicitudes</h4>
                    <p className="text-sm text-gray-600">Solicita tus permisos con al menos 24 horas de anticipación, si es posible.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <FileText className="text-purple-500 w-5 h-5 flex-shrink-0 mt-1" />
                  <div>
                    <h4 className="font-semibold">Selecciona docente y actividad</h4>
                    <p className="text-sm text-gray-600">Para cada materia seleccionada, asegúrate de elegir el docente correspondiente y, si aplica, la actividad a recuperar.</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Mi Historial Tab */}
        <TabsContent value="historial">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                Mi Historial de Permisos
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => setDialogLimpiarHistorial(true)}
                  disabled={permisos.length === 0}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Limpiar Historial
                </Button>
              </CardTitle>
              <CardDescription>
                Revisa el estado de tus solicitudes de permisos.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {permisos.length === 0 ? (
                <div className="text-center py-12">
                  <FileText className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                  <p className="text-gray-500">No tienes permisos registrados aún.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {permisos.map((permiso) => (
                    <Card key={permiso.id} className="border-2">
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <Calendar className="w-4 h-4 text-gray-500" />
                              <span className="font-semibold">
                                {new Date(permiso.fechaPermiso).toLocaleDateString('es-MX')}
                              </span>
                              {getStatusBadge(permiso.estado)}
                            </div>
                            <p className="text-sm text-gray-600 mb-1">
                              <strong>Motivo:</strong> {getMotivoText(permiso.motivo)}
                            </p>
                            {permiso.tipoPermiso && (
                              <p className="text-sm text-gray-600 mb-1">
                                <strong>Tipo:</strong> {getTipoPermisoText(permiso.tipoPermiso)}
                              </p>
                            )}
                            {permiso.materiasSolicitadas && Array.isArray(permiso.materiasSolicitadas) && permiso.materiasSolicitadas.length > 0 && (
                              <div className="text-sm text-gray-600 mb-1">
                                <strong>Materias:</strong>
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {permiso.materiasSolicitadas.map((materia, idx) => (
                                    <Badge key={idx} variant="outline" className="text-xs">
                                      {typeof materia === 'object' ? materia.nombreMateria : materia}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}
                            {permiso.descripcion && (
                              <p className="text-sm text-gray-600 mt-2">
                                <strong>Descripción:</strong> {permiso.descripcion}
                              </p>
                            )}
                            {permiso.comentarioTutor && (
                              <Alert className="mt-3 border-blue-200 bg-blue-50">
                                <AlertDescription className="text-blue-800 text-sm">
                                  <strong>Comentario del tutor:</strong> {permiso.comentarioTutor}
                                </AlertDescription>
                              </Alert>
                            )}
                          </div>
                        </div>
                        {permiso.estado === 'modificar' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => retomarPermiso(permiso)}
                            className="w-full"
                          >
                            <Edit className="w-4 h-4 mr-2" />
                            Retomar y Corregir
                          </Button>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Mi Perfil Tab */}
        <TabsContent value="perfil">
          <Card>
            <CardHeader>
              <CardTitle>Mi Perfil</CardTitle>
              <CardDescription>Información de tu cuenta y estadísticas.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label className="text-sm text-gray-500">Nombre Completo</Label>
                  <p className="font-medium">{user?.nombre} {user?.apellidos}</p>
                </div>
                <div>
                  <Label className="text-sm text-gray-500">Matrícula</Label>
                  <p className="font-medium">{user?.matricula}</p>
                </div>
                <div>
                  <Label className="text-sm text-gray-500">Carrera</Label>
                  <p className="font-medium">{user?.carrera}</p>
                </div>
                <div>
                  <Label className="text-sm text-gray-500">Tutor Asignado</Label>
                  <p className="font-medium">{user?.tutor || 'Prof. María González'}</p>
                </div>
                <div className="pt-4 border-t">
                  <h3 className="font-semibold mb-3">Estadísticas de Permisos</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <Card>
                      <CardContent className="p-4 text-center">
                        <div className="text-2xl font-bold text-green-600">{user?.permisosRestantes || 0}</div>
                        <div className="text-sm text-gray-600">Restantes</div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="p-4 text-center">
                        <div className="text-2xl font-bold text-orange-600">{user?.permisosUsados || 0}</div>
                        <div className="text-sm text-gray-600">Usados</div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Ayuda Tab */}
        <TabsContent value="ayuda">
          <Card>
            <CardHeader>
              <CardTitle>Centro de Ayuda</CardTitle>
              <CardDescription>Preguntas frecuentes y soporte.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div>
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <HelpCircle className="w-5 h-5 text-blue-500" />
                    ¿Cómo solicito un permiso?
                  </h3>
                  <p className="text-sm text-gray-600 ml-7">
                    Ve a la pestaña "Solicitar Permiso", completa el formulario con la información requerida,
                    selecciona las materias afectadas y elige el docente correspondiente para cada una. Si es por actividad,
                    también selecciona la actividad a recuperar. Adjunta la evidencia necesaria y envía tu solicitud.
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <HelpCircle className="w-5 h-5 text-blue-500" />
                    ¿Cuántos permisos puedo solicitar?
                  </h3>
                  <p className="text-sm text-gray-600 ml-7">
                    Tienes un total de {user?.permisosTotal || 8} permisos disponibles por cuatrimestre.
                    Actualmente te quedan {user?.permisosRestantes || 0} permisos disponibles.
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <HelpCircle className="w-5 h-5 text-blue-500" />
                    ¿Qué significa "Requiere Modificación"?
                  </h3>
                  <p className="text-sm text-gray-600 ml-7">
                    Cuando un permiso tiene este estado, significa que tu tutor ha revisado tu solicitud y
                    requiere que corrijas o agregues información. Haz clic en "Retomar y Corregir" en tu historial
                    para ver los comentarios del tutor y reenviar tu solicitud.
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <HelpCircle className="w-5 h-5 text-blue-500" />
                    ¿Qué es un permiso por actividad?
                  </h3>
                  <p className="text-sm text-gray-600 ml-7">
                    Un permiso por actividad te permite solicitar la recuperación de una tarea o actividad específica
                    que no pudiste completar. Debes seleccionar la materia, el docente y la actividad exacta que deseas recuperar.
                  </p>
                </div>
                <div className="pt-4 border-t">
                  <p className="text-sm text-gray-600">
                    ¿Necesitas más ayuda? Contacta a tu tutor o al departamento de servicios escolares.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Dialog para confirmar limpieza de historial */}
      <Dialog open={dialogLimpiarHistorial} onOpenChange={setDialogLimpiarHistorial}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>¿Limpiar historial de permisos?</DialogTitle>
            <DialogDescription>
              Esta acción eliminará todos tus permisos aprobados y rechazados del historial.
              Los permisos pendientes y que requieren modificación no serán eliminados.
              Esta acción no se puede deshacer.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogLimpiarHistorial(false)}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={limpiarHistorial} disabled={isClearing}>
              {isClearing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Limpiando...
                </>
              ) : (
                <>
                  <Trash2 className="mr-2 h-4 w-4" />
                  Limpiar Historial
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default StudentDashboard;
