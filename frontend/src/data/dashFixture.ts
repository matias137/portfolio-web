export type DashVistaTab = 'todas' | 'archivo' | 'mis_novedades' | 'menciones';

export type DashCategoriaKey =
  | 'BAJA_DIAGRAMA'
  | 'REPARACION'
  | 'CERTIFICACION_UNIDAD'
  | 'EXAMEN_CHOFER'
  | 'ESTADO_DEMORA';

export type DashTipoNovedadCode = 'LIBRES' | DashCategoriaKey;

export type DashServicioDrop = 'CM' | 'EURO' | 'MET' | 'LIVIANO' | 'PP' | 'TDS';

export interface DashTerminalItem {
  codigo: string;
  bg: string;
  text: string;
}

export interface DashTipoNovedadItem {
  codigo: DashTipoNovedadCode;
  titulo: string;
  bgHex: string;
  textHex: string;
  requiereFecha: boolean;
}

export interface DashNovedad {
  id: string;
  tipo_novedad: DashTipoNovedadCode;
  nom: string;
  tractor: string;
  n_ute: string;
  srv: string;
  cisternado?: string;
  terminal: string;
  fecha_objetivo: string | null;
  detalle: string;
  resuelto: boolean;
  creador: string;
  timestamp: string; // HH:mm dd/mm
  menciones: string[];
}

export interface DashFlotaItem {
  id: string;
  nom: string;
  tractor: string;
  n_ute: string;
  srv: string;
  cisternado: string;
}

export interface DashRetornoItem {
  id: string;
  nom: string;
  tractor: string;
  retorna_cuando: 'AYER' | 'HOY' | 'MANANA';
  codigo_ayer: string;
  codigo_hoy: string;
  codigo_manana: string;
  estado_capacitacion: 'CRÍTICA' | 'ALTA' | 'MEDIA' | 'AL DÍA';
}

export const DASH_TERMINALES: DashTerminalItem[] = [
  { codigo: 'DOCK SUD', bg: '#DD7E6B', text: '#000000' },
  { codigo: 'TVM', bg: '#38BDF8', text: '#000000' },
  { codigo: 'TPH', bg: '#FBBF24', text: '#000000' },
  { codigo: 'TLC', bg: '#A78BFA', text: '#000000' },
];

export const DASH_SERVICIOS_CONFIG: Record<string, { bg: string; text: string }> = {
  LIVIANO: { bg: '#06B6D4', text: '#FFFFFF' },
  LIV: { bg: '#06B6D4', text: '#FFFFFF' },
  METANOL: { bg: '#EC4899', text: '#FFFFFF' },
  MET: { bg: '#EC4899', text: '#FFFFFF' },
  ABAST: { bg: '#F59E0B', text: '#FFFFFF' },
  GLP: { bg: '#8B5CF6', text: '#FFFFFF' },
  CAMPO: { bg: '#10B981', text: '#FFFFFF' },
  GRALES: { bg: '#3B82F6', text: '#FFFFFF' },
  'PASIVO EN BASE': { bg: '#64748B', text: '#FFFFFF' },
  SOCIO: { bg: '#6366F1', text: '#FFFFFF' },
  TDS: { bg: '#10B981', text: '#FFFFFF' },
  CM: { bg: '#3B82F6', text: '#FFFFFF' },
  PP: { bg: '#8B5CF6', text: '#FFFFFF' },
  EURO: { bg: '#F59E0B', text: '#FFFFFF' },
  YPF: { bg: '#2563EB', text: '#FFFFFF' },
};

export const DASH_SERVICIOS_OPCIONES = [
  'LIVIANO',
  'METANOL',
  'ABAST',
  'GLP',
  'CAMPO',
  'GRALES',
  'PASIVO EN BASE',
] as const;

