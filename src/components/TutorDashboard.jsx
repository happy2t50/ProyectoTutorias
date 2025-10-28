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
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import * as XLSX from 'xlsx';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { 
  Presentation,
  ClipboardList, 
  BookOpen, 
  Users, 
  BarChart3, 
  LogOut,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Calendar,
  FileText,
  Plus,
  History,
  Download,
  Printer,
  FileSpreadsheet,
  MoreVertical,
  Paperclip,
  Image,
  ExternalLink,
  Check,   
  User,    
   
} from 'lucide-react';


const PermisoCard = ({ permiso, onGestionar, onModificar, loading, showActions = true }) => {
  // Funciones de utilidad (si no están definidas globalmente, deben estar aquí o importarse)
  const getTipoPermisoText = (tipoPermiso) => {
    const tipos = {
      asistencia: 'Por Asistencia (Falta)',
      actividad: 'Por Actividad (Recuperación)'
    };
    return tipos[tipoPermiso] || tipoPermiso || '';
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
      <Badge variant={config.variant} className="flex items-center gap-1 shrink-0">
        <Icon className="w-3 h-3" />
        <span className="hidden sm:inline">{config.text}</span>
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

  const getFileName = (path) => {
    try {
      const p = String(path || permiso.evidencia || permiso.rutaEvidencia || permiso.ruta_evidencia || '');
      const parts = p.split('/');
      return parts[parts.length - 1] || 'Ver archivo';
    } catch (e) {
      return 'Ver archivo';
    }
  };

  const getEvidenciaUrl = () => {
    const evidenciaPath = permiso.evidencia || permiso.rutaEvidencia || permiso.ruta_evidencia;
    if (evidenciaPath) return `http://localhost:3001${evidenciaPath}`;
    return null;
  };
  const evidenciaUrl = getEvidenciaUrl( );

  // Determinar si hay materias especificadas
  const hasMaterias = Array.isArray(permiso.materiaSolicitada) && permiso.materiaSolicitada.length > 0;

  return (
    <Card className={`rounded-lg shadow-sm transition-shadow hover:shadow-md overflow-hidden ${permiso.estado === 'pendiente' ? 'border-l-4 border-l-orange-500' : 'border'}`}>
      <CardContent className="p-4">
        {/* CORRECCIÓN DE DISEÑO RESPONSIVO: md:grid-cols-12 y distribución 3-6-3 */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
          
          {/* Columna Izquierda: Avatar e Info Principal (md:col-span-3) */}
          <div className="col-span-12 md:col-span-3 flex flex-col gap-3">
            {/* Contenedor principal ahora apila verticalmente el avatar y la info */}
            <div className="flex flex-col items-start gap-2"> 
              {/* Avatar */}
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg shadow flex-shrink-0">
                {(permiso.nombreEstudiante || 'U').slice(0, 1)}
              </div>
              {/* Info Principal (Nombre y Matrícula) */}
              <div className="flex flex-col min-w-0"> {/* Usamos flex-col para apilar nombre y matrícula */}
                <h3 className="text-base font-semibold text-gray-800 leading-tight" title={permiso.nombreEstudiante}>
                  {permiso.nombreEstudiante}
                </h3>
                <span className="text-xs text-gray-500 leading-tight">
                  Matrícula: <span className="font-medium text-gray-700">{permiso.matriculaEstudiante}</span>
                </span>
              </div>
            </div>
            
            {/* Insignias de Estado y Tipo de Permiso */}
            <div className="flex items-center gap-2 flex-wrap">
              {getStatusBadge(permiso.estado)}
              {permiso.tipoPermiso && <Badge variant="outline" className="text-xs">{getTipoPermisoText(permiso.tipoPermiso)}</Badge>}
            </div>
          </div>

          {/* Columna Central: Detalles del Permiso y Materias (md:col-span-6) */}
          <div className="col-span-12 md:col-span-6 flex flex-col gap-3 border-l md:pl-4 border-gray-200">
            
            {/* Detalles del Permiso */}
            <div className="space-y-1">
              <h4 className="text-sm font-semibold text-gray-800">Trámite: {getMotivoText(permiso.motivo)}</h4>
              <p className="text-sm text-gray-600">{permiso.descripcion}</p>
            </div>

            {/* Materias Solicitadas */}
            <div className="space-y-2">
              <div className="text-sm font-semibold text-gray-800">Materias:</div>
              <div className="grid grid-cols-1 gap-2">
                {hasMaterias ? (
                  permiso.materiaSolicitada.map((m, idx) => (
                    <div key={idx} className="p-2 bg-gray-50 border rounded-md text-xs">
                      <div className="font-semibold text-gray-800 flex items-center">
                        <BookOpen className="w-3 h-3 mr-1 text-gray-500" /> {m.nombreMateria || 'Materia Desconocida'}
                      </div>
                      <div className="text-gray-600 flex items-center">
                        <User className="w-3 h-3 mr-1 text-gray-500" /> Docente: {m.nombreDocente || 'N/A'}
                      </div>
                      {m.nombreActividad && (
                        <div className="text-gray-600 flex items-center">
                          <Users className="w-3 h-3 mr-1 text-gray-500" /> Actividad: {m.nombreActividad}
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="p-2 text-sm text-gray-500 italic">No hay materias especificadas</div>
                )}
              </div>
            </div>
          </div>

          {/* Columna Derecha: Evidencia y Acciones (md:col-span-3) */}
          <div className="col-span-12 md:col-span-3 flex flex-col justify-between h-full gap-3 border-l md:pl-4 border-gray-200">
            
            {/* Contenedor de Evidencia */}
            <div className="w-full">
              <h4 className="text-sm font-semibold text-gray-800 mb-1">Evidencia</h4>
              {evidenciaUrl ? (
                <a 
                  href={evidenciaUrl} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="flex items-center justify-between p-2 bg-blue-50 border border-blue-200 rounded-md text-blue-600 hover:bg-blue-100 transition duration-150 w-full"
                >
                  <div className="flex items-center min-w-0">
                    <Paperclip className="w-4 h-4 mr-2 flex-shrink-0" />
                    <span className="text-xs font-medium truncate overflow-hidden">
                      {getFileName(evidenciaUrl)}
                    </span>
                  </div>
                  <ExternalLink className="w-3 h-3 flex-shrink-0 ml-2" />
                </a>
              ) : (
                <div className="w-full text-sm text-center text-gray-400 italic py-2">Sin evidencia</div>
              )}
            </div>

            {/* Contenedor de Botones de Acción */}
            {showActions && (
              <div className="flex flex-col gap-2 w-full justify-end mt-auto pt-2">
                <Button size="sm" onClick={() => onGestionar(permiso.id, 'aprobado', 'Permiso aprobado')} disabled={loading} className="w-full bg-green-600 hover:bg-green-700 text-white">
                  <Check className="w-4 h-4 mr-2" /> Aprobar
                </Button>
                <Button size="sm" variant="destructive" onClick={() => onGestionar(permiso.id, 'rechazado', 'Permiso rechazado')} disabled={loading} className="w-full">
                  <XCircle className="w-4 h-4 mr-2" /> Rechazar
                </Button>
                <Button size="sm" variant="outline" onClick={() => onModificar(permiso)} disabled={loading} className="w-full">
                  <AlertTriangle className="w-4 h-4 mr-2" /> Modificar
                </Button>
              </div>
            )}
          </div>

        </div>
      </CardContent>
    </Card>
  );
};

  const TutorDashboard = () => {
  const { user, logout } = useAuth();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [permisosPendientes, setPermisosPendientes] = useState([]);
  const [historialPermisos, setHistorialPermisos] = useState([]);
  const [actividades, setActividades] = useState([]);
  const [estudiantes, setEstudiantes] = useState([]);
  const [gruposUnicos, setGruposUnicos] = useState([]);
  const [planesUnicos, setPlanesUnicos] = useState([]);
  const [isRenewing, setIsRenewing] = useState(false);
  const [dialogModificar, setDialogModificar] = useState({ open: false, permiso: null });
  const [comentarioModificacion, setComentarioModificacion] = useState('');
  const [dialogListaAsistencia, setDialogListaAsistencia] = useState(false);
  const [grupoSeleccionado, setGrupoSeleccionado] = useState('');
  const [planSeleccionado, setPlanSeleccionado] = useState('todos');
  const [actividadForm, setActividadForm] = useState({ tema: '', actividad: '', fecha: '', objetivo: '', desarrollo: '', observaciones: '', tipoTutoria: '', asuntoIndividual: '', grupoGrupal: '', periodoEscolar: 'Cuatrimestre Enero-Abril 2025', temaCustom: '', actividadCustom: '' });

  useEffect(() => {
    if (user?.id) {
      cargarDatos();
      // Configurar polling para actualización automática cada 30 segundos
      const interval = setInterval(() => {
        cargarPermisosPendientes();
        cargarHistorialPermisos();
      }, 30000);
      
      return () => clearInterval(interval);
    }
  }, [user]);

  // Función centralizada para llamadas a la API con mejor manejo de errores
  const fetchAPI = async (url, options = {}) => {
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
          ...options.headers
        },
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Error desconocido' }));
        throw new Error(errorData.message || `Error en la petición a ${url}`);
      }
      
      return response.json();
    } catch (error) {
      console.error(`Error en fetchAPI para ${url}:`, error);
      throw error;
    }
  };

  const cargarDatos = async () => {
    setLoading(true);
    try {
      await Promise.all([
        cargarPermisosPendientes(),
        cargarHistorialPermisos(),
        cargarActividades(),
        cargarEstudiantes()
      ]);
    } catch (error) {
      setMessage({ type: 'error', text: 'Error al cargar datos iniciales.' });
      console.error('Error al cargar datos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRenovarCuatrimestre = async () => {
    // Pedir confirmación al usuario
    if (!window.confirm('¿Estás seguro de que quieres renovar los permisos y avanzar el cuatrimestre para TODOS tus estudiantes? Esta acción no se puede deshacer.')) {
        return;
    }

    setIsRenewing(true);
    setMessage({ type: '', text: '' });
    try {
        const data = await fetchAPI(`http://localhost:3001/api/estudiantes/tutor/${user.id}/renovar-cuatrimestre`, {
            method: 'PUT'
        });
        
        setMessage({ type: 'success', text: `¡Éxito! Se renovaron los datos de ${data.estudiantesAfectados} estudiantes.` });
        // Volver a cargar los datos para que la UI se actualice
        await cargarEstudiantes();
    } catch (error) {
        setMessage({ type: 'error', text: error.message || 'Ocurrió un error al renovar.' });
    } finally {
        setIsRenewing(false);
    }
  };

  const cargarPermisosPendientes = async () => {
    try {
      const data = await fetchAPI(`http://localhost:3001/api/permisos/tutor/${user.id}/pendientes`);
      // Normalize each permiso: ensure materiaSolicitada is an array and evidence path is available
      const normalized = (data || []).map(p => {
        const newP = { ...p };
        try {
          if (!Array.isArray(newP.materiaSolicitada) && typeof newP.materiaSolicitada === 'string') {
            newP.materiaSolicitada = JSON.parse(newP.materiaSolicitada || '[]');
          }
        } catch (e) {
          newP.materiaSolicitada = [];
        }
        // Normalize evidence field
        newP.evidencia = newP.evidencia || newP.rutaEvidencia || newP.ruta_evidencia || null;
        return newP;
      });
      console.log('Permisos pendientes cargados:', normalized); // Debug
      setPermisosPendientes(normalized);
    } catch (error) {
      console.error('Error al cargar permisos pendientes:', error);
    }
  };

  const cargarHistorialPermisos = async () => {
    try {
      const data = await fetchAPI(`http://localhost:3001/api/permisos/tutor/${user.id}/historial`);
      const normalized = (data || []).map(p => {
        const newP = { ...p };
        try {
          if (!Array.isArray(newP.materiaSolicitada) && typeof newP.materiaSolicitada === 'string') {
            newP.materiaSolicitada = JSON.parse(newP.materiaSolicitada || '[]');
          }
        } catch (e) {
          newP.materiaSolicitada = [];
        }
        newP.evidencia = newP.evidencia || newP.rutaEvidencia || newP.ruta_evidencia || null;
        return newP;
      });
      console.log('Historial de permisos cargado:', normalized); // Debug
      setHistorialPermisos(normalized);
    } catch (error) {
      console.error('Error al cargar historial:', error);
    }
  };

  const cargarActividades = async () => {
    try {
      const data = await fetchAPI(`http://localhost:3001/api/actividades/tutor/${user.id}`);
      setActividades(data);
    } catch (error) {
      console.error('Error al cargar actividades:', error);
    }
  };

  const cargarEstudiantes = async () => {
    try {
      const data = await fetchAPI(`http://localhost:3001/api/estudiantes/tutor/${user.id}`);
      setEstudiantes(data);

      if (data && data.length > 0) {
        const grupos = [...new Set(data.map(est => est.cuatrimestre))];
        setGruposUnicos(grupos.sort());
        const planes = [...new Set(data.map(est => est.carrera))];
        setPlanesUnicos(planes.sort());
      } else {
        setGruposUnicos([]);
        setPlanesUnicos([]);
      }
    } catch (error) {
      console.error('Error al cargar estudiantes:', error);
      setGruposUnicos([]);
      setPlanesUnicos([]);
    }
  };

  const gestionarPermiso = async (idPermiso, accion, comentario = '') => {
    setLoading(true);
    try {
      await fetchAPI(`http://localhost:3001/api/permisos/${idPermiso}/${accion}`, {
        method: 'PUT',
        body: JSON.stringify({ comentarioTutor: comentario })
      });

      setMessage({ type: 'success', text: `Permiso ${accion} exitosamente` });
      // Actualizar inmediatamente los datos
      await Promise.all([cargarPermisosPendientes(), cargarHistorialPermisos()]);
    } catch (error) {
      setMessage({ type: 'error', text: error.message || `Error al ${accion} permiso` });
    }
    setLoading(false);
  };

  const handleModificarPermiso = async () => {
    if (!comentarioModificacion.trim()) {
      setMessage({ type: 'error', text: 'Debe proporcionar un comentario para la modificación' });
      return;
    }
    
    await gestionarPermiso(dialogModificar.permiso.id, 'modificar', comentarioModificacion);
    setDialogModificar({ open: false, permiso: null });
    setComentarioModificacion('');
  };

  const generarReportePDF = async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:3001/api/reportes/tutor/${user.id}/pdf`, {
        method: 'GET',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = `reporte_tutor_${user.nombre}_${new Date().toISOString().split('T')[0]}.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        setMessage({ type: 'success', text: 'Reporte PDF generado exitosamente' });
      } else {
        setMessage({ type: 'error', text: 'Error al generar el reporte PDF' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Error de conexión al generar reporte' });
    } finally {
      setLoading(false);
    }
  };

  const generarReporteExcel = async () => {
    setLoading(true);
    try {
      // Prepara los datos para cada hoja del Excel
      const estudiantesParaExportar = estudiantes.map(e => ({
        Matricula: e.matricula,
        Nombre: `${e.nombre} ${e.apellidos}`,
        Carrera: e.carrera,
        Cuatrimestre: e.cuatrimestre,
        'Permisos Usados': e.permisosUsados,
        'Permisos Restantes': e.permisosRestantes,
      }));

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

      const permisosParaExportar = historialPermisos.map(p => ({
        Estudiante: p.nombreEstudiante,
        'Fecha Solicitud': new Date(p.fechaSolicitud).toLocaleDateString(),
        'Fecha Permiso': new Date(p.fechaPermiso).toLocaleDateString(),
        Motivo: getMotivoText(p.motivo),
        Estado: p.estado,
        'Comentario Tutor': p.comentarioTutor,
        'Evidencia': p.rutaEvidencia ? 'Sí' : 'No',
      }));

      const actividadesParaExportar = actividades.map(a => ({
        Tema: a.tema,
        Actividad: a.actividad,
        Fecha: new Date(a.fecha).toLocaleDateString(),
        Objetivo: a.objetivo,
        'Tipo Tutoría': a.tipoTutoria,
      }));

      // Crea las hojas de trabajo
      const wsEstudiantes = XLSX.utils.json_to_sheet(estudiantesParaExportar);
      const wsPermisos = XLSX.utils.json_to_sheet(permisosParaExportar);
      const wsActividades = XLSX.utils.json_to_sheet(actividadesParaExportar);

      // Crea el libro de trabajo y añade las hojas
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, wsEstudiantes, "Estudiantes Asignados");
      XLSX.utils.book_append_sheet(wb, wsPermisos, "Historial de Permisos");
      XLSX.utils.book_append_sheet(wb, wsActividades, "Actividades Tutoriales");

      // Genera y descarga el archivo
      XLSX.writeFile(wb, `Reporte_Tutor_${user.nombre}_${new Date().toISOString().split('T')[0]}.xlsx`);

      setMessage({ type: 'success', text: 'Reporte Excel generado exitosamente' });

    } catch (error) {
      console.error("Error al generar reporte Excel:", error);
      setMessage({ type: 'error', text: 'Error al generar el reporte Excel' });
    } finally {
      setLoading(false);
    }
  };

  const generarListaAsistencia = async (grupo, plan) => {
    if (!grupo) {
      setMessage({ type: 'error', text: 'Por favor, selecciona un grupo.' });
      return;
    }
    setLoading(true);
    try {
      // Construye la URL con los filtros
      let url = `http://localhost:3001/api/reportes/tutor/${user.id}/asistencia?grupo=${encodeURIComponent(grupo)}`;
      if (plan && plan !== 'todos') {
        url += `&plan=${encodeURIComponent(plan)}`;
      }
      
      const response = await fetch(url, {
        method: 'GET',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });

      if (response.ok) {
        const blob = await response.blob();
        const fileUrl = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = fileUrl;
        
        // Nombre de archivo dinámico
        let filename = `lista_asistencia_${user.nombre}_grupo_${grupo}`;
        if (plan && plan !== 'todos') filename += `_plan_${plan}`;
        filename += '.pdf';
        a.download = filename;

        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(fileUrl);
        setMessage({ type: 'success', text: 'Lista de asistencia generada exitosamente' });
        setDialogListaAsistencia(false);
      } else {
        setMessage({ type: 'error', text: 'Error al generar la lista de asistencia' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Error de conexión al generar lista' });
    } finally {
      setLoading(false);
    }
  };

  const registrarActividad = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      // Validar campos requeridos
      const tema = actividadForm.tema === 'otro' ? actividadForm.temaCustom : actividadForm.tema;
      const actividad = actividadForm.tema === 'otro' ? actividadForm.actividadCustom : actividadForm.actividad;

      if (!tema || !actividad) {
        setMessage({ type: 'error', text: 'Tema y actividad son requeridos' });
        setLoading(false);
        return;
      }

      if (!actividadForm.fecha || !actividadForm.objetivo || !actividadForm.desarrollo || !actividadForm.tipoTutoria) {
        setMessage({ type: 'error', text: 'Todos los campos marcados son requeridos' });
        setLoading(false);
        return;
      }

      if (actividadForm.tipoTutoria === 'individual' && !actividadForm.asuntoIndividual) {
        setMessage({ type: 'error', text: 'El asunto es requerido para tutorías individuales' });
        setLoading(false);
        return;
      }

      if (actividadForm.tipoTutoria === 'grupal' && !actividadForm.grupoGrupal) {
        setMessage({ type: 'error', text: 'El grupo es requerido para tutorías grupales' });
        setLoading(false);
        return;
      }

      const dataToSend = {
          tema,
          actividad,
          fecha: actividadForm.fecha,
          objetivo: actividadForm.objetivo,
          desarrollo: actividadForm.desarrollo,
          observaciones: actividadForm.observaciones,
          tipoTutoria: actividadForm.tipoTutoria,
          asuntoIndividual: actividadForm.asuntoIndividual,
          grupoGrupal: actividadForm.grupoGrupal,
          periodoEscolar: actividadForm.periodoEscolar,
          idTutor: user.id 
      };

      await fetchAPI('http://localhost:3001/api/actividades', {
        method: 'POST',
        body: JSON.stringify(dataToSend)
      });

      setMessage({ type: 'success', text: 'Actividad registrada exitosamente' });
      setActividadForm({
        tema: '',
        actividad: '',
        fecha: '',
        objetivo: '',
        desarrollo: '',
        observaciones: '',
        tipoTutoria: '',
        asuntoIndividual: '',
        grupoGrupal: '',
        periodoEscolar: 'Cuatrimestre Enero-Abril 2025',
        temaCustom: '',
        actividadCustom: ''
      });
      cargarActividades();
    } catch (error) {
      setMessage({ type: 'error', text: error.message || 'Error al registrar actividad' });
    }
    setLoading(false);
  };

  const temasActividades = {
    'TEMA 1. Unidad de Igualdad de Género': [
      '1.1 Derechos y obligaciones',
      '1.2 Género',
      '1.3 Identidad sexual',
      '1.4 Discapacidad',
      '1.5 Origen étnico',
      '1.6 Adaptación'
    ],
    'TEMA 2. Inclusión': [
      '1.7 Raza',
      '1.8 Género',
      '1.9 Religión',
      '1.10 Orientación sexual',
      '1.11 Condiciones socioeconómicas',
      '1.12 Necesidades educativas especiales'
    ],
    'TEMA 3. Salud, Cultura y Deporte': [
      '2.1 Salud y Vida Universitaria',
      '2.2 Prevención de Actitudes de Riesgo',
      '2.3 Cultura y Deporte',
      '2.4 Vinculación Escuela-Familia',
      '2.5 Atención Psicológica'
    ],
    'TEMA 4. Tutorías': [
      '3.1 Tutoría como herramienta',
      '3.2 Tutoría como programa',
      '3.3 Tutoría en línea, grupal e individual',
      '3.4.1 Tutorados/tutoradas = alumno',
      '3.4.2 Tutor/tutora = docente'
    ]
  };

  return (
    <div className="container mx-auto px-2 sm:px-4 py-4 sm:py-6">
      {/* Header */}
      <Card className="mb-6 sm:mb-8">
        <CardContent className="p-4 sm:p-6">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
            <div className="flex items-center space-x-3 sm:space-x-4">
              <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-3 sm:p-4 rounded-full">
                <Presentation className="text-white w-6 h-6 sm:w-8 sm:h-8" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-800">Panel del Tutor</h1>
                <p className="text-sm sm:text-base text-gray-600">
                  Prof. {user?.nombre} | {user?.puesto}
                </p>
                <p className="text-xs sm:text-sm text-gray-500">
                  Carrera: {user?.carrera}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2 sm:space-x-4">
              <Card className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
                <CardContent className="p-3 sm:p-4 text-center">
                  <div className="text-xl sm:text-2xl font-bold">{user?.cantidadEstudiantes ?? 0}</div>
                  <div className="text-xs sm:text-sm opacity-90">Estudiantes asignados</div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-orange-500 to-red-600 text-white">
                <CardContent className="p-3 sm:p-4 text-center">
                  <div className="text-xl sm:text-2xl font-bold">{permisosPendientes.length}</div>
                  <div className="text-xs sm:text-sm opacity-90">Permisos pendientes</div>
                </CardContent>
              </Card>
              <Button onClick={logout} variant="outline" size="sm" className="text-xs sm:text-sm">
                <LogOut className="w-4 h-4 sm:mr-2" />
                <span className="hidden sm:inline">Cerrar Sesión</span>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs Navigation */}
      <Tabs defaultValue="permisos" className="space-y-6 sm:space-y-8">
        <Card>
          <CardContent className="p-0">
            <TabsList className="grid w-full grid-cols-2 md:grid-cols-4">
              <TabsTrigger value="permisos" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm">
                <ClipboardList className="w-4 h-4" />
                <span className="hidden sm:inline">Gestión de</span> Permisos
                {permisosPendientes.length > 0 && (
                  <Badge variant="destructive" className="ml-1 sm:ml-2 text-xs">
                    {permisosPendientes.length}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="actividades" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm">
                <BookOpen className="w-4 h-4" />
                <span className="hidden sm:inline">Actividades</span>
                <span className="sm:hidden">Act.</span>
              </TabsTrigger>
              <TabsTrigger value="estudiantes" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm">
                <Users className="w-4 h-4" />
                <span className="hidden sm:inline">Mis</span> Estudiantes
              </TabsTrigger>
              <TabsTrigger value="reportes" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm">
                <BarChart3 className="w-4 h-4" />
                Reportes
              </TabsTrigger>
            </TabsList>
          </CardContent>
        </Card>

        {/* Gestión de Permisos Tab */}
        <TabsContent value="permisos">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
            {/* Solicitudes Pendientes */}
            <Card>
              <CardHeader>
                <div className="flex items-center space-x-3 sm:space-x-4">
                  <div className="bg-gradient-to-br from-orange-500 to-red-600 p-3 rounded-full">
                    <Clock className="text-white w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <CardTitle className="text-lg sm:text-xl">Solicitudes Pendientes</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                {message.text && (
                  <Alert variant={message.type === 'error' ? 'destructive' : 'default'} className="mb-4">
                    <AlertDescription className="text-sm">{message.text}</AlertDescription>
                  </Alert>
                )}
                
                <div className="space-y-4">
                  {permisosPendientes.length === 0 ? (
                    <div className="text-center py-6 sm:py-8">
                      <CheckCircle className="mx-auto h-10 w-10 sm:h-12 sm:w-12 text-green-300 mb-4" />
                      <h3 className="text-base sm:text-lg font-semibold text-gray-500 mb-2">No hay solicitudes pendientes</h3>
                      <p className="text-sm text-gray-400">Todas las solicitudes han sido procesadas</p>
                    </div>
                  ) : (
                    permisosPendientes.map((permiso) => (
                      <PermisoCard 
                        key={permiso.id} 
                        permiso={permiso} 
                        onGestionar={gestionarPermiso}
                        onModificar={(permiso) => setDialogModificar({ open: true, permiso })}
                        loading={loading}
                      />
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
            
            {/* Historial de Decisiones */}
            <Card>
              <CardHeader>
                <div className="flex items-center space-x-3 sm:space-x-4">
                  <div className="bg-gradient-to-br from-green-500 to-emerald-600 p-3 rounded-full">
                    <History className="text-white w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <CardTitle className="text-lg sm:text-xl">Historial de Decisiones</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 max-h-80 sm:max-h-96 overflow-y-auto">
                  {historialPermisos.length === 0 ? (
                    <div className="text-center py-6 sm:py-8">
                      <FileText className="mx-auto h-10 w-10 sm:h-12 sm:w-12 text-gray-300 mb-4" />
                      <h3 className="text-base sm:text-lg font-semibold text-gray-500 mb-2">Sin historial</h3>
                      <p className="text-sm text-gray-400">No hay permisos procesados aún</p>
                    </div>
                  ) : (
                    historialPermisos.map((permiso) => (
                      <PermisoCard 
                        key={permiso.id} 
                        permiso={permiso} 
                        showActions={false}
                        loading={loading}
                      />
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Actividades Tutoriales Tab */}
        <TabsContent value="actividades">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
            {/* Formulario de Nueva Actividad */}
            <Card>
              <CardHeader>
                <div className="flex items-center space-x-3 sm:space-x-4">
                  <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-3 rounded-full">
                    <Plus className="text-white w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <CardTitle className="text-lg sm:text-xl">Registrar Nueva Actividad</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <form onSubmit={registrarActividad} className="space-y-4">
                  {message.text && (
                    <Alert variant={message.type === 'error' ? 'destructive' : 'default'}>
                      <AlertDescription className="text-sm">{message.text}</AlertDescription>
                    </Alert>
                  )}
                  
                  <div className="space-y-2">
                    <Label htmlFor="tema" className="text-sm font-medium">Tema</Label>
                    <Select onValueChange={(value) => setActividadForm(prev => ({ ...prev, tema: value, actividad: '' }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccionar tema..." />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.keys(temasActividades).map(tema => (
                          <SelectItem key={tema} value={tema}>{tema}</SelectItem>
                        ))}
                        <SelectItem value="otro">Otro (personalizado)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {actividadForm.tema === 'otro' && (
                    <div className="space-y-2">
                      <Label htmlFor="temaCustom" className="text-sm font-medium">Tema personalizado</Label>
                      <Input
                        id="temaCustom"
                        value={actividadForm.temaCustom}
                        onChange={(e) => setActividadForm(prev => ({ ...prev, temaCustom: e.target.value }))}
                        placeholder="Ingresa el tema personalizado..."
                      />
                    </div>
                  )}

                  {actividadForm.tema && actividadForm.tema !== 'otro' && (
                    <div className="space-y-2">
                      <Label htmlFor="actividad" className="text-sm font-medium">Actividad</Label>
                      <Select onValueChange={(value) => setActividadForm(prev => ({ ...prev, actividad: value }))}>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccionar actividad..." />
                        </SelectTrigger>
                        <SelectContent>
                          {temasActividades[actividadForm.tema]?.map(actividad => (
                            <SelectItem key={actividad} value={actividad}>{actividad}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  {actividadForm.tema === 'otro' && (
                    <div className="space-y-2">
                      <Label htmlFor="actividadCustom" className="text-sm font-medium">Actividad personalizada</Label>
                      <Input
                        id="actividadCustom"
                        value={actividadForm.actividadCustom}
                        onChange={(e) => setActividadForm(prev => ({ ...prev, actividadCustom: e.target.value }))}
                        placeholder="Ingresa la actividad personalizada..."
                      />
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="fecha" className="text-sm font-medium">Fecha *</Label>
                    <Input
                      id="fecha"
                      type="date"
                      value={actividadForm.fecha}
                      onChange={(e) => setActividadForm(prev => ({ ...prev, fecha: e.target.value }))}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="objetivo" className="text-sm font-medium">Objetivo *</Label>
                    <Textarea
                      id="objetivo"
                      value={actividadForm.objetivo}
                      onChange={(e) => setActividadForm(prev => ({ ...prev, objetivo: e.target.value }))}
                      placeholder="Describe el objetivo de la actividad..."
                      rows={3}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="desarrollo" className="text-sm font-medium">Desarrollo *</Label>
                    <Textarea
                      id="desarrollo"
                      value={actividadForm.desarrollo}
                      onChange={(e) => setActividadForm(prev => ({ ...prev, desarrollo: e.target.value }))}
                      placeholder="Describe cómo se desarrolló la actividad..."
                      rows={4}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="observaciones" className="text-sm font-medium">Observaciones</Label>
                    <Textarea
                      id="observaciones"
                      value={actividadForm.observaciones}
                      onChange={(e) => setActividadForm(prev => ({ ...prev, observaciones: e.target.value }))}
                      placeholder="Observaciones adicionales (opcional)..."
                      rows={2}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="tipoTutoria" className="text-sm font-medium">Tipo de Tutoría *</Label>
                    <Select onValueChange={(value) => setActividadForm(prev => ({ ...prev, tipoTutoria: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccionar tipo..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="individual">Individual</SelectItem>
                        <SelectItem value="grupal">Grupal</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {actividadForm.tipoTutoria === 'individual' && (
                    <div className="space-y-2">
                      <Label htmlFor="asuntoIndividual" className="text-sm font-medium">Asunto de la tutoría individual *</Label>
                      <Input
                        id="asuntoIndividual"
                        value={actividadForm.asuntoIndividual}
                        onChange={(e) => setActividadForm(prev => ({ ...prev, asuntoIndividual: e.target.value }))}
                        placeholder="Describe el asunto tratado..."
                        required
                      />
                    </div>
                  )}

                  {actividadForm.tipoTutoria === 'grupal' && (
                    <div className="space-y-2">
                      <Label htmlFor="grupoGrupal" className="text-sm font-medium">Grupo *</Label>
                      <Select onValueChange={(value) => setActividadForm(prev => ({ ...prev, grupoGrupal: value }))}>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccionar grupo..." />
                        </SelectTrigger>
                        <SelectContent>
                          {gruposUnicos.map(grupo => (
                            <SelectItem key={grupo} value={grupo}>{grupo}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="periodoEscolar" className="text-sm font-medium">Período Escolar</Label>
                    <Input
                      id="periodoEscolar"
                      value={actividadForm.periodoEscolar}
                      onChange={(e) => setActividadForm(prev => ({ ...prev, periodoEscolar: e.target.value }))}
                      placeholder="Período escolar..."
                    />
                  </div>

                  <Button type="submit" disabled={loading} className="w-full">
                    {loading ? 'Registrando...' : 'Registrar Actividad'}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Lista de Actividades Registradas */}
            <Card>
              <CardHeader>
                <div className="flex items-center space-x-3 sm:space-x-4">
                  <div className="bg-gradient-to-br from-green-500 to-emerald-600 p-3 rounded-full">
                    <BookOpen className="text-white w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <CardTitle className="text-lg sm:text-xl">Actividades Registradas</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 max-h-80 sm:max-h-96 overflow-y-auto">
                  {actividades.length === 0 ? (
                    <div className="text-center py-6 sm:py-8">
                      <Calendar className="mx-auto h-10 w-10 sm:h-12 sm:w-12 text-gray-300 mb-4" />
                      <h3 className="text-base sm:text-lg font-semibold text-gray-500 mb-2">Sin actividades</h3>
                      <p className="text-sm text-gray-400">No hay actividades registradas aún</p>
                    </div>
                  ) : (
                    actividades.map((actividad) => (
                      <Card key={actividad.id} className="border-l-4 border-l-blue-500">
                        <CardContent className="p-3 sm:p-4">
                          <div className="space-y-2">
                            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                              <div className="min-w-0 flex-1">
                                <h4 className="font-semibold text-sm sm:text-base">{actividad.tema}</h4>
                                <p className="text-xs sm:text-sm text-gray-600">{actividad.actividad}</p>
                              </div>
                              <Badge variant={actividad.tipoTutoria === 'individual' ? 'outline' : 'default'} className="shrink-0">
                                {actividad.tipoTutoria}
                              </Badge>
                            </div>
                            
                            <div className="text-xs sm:text-sm text-gray-600 space-y-1">
                              <p><strong>Objetivo:</strong> {actividad.objetivo}</p>
                              <p><strong>Desarrollo:</strong> {actividad.desarrollo}</p>
                              {actividad.observaciones && (
                                <p><strong>Observaciones:</strong> {actividad.observaciones}</p>
                              )}
                            </div>
                            
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
                              <span>Fecha: {new Date(actividad.fecha).toLocaleDateString()}</span>
                              {actividad.tipoTutoria === 'individual' && actividad.asuntoIndividual && (
                                <span>Asunto: {actividad.asuntoIndividual}</span>
                              )}
                              {actividad.tipoTutoria === 'grupal' && actividad.grupoGrupal && (
                                <span>Grupo: {actividad.grupoGrupal}</span>
                              )}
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

        {/* Mis Estudiantes Tab */}
        <TabsContent value="estudiantes">
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <CardTitle className="text-lg sm:text-xl">Mis Estudiantes Asignados</CardTitle>
                  <CardDescription className="text-sm">Lista de estudiantes bajo tu tutoría</CardDescription>
                </div>
                <Button 
                  onClick={handleRenovarCuatrimestre} 
                  disabled={isRenewing}
                  variant="destructive"
                  size="sm"
                  className="text-xs sm:text-sm"
                >
                  {isRenewing ? 'Renovando...' : 'Renovar Cuatrimestre'}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {estudiantes.length === 0 ? (
                  <div className="col-span-full text-center py-6 sm:py-8">
                    <Users className="mx-auto h-10 w-10 sm:h-12 sm:w-12 text-gray-300 mb-4" />
                    <h3 className="text-base sm:text-lg font-semibold text-gray-500 mb-2">No hay estudiantes asignados</h3>
                    <p className="text-sm text-gray-400">Aún no tienes estudiantes bajo tu tutoría</p>
                  </div>
                ) : (
                  estudiantes.map((estudiante) => (
                    <Card key={estudiante.matricula}>
                      <CardContent className="p-3 sm:p-4">
                        <div className="space-y-2">
                          <h4 className="font-semibold text-sm sm:text-base">{estudiante.nombre} {estudiante.apellidos}</h4>
                          <p className="text-xs sm:text-sm text-gray-600">Matrícula: {estudiante.matricula}</p>
                          <p className="text-xs sm:text-sm text-gray-600">{estudiante.carrera}</p>
                          <p className="text-xs sm:text-sm text-gray-600">Cuatrimestre: {estudiante.cuatrimestre}</p>
                          <div className="flex items-center justify-between text-xs">
                            <span>Permisos: {estudiante.permisosUsados}/{estudiante.permisosTotal}</span>
                            <Badge variant={estudiante.permisosRestantes > 2 ? 'default' : 'destructive'}>
                              {estudiante.permisosRestantes} restantes
                            </Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Reportes Tab */}
        <TabsContent value="reportes">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg sm:text-xl">Reportes y Estadísticas</CardTitle>
              <CardDescription className="text-sm">Resumen de actividades y gestión de permisos</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6 sm:mb-8">
                <Card className="bg-blue-50 border-blue-200">
                  <CardContent className="p-3 sm:p-4 text-center">
                    <div className="text-xl sm:text-2xl font-bold text-blue-700">{user?.cantidadEstudiantes ?? 0}</div>
                    <div className="text-xs sm:text-sm text-blue-600">Estudiantes Asignados</div>
                  </CardContent>
                </Card>
                <Card className="bg-green-50 border-green-200">
                  <CardContent className="p-3 sm:p-4 text-center">
                    <div className="text-xl sm:text-2xl font-bold text-green-700">{actividades.length}</div>
                    <div className="text-xs sm:text-sm text-green-600">Actividades Registradas</div>
                  </CardContent>
                </Card>
                <Card className="bg-orange-50 border-orange-200">
                  <CardContent className="p-3 sm:p-4 text-center">
                    <div className="text-xl sm:text-2xl font-bold text-orange-700">{permisosPendientes.length}</div>
                    <div className="text-xs sm:text-sm text-orange-600">Permisos Pendientes</div>
                  </CardContent>
                </Card>
                <Card className="bg-purple-50 border-purple-200">
                  <CardContent className="p-3 sm:p-4 text-center">
                    <div className="text-xl sm:text-2xl font-bold text-purple-700">{historialPermisos.length}</div>
                    <div className="text-xs sm:text-sm text-purple-600">Permisos Gestionados</div>
                  </CardContent>
                </Card>
              </div>
              
              <div>
                <h3 className="text-base sm:text-lg font-semibold mb-4">Funciones Adicionales</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" className="h-auto p-4 flex flex-col items-center space-y-2">
                        <MoreVertical className="w-5 h-5 sm:w-6 sm:h-6" />
                        <span className="text-sm sm:text-base">Exportar Reporte</span>
                        <span className="text-xs text-gray-500">PDF, Excel, etc.</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuLabel>Formatos de Exportación</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={generarReportePDF} disabled={loading}>
                        <Download className="w-4 h-4 mr-2" />
                        Exportar como PDF
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={generarReporteExcel} disabled={loading}>
                        <FileSpreadsheet className="w-4 h-4 mr-2" />
                        Exportar como Excel (.xlsx)
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                  <Button 
                    variant="outline" 
                    className="h-auto p-4 flex flex-col items-center space-y-2"
                    onClick={() => setDialogListaAsistencia(true)}
                    disabled={loading}
                  >
                    <Printer className="w-5 h-5 sm:w-6 sm:h-6" />
                    <span className="text-sm sm:text-base">Lista de Asistencia</span>
                    <span className="text-xs text-gray-500">Generar lista para actividades grupales</span>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Diálogo para Modificación de Permiso */}
      <Dialog open={dialogModificar.open} onOpenChange={(open) => setDialogModificar({ open, permiso: open ? dialogModificar.permiso : null })}>
        <DialogContent className="sm:max-w-[425px] mx-4">
          <DialogHeader>
            <DialogTitle>Solicitar Modificación</DialogTitle>
            <DialogDescription>
              Proporciona un comentario explicando qué debe modificar el estudiante en su solicitud.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="comentario">Comentario de modificación</Label>
              <Textarea
                id="comentario"
                placeholder="Explica qué debe corregir o modificar el estudiante..."
                value={comentarioModificacion}
                onChange={(e) => setComentarioModificacion(e.target.value)}
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => {
                setDialogModificar({ open: false, permiso: null });
                setComentarioModificacion('');
              }}
            >
              Cancelar
            </Button>
            <Button 
              type="button" 
              onClick={handleModificarPermiso}
              disabled={!comentarioModificacion.trim()}
            >
              Enviar Modificación
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Diálogo para la Lista de Asistencia */}
      <Dialog open={dialogListaAsistencia} onOpenChange={setDialogListaAsistencia}>
        <DialogContent className="sm:max-w-[425px] mx-4">
          <DialogHeader>
            <DialogTitle>Generar Lista de Asistencia</DialogTitle>
            <DialogDescription>
              Selecciona los filtros para generar la lista de asistencia.
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="grupo-select">Grupo</Label>
              <Select onValueChange={setGrupoSeleccionado} value={grupoSeleccionado}>
                <SelectTrigger id="grupo-select">
                  <SelectValue placeholder="Seleccionar grupo..." />
                </SelectTrigger>
                <SelectContent>
                  {gruposUnicos.length > 0 ? (
                    gruposUnicos.map(grupo => (
                      <SelectItem key={grupo} value={grupo}>
                        {grupo}
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem disabled value="no-groups">No hay grupos disponibles</SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="plan-select">Plan (Opcional)</Label>
              <Select onValueChange={setPlanSeleccionado} value={planSeleccionado}>
                <SelectTrigger id="plan-select">
                  <SelectValue placeholder="Todos los planes" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos los planes</SelectItem>
                  {planesUnicos.map(plan => (
                    <SelectItem key={plan} value={plan}>
                      {plan}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogListaAsistencia(false)}>
              Cancelar
            </Button>
            <Button 
              onClick={() => generarListaAsistencia(grupoSeleccionado, planSeleccionado)}
              disabled={!grupoSeleccionado || loading}
            >
              {loading ? 'Generando...' : 'Generar PDF'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TutorDashboard;