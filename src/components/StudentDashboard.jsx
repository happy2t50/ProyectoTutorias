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
import { MultiSelect } from "@/components/ui/multi-select"; // Usando alias de ruta si está configurado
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
  Paperclip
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
    descripcion: '',
    materiaSolicitada: [],
    evidencia: null

  });
  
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage({ type: '', text: '' });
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
    const dataToSend = {
      ...formData,
      matriculaEstudiante: user.matricula,
      nombreEstudiante: `${user.nombre} ${user.apellidos}`,
      idTutorResponsable: user.id_tutor || user.idTutor || 'tutor001',
      evidencia: rutaEvidencia,
      materiaSolicitada: formData.materiaSolicitadas,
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
    setFormData({ fechaPermiso: '', motivo: '', descripcion: '', materiaSolicitada: [],evidencia: null });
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
      descripcion: permiso.descripcion || '',
      materiasSolicitadas: Array.isArray(permiso.materiaSolicitada) ? permiso.materiaSolicitada : [],
      evidencia: null,
    });
    
    setPermisoARetomar(permiso);
    setModoEdicion(true);
    setMessage({ 
      type: 'info', 
      text: `Retomando permiso para corrección. Comentario del tutor: "${permiso.comentarioTutor}"` 
    });
    
    // Cambiar a la pestaña de solicitar permiso
    setActiveTab('solicitar');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  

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

  const progressPercentage = user ? (user.permisosUsados / user.permisosTotal) * 100 : 0;

  // Contar permisos que requieren modificación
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
                      Cancelar Corrección
                    </Button>
                  )}
                </div>
                {modoEdicion && permisoARetomar && (
                  <CardDescription className="text-orange-600">
                    Corrigiendo permiso del ${new Date(permisoARetomar.fechaPermiso).toLocaleDateString()}. 
                    Revisa los comentarios del tutor y realiza las correcciones necesarias.
                  </CardDescription>
                )}
              </CardHeader>
              <CardContent>
                {typeof user?.permisosRestantes === 'number' && user.permisosRestantes <= 0 && !modoEdicion ? (
                  <Alert variant="destructive" className="mb-6">
                    <AlertDescription>
                      <strong>No puedes solicitar más permisos este cuatrimestre.</strong><br />
                      Has alcanzado el límite de permisos permitidos. Espera al próximo periodo o contacta a tu tutor si tienes dudas.
                    </AlertDescription>
                  </Alert>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    {message.text && (
                      <Alert variant={message.type === 'error' ? 'destructive' : message.type === 'success' ? 'success' : 'default'}>
                        <AlertDescription>{message.text}</AlertDescription>
                      </Alert>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                        <Select
                          value={formData.motivo}
                          onValueChange={(value) => setFormData({ ...formData, motivo: value })}
                          required
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Selecciona un motivo" />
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
                    </div>

                    {/* Campo de selección de materia */}
                    <div className="space-y-2">
                      <Label htmlFor="materiasSolicitadas">Materias a las que aplica</Label>
                      <MultiSelect 
                        options={materias.map(m => ({ label: m.nombre, value: m.nombre }))} 
                        onValueChange={(value) => setFormData({ ...formData, materiasSolicitadas: value })} 
                        value={formData.materiasSolicitadas} 
                        placeholder="Selecciona una o más materias..." 
                      />
                    </div>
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
                    <h4 className="font-semibold">Revisa el estado de tu permiso</h4>
                    <p className="text-sm text-gray-600">Puedes ver el estado de tus solicitudes en la pestaña "Mi Historial".</p>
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
                  disabled={isClearing || permisos.length === 0}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Limpiar Historial
                </Button>
              </CardTitle>
              <CardDescription>Aquí puedes ver el estado de tus solicitudes de permiso.</CardDescription>
            </CardHeader>
            <CardContent>
              {permisos.length === 0 ? (
                <Alert>
                  <AlertDescription>No tienes solicitudes de permiso aún.</AlertDescription>
                </Alert>
              ) : (
                <div className="space-y-4">
                  {permisos.map((permiso) => (
                    <Card key={permiso.id} className="shadow-sm">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-semibold text-lg">Permiso para el {new Date(permiso.fechaPermiso).toLocaleDateString()}</h3>
                          {getStatusBadge(permiso.estado)}
                        </div>
                        <p className="text-gray-700 mb-1">Motivo: {getMotivoText(permiso.motivo)}</p>
                        {permiso.materiaSolicitada && permiso.materiaSolicitada.length > 0 && <p className="text-gray-700 mb-1"><strong>Materias:</strong> {permiso.materiaSolicitada.join(', ')}</p>}
                        <p className="text-gray-600 text-sm mb-2">Descripción: {permiso.descripcion}</p>
                        {permiso.rutaEvidencia && <a href={`http://localhost:3001${permiso.rutaEvidencia}`} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:underline flex items-center gap-1"><Paperclip className="w-4 h-4" />Ver Evidencia Adjunta</a>}
                        {permiso.comentarioTutor && (
                          <Alert className="mt-2 border-l-4 border-blue-400 bg-blue-50">
                            <AlertDescription className="text-blue-800">
                              <strong>Comentario del Tutor:</strong> {permiso.comentarioTutor}
                            </AlertDescription>
                          </Alert>
                        )}
                        {permiso.estado === 'modificar' && (
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="mt-3"
                            onClick={() => retomarPermiso(permiso)}
                          >
                            <Edit className="w-4 h-4 mr-2" />
                            Retomar para corregir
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
              <CardDescription>Información personal y académica.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-gray-500">Nombre Completo</Label>
                <p className="text-lg font-medium">{user?.nombre} {user?.apellidos}</p>
              </div>
              <div>
                <Label className="text-gray-500">Matrícula</Label>
                <p className="text-lg font-medium">{user?.matricula}</p>
              </div>
              <div>
                <Label className="text-gray-500">Carrera</Label>
                <p className="text-lg font-medium">{user?.carrera}</p>
              </div>
              <div>
                <Label className="text-gray-500">Correo Electrónico</Label>
                <p className="text-lg font-medium">{user?.correo}</p>
              </div>
              <div>
                <Label className="text-gray-500">Tutor Asignado</Label>
                <p className="text-lg font-medium">{user?.tutor || 'No asignado'}</p>
              </div>
              <div>
                <Label className="text-gray-500">Permisos Restantes</Label>
                <p className="text-lg font-medium">{user?.permisosRestantes}</p>
              </div>
              <div>
                <Label className="text-gray-500">Permisos Usados</Label>
                <p className="text-lg font-medium">{user?.permisosUsados}</p>
              </div>
              <div>
                <Label className="text-gray-500">Total de Permisos</Label>
                <p className="text-lg font-medium">{user?.permisosTotal}</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Ayuda Tab */}
        <TabsContent value="ayuda">
          <Card>
            <CardHeader>
              <CardTitle>Centro de Ayuda</CardTitle>
              <CardDescription>Preguntas frecuentes y cómo contactar soporte.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold text-lg">¿Cómo solicito un permiso?</h3>
                <p className="text-gray-700">Ve a la pestaña "Solicitar Permiso", llena el formulario con la fecha, motivo, materia y descripción, y haz clic en "Solicitar Permiso".</p>
              </div>
              <div>
                <h3 className="font-semibold text-lg">¿Dónde veo el estado de mi permiso?</h3>
                <p className="text-gray-700">En la pestaña "Mi Historial" puedes ver todas tus solicitudes y su estado actual.</p>
              </div>
              <div>
                <h3 className="font-semibold text-lg">¿Qué hago si mi permiso requiere modificación?</h3>
                <p className="text-gray-700">En la pestaña "Mi Historial", busca el permiso con estado "Requiere Modificación" y haz clic en "Retomar para corregir". El formulario se precargará para que realices los cambios.</p>
              </div>
              <div>
                <h3 className="font-semibold text-lg">¿Con quién me contacto si tengo un problema?</h3>
                <p className="text-gray-700">Puedes contactar a tu tutor asignado ({user?.tutor || 'no asignado'}) o al soporte técnico de la institución.</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Dialogo de Confirmación Limpiar Historial */}
      <Dialog open={dialogLimpiarHistorial} onOpenChange={setDialogLimpiarHistorial}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>¿Estás seguro de limpiar el historial?</DialogTitle>
            <DialogDescription>
              Esta acción eliminará permanentemente todos tus permisos del historial. Esta acción no se puede deshacer.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogLimpiarHistorial(false)}>Cancelar</Button>
            <Button variant="destructive" onClick={limpiarHistorial} disabled={isClearing}>
              {isClearing ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Trash2 className="mr-2 h-4 w-4" />
              )}
              {isClearing ? 'Limpiando...' : 'Sí, limpiar historial'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default StudentDashboard;