export function obtenerColorServicioDash(srvRaw?: string | null): { bg: string; text: string } {
  const srv = (srvRaw || '').trim().toUpperCase();
  if (DASH_SERVICIOS_CONFIG[srv]) return DASH_SERVICIOS_CONFIG[srv];
  if (srv.includes('LIV')) return DASH_SERVICIOS_CONFIG.LIVIANO;
  if (srv.includes('MET')) return DASH_SERVICIOS_CONFIG.METANOL;
  if (srv.includes('GLP')) return DASH_SERVICIOS_CONFIG.GLP;
  if (srv.includes('ABAST')) return DASH_SERVICIOS_CONFIG.ABAST;
  if (srv.includes('CAMP')) return DASH_SERVICIOS_CONFIG.CAMPO;
  if (srv.includes('GRAL')) return DASH_SERVICIOS_CONFIG.GRALES;
  if (srv.includes('PASIV')) return DASH_SERVICIOS_CONFIG['PASIVO EN BASE'];
  return { bg: '#475569', text: '#FFFFFF' };
}

export const DASH_TIPOS_NOVEDAD: DashTipoNovedadItem[] = [
  { codigo: 'LIBRES', titulo: 'Libres', bgHex: '#00FFFF', textHex: '#020617', requiereFecha: false },
  { codigo: 'CERTIFICACION_UNIDAD', titulo: 'Certificación de unidad', bgHex: '#FFAE42', textHex: '#020617', requiereFecha: true },
  { codigo: 'REPARACION', titulo: 'Reparaciones requeridas', bgHex: '#6366F1', textHex: '#FFFFFF', requiereFecha: false },
  { codigo: 'BAJA_DIAGRAMA', titulo: 'Baja / Término de diagrama', bgHex: '#EF4444', textHex: '#FFFFFF', requiereFecha: true },
  { codigo: 'ESTADO_DEMORA', titulo: 'Estado / Demora', bgHex: '#D28976', textHex: '#FFFFFF', requiereFecha: false },
  { codigo: 'EXAMEN_CHOFER', titulo: 'Exámenes / Vencimientos', bgHex: '#10B981', textHex: '#FFFFFF', requiereFecha: true },
];

export const DASH_CATEGORIAS_ORDER: Array<{
  key: DashCategoriaKey;
  titulo: string;
  accent: string;
  cls: string;
}> = [
  { key: 'BAJA_DIAGRAMA', titulo: 'BAJA / TÉRMINO DE DIAGRAMA', accent: '#ef4444', cls: 'cat-baja' },
  { key: 'REPARACION', titulo: 'REPARACIONES REQUERIDAS', accent: '#6366f1', cls: 'cat-rep' },
  { key: 'CERTIFICACION_UNIDAD', titulo: 'CERTIFICACIONES DE UNIDAD', accent: '#fb923c', cls: 'cat-cert' },
  { key: 'EXAMEN_CHOFER', titulo: 'EXÁMENES / VENCIMIENTOS', accent: '#10b981', cls: 'cat-exam' },
  { key: 'ESTADO_DEMORA', titulo: 'ESTADO / DEMORA', accent: '#D28976', cls: 'cat-demora' },
];

export const DASH_DROP_ZONES: Array<{
  id: DashServicioDrop;
  label: string;
  desc: string;
  cls: string;
}> = [
  { id: 'CM', label: 'CAMPO', desc: 'Asignación a Campo / Yacimientos', cls: 'zone-cm' },
  { id: 'EURO', label: 'DOCK SUD / EURO', desc: 'Logística de Combustible Euro', cls: 'zone-euro' },
  { id: 'MET', label: 'METANOL', desc: 'Carga y Despacho Metanol', cls: 'zone-met' },
  { id: 'LIVIANO', label: 'UTE / LIVIANO', desc: 'Unidades de Flota Liviana', cls: 'zone-liviano' },
  { id: 'PP', label: 'PRODUCTOS PRIMARIOS', desc: 'Distribución Primaria de Cargas', cls: 'zone-pp' },
  { id: 'TDS', label: 'TERMINAL DOCK SUD', desc: 'Operativa en Terminal Dock Sud', cls: 'zone-tds' },
];

export const DASH_USUARIOS = ['OPERADOR', 'COORD', 'TALLER', 'DESPACHO', 'SEGURIDAD', 'LOGISTICA'] as const;

export const INITIAL_DASH_FLOTA: DashFlotaItem[] = [
  { id: 'f1', nom: 'MARTÍN PEREYRA', tractor: 'AE 412 KM', n_ute: '412', srv: 'CAMPO', cisternado: '37.000 L' },
  { id: 'f2', nom: 'DIEGO SALVATIERRA', tractor: 'AD 248 RT', n_ute: '248', srv: 'PP', cisternado: '36.000 L' },
  { id: 'f3', nom: 'ALEJANDRO MONTIEL', tractor: 'AE 305 PL', n_ute: '305', srv: 'LIVIANO', cisternado: '35.000 L' },
  { id: 'f4', nom: 'MAURO CABRERA', tractor: 'AF 519 WQ', n_ute: '519', srv: 'METANOL', cisternado: '40.000 L' },
  { id: 'f5', nom: 'HÉCTOR VILLALBA', tractor: 'AC 634 BM', n_ute: '634', srv: 'GLP', cisternado: '42.000 L' },
  { id: 'f6', nom: 'EMANUEL TORRES', tractor: 'AG 711 NP', n_ute: '711', srv: 'CAMPO', cisternado: '37.000 L' },
  { id: 'f7', nom: 'FACUNDO GÓMEZ', tractor: 'AF 822 KQ', n_ute: '822', srv: 'LIVIANO', cisternado: '35.000 L' },
  { id: 'f8', nom: 'CRISTIAN ALVARADO', tractor: 'AE 904 DX', n_ute: '904', srv: 'ABAST', cisternado: '38.000 L' },
  { id: 'f9', nom: 'NICOLÁS PERALTA', tractor: 'AD 156 HG', n_ute: '156', srv: 'GRALES', cisternado: '36.000 L' },
  { id: 'f10', nom: 'JAVIER MORENO', tractor: 'AG 340 ZF', n_ute: '340', srv: 'METANOL', cisternado: '40.000 L' },
];

export const INITIAL_DASH_RETORNOS: DashRetornoItem[] = [
  {
    id: 'r1',
    nom: 'RAMIRO SOSA',
    tractor: 'AG 118 KD',
    retorna_cuando: 'AYER',
    codigo_ayer: '1',
    codigo_hoy: '2',
    codigo_manana: '3',
    estado_capacitacion: 'AL DÍA',
  },
  {
    id: 'r2',
    nom: 'FABIÁN CONTRERAS',
    tractor: 'AE 604 LR',
    retorna_cuando: 'AYER',
    codigo_ayer: '1',
    codigo_hoy: '2',
    codigo_manana: '3',
    estado_capacitacion: 'MEDIA',
  },
  {
    id: 'r3',
    nom: 'GABRIEL FERREYRA',
    tractor: 'AC 624 VN',
    retorna_cuando: 'HOY',
    codigo_ayer: 'F',
    codigo_hoy: '1',
    codigo_manana: '2',
    estado_capacitacion: 'ALTA',
  },
  {
    id: 'r4',
    nom: 'MARCELO PAZ',
    tractor: 'AD 742 PN',
    retorna_cuando: 'HOY',
    codigo_ayer: 'FSF',
    codigo_hoy: '1',
    codigo_manana: '2',
    estado_capacitacion: 'CRÍTICA',
  },
  {
    id: 'r5',
    nom: 'ESTEBAN ROJAS',
    tractor: 'AF 309 MV',
    retorna_cuando: 'HOY',
    codigo_ayer: 'V',
    codigo_hoy: '1',
    codigo_manana: '2',
    estado_capacitacion: 'AL DÍA',
  },
  {
    id: 'r6',
    nom: 'LUCAS QUIROGA',
    tractor: 'AD 809 RT',
    retorna_cuando: 'MANANA',
    codigo_ayer: 'E',
    codigo_hoy: 'E',
    codigo_manana: '1',
    estado_capacitacion: 'CRÍTICA',
  },
  {
    id: 'r7',
    nom: 'DIEGO SALVATIERRA',
    tractor: 'AE 718 HR',
    retorna_cuando: 'MANANA',
    codigo_ayer: 'V',
    codigo_hoy: 'VSF',
    codigo_manana: '1',
    estado_capacitacion: 'MEDIA',
  },
];

export const INITIAL_DASH_NOVEDADES: DashNovedad[] = [
  // ===== LIBRES (Cyan #00FFFF, arrancan todas colapsadas en 124px como en producción) =====
  {
    id: 'lib-412',
    tipo_novedad: 'LIBRES',
    nom: 'FRANCO GIMÉNEZ',
    tractor: 'AE 412 KM',
    n_ute: '412',
    srv: 'CAMPO',
    cisternado: '37.000 L',
    terminal: 'DOCK SUD',
    fecha_objetivo: null,
    detalle: 'Disponible tras descarga completa. Cisterna habilitada para despacho inmediato.',
    resuelto: false,
    creador: 'OPERADOR',
    timestamp: '16:15 06/12',
    menciones: ['DESPACHO'],
  },
  {
    id: 'lib-248',
    tipo_novedad: 'LIBRES',
    nom: 'DIEGO SALVATIERRA',
    tractor: 'AD 248 RT',
    n_ute: '248',
    srv: 'PP',
    cisternado: '36.000 L',
    terminal: 'TVM',
    fecha_objetivo: null,
    detalle: '',
    resuelto: false,
    creador: 'COORD',
    timestamp: '16:40 06/12',
    menciones: [],
  },
  {
    id: 'lib-305',
    tipo_novedad: 'LIBRES',
    nom: 'ALEJANDRO MONTIEL',
    tractor: 'AE 305 PL',
    n_ute: '305',
    srv: 'LIVIANO',
    cisternado: '35.000 L',
    terminal: 'TPH',
    fecha_objetivo: null,
    detalle: 'Purgado y control de precintos completo.',
    resuelto: false,
    creador: 'OPERADOR',
    timestamp: '16:52 06/12',
    menciones: ['OPERADOR'],
  },
  {
    id: 'lib-519',
    tipo_novedad: 'LIBRES',
    nom: 'MAURO CABRERA',
    tractor: 'AF 519 WQ',
    n_ute: '519',
    srv: 'METANOL',
    cisternado: '40.000 L',
    terminal: '',
    fecha_objetivo: null,
    detalle: '',
    resuelto: false,
    creador: 'DESPACHO',
    timestamp: '17:05 06/12',
    menciones: [],
  },
  {
    id: 'lib-634',
    tipo_novedad: 'LIBRES',
    nom: 'HÉCTOR VILLALBA',
    tractor: 'AC 634 BM',
    n_ute: '634',
    srv: 'GLP',
    cisternado: '42.000 L',
    terminal: 'TLC',
    fecha_objetivo: null,
    detalle: '',
    resuelto: false,
    creador: 'COORD',
    timestamp: '17:18 06/12',
    menciones: [],
  },

  // ===== BAJA / TÉRMINO DE DIAGRAMA (4 tarjetas para scroll visible) =====
  {
    id: 'baja-1',
    tipo_novedad: 'BAJA_DIAGRAMA',
    nom: 'SERGIO MEDINA',
    tractor: 'AG 251 DQ',
    n_ute: '251',
    srv: 'YPF',
    terminal: '',
    fecha_objetivo: '2026-12-08',
    detalle: 'Alcanza día 23 de diagrama continuo. Bajar a franco obligatorio al cerrar viaje actual.',
    resuelto: false,
    creador: 'OPERADOR',
    timestamp: '14:20 06/12',
    menciones: ['COORD'],
  },
  {
    id: 'baja-2',
    tipo_novedad: 'BAJA_DIAGRAMA',
    nom: 'MARTÍN PEREYRA',
    tractor: 'AE 412 KM',
    n_ute: '412',
    srv: 'CAMPO',
    terminal: '',
    fecha_objetivo: '2026-12-09',
    detalle: 'Cierra ciclo de 21 días el miércoles. Prever relevo en base Neuquén.',
    resuelto: false,
    creador: 'DESPACHO',
    timestamp: '15:05 06/12',
    menciones: ['OPERADOR'],
  },
  {
    id: 'baja-3',
    tipo_novedad: 'BAJA_DIAGRAMA',
    nom: 'CARLOS MENDOZA',
    tractor: 'AE 714 CP',
    n_ute: '714',
    srv: 'METANOL',
    terminal: '',
    fecha_objetivo: '2026-12-10',
    detalle: 'Finaliza rotación 18×4; solicita bajar en terminal TVM al descargar.',
    resuelto: false,
    creador: 'OPERADOR',
    timestamp: '15:48 06/12',
    menciones: [],
  },
  {
    id: 'baja-4',
    tipo_novedad: 'BAJA_DIAGRAMA',
    nom: 'NAHUEL BUSTOS',
    tractor: 'AF 388 KT',
    n_ute: '388',
    srv: 'LIVIANO',
    terminal: '',
    fecha_objetivo: '2026-12-11',
    detalle: 'Baja programada por inicio de período de vacaciones aprobadas.',
    resuelto: false,
    creador: 'COORD',
    timestamp: '16:30 06/12',
    menciones: ['DESPACHO'],
  },

  // ===== REPARACIONES REQUERIDAS (4 tarjetas para scroll visible) =====
  {
    id: 'rep-1',
    tipo_novedad: 'REPARACION',
    nom: 'JUAN DOMÍNGUEZ',
    tractor: 'AC 408 VN',
    n_ute: '408',
    srv: 'GLP',
    terminal: '',
    fecha_objetivo: null,
    detalle: 'Pérdida leve en válvula de descarga eje trasero. Ingresa a Taller Box 42.',
    resuelto: false,
    creador: 'OPERADOR',
    timestamp: '13:10 06/12',
    menciones: ['TALLER'],
  },
  {
    id: 'rep-2',
    tipo_novedad: 'REPARACION',
    nom: 'CLAUDIO SÁNCHEZ',
    tractor: 'AD 612 TR',
    n_ute: '612',
    srv: 'CAMPO',
    terminal: '',
    fecha_objetivo: null,
    detalle: 'Falla sensor ABS rueda delantera derecha. Diagnóstico eléctrico pendiente.',
    resuelto: false,
    creador: 'TALLER',
    timestamp: '14:45 06/12',
    menciones: ['OPERADOR'],
  },
  {
    id: 'rep-3',
    tipo_novedad: 'REPARACION',
    nom: 'PABLO HERRERA',
    tractor: 'AF 279 LP',
    n_ute: '279',
    srv: 'GRALES',
    terminal: '',
    fecha_objetivo: null,
    detalle: 'Cambio de correa de alternador y control de presión neumática de suspensión.',
    resuelto: false,
    creador: 'DESPACHO',
    timestamp: '15:30 06/12',
    menciones: ['TALLER'],
  },
  {
    id: 'rep-4',
    tipo_novedad: 'REPARACION',
    nom: 'RODRIGO LUNA',
    tractor: 'AE 531 MN',
    n_ute: '531',
    srv: 'ABAST',
    terminal: '',
    fecha_objetivo: null,
    detalle: 'Revisión de precinto electrónico y luminaria perimetral de cisterna.',
    resuelto: false,
    creador: 'OPERADOR',
    timestamp: '16:55 06/12',
    menciones: [],
  },

  // ===== CERTIFICACIONES DE UNIDAD (3 tarjetas) =====
  {
    id: 'cert-1',
    tipo_novedad: 'CERTIFICACION_UNIDAD',
    nom: 'GONZALO RÍOS',
    tractor: 'AD 319 CK',
    n_ute: '319',
    srv: 'LIVIANO',
    terminal: '',
    fecha_objetivo: '2026-12-12',
    detalle: '[VTV / MASS]\n\nTurno confirmado 08:30 en planta verificadora. Llevar certificado anterior.',
    resuelto: false,
    creador: 'OPERADOR',
    timestamp: '11:25 06/12',
    menciones: ['SEGURIDAD'],
  },
  {
    id: 'cert-2',
    tipo_novedad: 'CERTIFICACION_UNIDAD',
    nom: 'EDUARDO VERA',
    tractor: 'AD 809 RT',
    n_ute: '809',
    srv: 'METANOL',
    terminal: '',
    fecha_objetivo: '2026-12-07',
    detalle: '[VTV]\n\nVTV tractor vencida. Re-inspección luego de ajuste de válvulas de freno.',
    resuelto: false,
    creador: 'COORD',
    timestamp: '12:50 06/12',
    menciones: ['TALLER', 'OPERADOR'],
  },
  {
    id: 'cert-3',
    tipo_novedad: 'CERTIFICACION_UNIDAD',
    nom: 'MATÍAS SERRANO',
    tractor: 'AF 193 PL',
    n_ute: '193',
    srv: 'CAMPO',
    terminal: '',
    fecha_objetivo: '2026-12-15',
    detalle: '[MASS]\n\nControl anual de estanqueidad y medición de espesores de cisterna.',
    resuelto: false,
    creador: 'SEGURIDAD',
    timestamp: '16:05 06/12',
    menciones: [],
  },

  // ===== EXÁMENES / VENCIMIENTOS (3 tarjetas) =====
  {
    id: 'exam-1',
    tipo_novedad: 'EXAMEN_CHOFER',
    nom: 'LUCAS QUIROGA',
    tractor: 'AD 809 RT',
    n_ute: '809',
    srv: 'METANOL',
    terminal: '',
    fecha_objetivo: '2026-12-07',
    detalle: 'Licencia Nacional vencida (-4d). Turno renovación 09:00 previo a reincorporación.',
    resuelto: false,
    creador: 'OPERADOR',
    timestamp: '10:15 06/12',
    menciones: ['SEGURIDAD'],
  },
  {
    id: 'exam-2',
    tipo_novedad: 'EXAMEN_CHOFER',
    nom: 'DAMIÁN OCAMPO',
    tractor: 'AG 455 RT',
    n_ute: '455',
    srv: 'YPF',
    terminal: '',
    fecha_objetivo: '2026-12-14',
    detalle: 'Psicofísico anual y examen periódico programados en clínica laboral.',
    resuelto: false,
    creador: 'SEGURIDAD',
    timestamp: '13:40 06/12',
    menciones: [],
  },
  {
    id: 'exam-3',
    tipo_novedad: 'EXAMEN_CHOFER',
    nom: 'OSCAR GALLARDO',
    tractor: 'AC 624 VN',
    n_ute: '624',
    srv: 'GLP',
    terminal: '',
    fecha_objetivo: '2026-12-18',
    detalle: 'Actualización habilitación Cargas Peligrosas y módulo Humand GLP.',
    resuelto: false,
    creador: 'COORD',
    timestamp: '16:10 06/12',
    menciones: ['OPERADOR'],
  },

  // ===== ESTADO / DEMORA (3 tarjetas) =====
  {
    id: 'dem-1',
    tipo_novedad: 'ESTADO_DEMORA',
    nom: 'ROBERTO BENÍTEZ',
    tractor: 'AF 193 PL',
    n_ute: '193',
    srv: 'LIVIANO',
    terminal: '',
    fecha_objetivo: null,
    detalle: 'Demora operativa en boca de carga Dock Sud (~90 min por cola de cisternas).',
    resuelto: false,
    creador: 'DESPACHO',
    timestamp: '15:12 06/12',
    menciones: ['OPERADOR'],
  },
  {
    id: 'dem-2',
    tipo_novedad: 'ESTADO_DEMORA',
    nom: 'LEANDRO ACUÑA',
    tractor: 'AG 702 BV',
    n_ute: '702',
    srv: 'CAMPO',
    terminal: '',
    fecha_objetivo: null,
    detalle: 'En espera de hoja de ruta y habilitación de ingreso a yacimiento.',
    resuelto: false,
    creador: 'OPERADOR',
    timestamp: '16:22 06/12',
    menciones: [],
  },
  {
    id: 'dem-3',
    tipo_novedad: 'ESTADO_DEMORA',
    nom: 'VÍCTOR PALACIOS',
    tractor: 'AE 215 DF',
    n_ute: '215',
    srv: 'ABAST',
    terminal: '',
    fecha_objetivo: null,
    detalle: 'Retraso por alerta de viento fuerte en tramo ruta provincial.',
    resuelto: false,
    creador: 'DESPACHO',
    timestamp: '17:02 06/12',
    menciones: [],
  },

  // ===== ARCHIVO (Novedades ya resueltas para que la pestaña Archivo funcione desde el inicio) =====
  {
    id: 'arch-1',
    tipo_novedad: 'LIBRES',
    nom: 'EZEQUIEL CORONEL',
    tractor: 'AF 901 TR',
    n_ute: '901',
    srv: 'CM',
    cisternado: '37.000 L',
    terminal: 'DOCK SUD',
    fecha_objetivo: null,
    detalle: 'Asignado a Campo desde Service Drop Overlay.',
    resuelto: true,
    creador: 'OPERADOR',
    timestamp: '11:40 06/12',
    menciones: [],
  },
  {
    id: 'arch-2',
    tipo_novedad: 'REPARACION',
    nom: 'IGNACIO MEDRANO',
    tractor: 'AD 477 LK',
    n_ute: '477',
    srv: 'LIVIANO',
    terminal: '',
    fecha_objetivo: null,
    detalle: 'Purga de circuito neumático completada en Box 43. Unidad liberada.',
    resuelto: true,
    creador: 'TALLER',
    timestamp: '10:05 06/12',
    menciones: ['OPERADOR'],
  },
];

export function formatDashObjetivo(fechaRaw?: string | null): string {
  if (!fechaRaw) return '';
  const clean = String(fechaRaw).split('T')[0].trim();
  const parts = clean.split('-');
  if (parts.length === 3) return `${parts[2]}/${parts[1]}`;
  return clean;
}

export function formatearPatenteDash(patenteRaw?: string | null): string {
  if (!patenteRaw) return '';
  const clean = patenteRaw.trim().toUpperCase();
  const stripped = clean.replace(/[\s\-_.]/g, '');
  if (/^[A-Z]{2}\d{3}[A-Z]{2}$/.test(stripped)) {
    return stripped.replace(/^([A-Z]{2})(\d{3})([A-Z]{2})$/, '$1 $2 $3');
  }
  if (/^[A-Z]{3}\d{3}$/.test(stripped)) {
    return stripped.replace(/^([A-Z]{3})(\d{3})$/, '$1 $2');
  }
  return clean;
}

export function getInsigniaDiagramaClass(code?: string): string {
  const raw = String(code || '-').trim().toUpperCase();
  if (!raw || raw === '-' || raw === '0') return 'is-empty';
  const base = raw.includes('+') ? raw.split('+')[0].trim() : raw;
  if (base === 'FSF' || base.startsWith('FSF')) return 'is-fsf';
  if (['F', 'FRANCO', 'RPT'].includes(base) || base.startsWith('F')) return 'is-f';
  if (base === 'VSF' || base.startsWith('VSF')) return 'is-vsf';
  if (['V', 'VACACIONES'].includes(base) || base.startsWith('V')) return 'is-v';
  if (base === 'ART') return 'is-art';
  if (base === 'IND' || base === 'IIND' || base.startsWith('IND')) return 'is-ind';
  if (base === 'S' || base.startsWith('SUSP')) return 'is-s';
  if (base === 'A' || base.includes('AUSENTE')) return 'is-a';
  if (base === 'E' || base.startsWith('MED') || base === 'LIC') return 'is-e';
  const num = parseInt(base, 10);
  if (!Number.isNaN(num)) {
    if (num >= 22) return 'is-fatiga-crit';
    if (num >= 18) return 'is-fatiga-warn';
  }
  return 'is-act';
}
