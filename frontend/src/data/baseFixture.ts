// ============================================================================
// BASE — Fixture 1:1 de Producción (base/frontend/src) para /caso/base
// Replica exactamente los tipos, helpers de cardStatusMeta.ts y todos los
// estados operativos de /coordinacion, /taller y /qr sin llamadas al backend.
// ============================================================================

export type BaseEstadoBox = 'adentro' | 'afuera';
export type BaseUbicacionActualEstado = 'TRABAJANDO' | 'RESERVADO' | 'FINALIZADO' | 'INTERRUMPIDO';
export type BaseProcesoTimelineStatus = 'TERMINADO' | 'INTERRUMPIDO' | 'EN_CURSO' | 'PREASIGNADO';
export type BaseInterventionAccent = 'amber' | 'emerald' | 'sky' | 'danger' | 'neutral';
export type BaseTimestampTone = 'success' | 'primary' | 'warning' | 'danger' | 'neutral';

export interface BaseProcesoNota {
  id: string;
  texto: string;
  usuario_id: string | null;
  usuario: string | null;
  location: string | null;
  timestamp: string;
}

export interface BaseCircuitoTimelineStep {
  proceso_id: string;
  zone_id: string;
  zone_name: string;
  status: BaseProcesoTimelineStatus;
  box_name?: string | null;
  encargado_nombre?: string | null;
  cerrado_por_coordinacion?: boolean;
}

export interface BaseSiguienteDestino {
  proceso_id: string;
  zone_id: string;
  zone_name: string;
}

export interface BaseZoneAsignacionItem {
  intervencion_id: string;
  proceso_id: string;
  encargado_id: string;
  encargado_nombre: string;
  estado: 'PENDIENTE' | 'INICIADO' | 'TERMINADO';
  es_titular_box: boolean;
  termino_at?: string | null;
}

export interface BasePlaneacionCard {
  proceso_id: string;
  hold_id?: string | null;
  circuito_id: string;
  n_ute: string;
  tractor_plate: string;
  semi_plate: string;
  tractor_n: string | null;
  semi_n: string | null;
  zone_id: string;
  zone_name: string;
  box_id: string | null;
  box_name: string;
  estado: BaseEstadoBox | null;
  etapa_ciclo?: 'ACTIVO' | 'PLANIFICADO_HOLD';
  created_at?: string | null;
  llegada_at?: string | null;
  inicio_at?: string | null;
  salida_at?: string | null;
  usuarios_ids?: string[];
  usuarios_nombres: string[];
  encargado_id?: string | null;
  encargado_nombre?: string | null;
  salio_con_pendientes?: boolean;
  asignaciones_zona?: BaseZoneAsignacionItem[];
  notes: BaseProcesoNota[];
  notes_count: number;
  nota_planificacion?: string | null;
  salida_previa_at?: string | null;
  salida_origen_zone?: string | null;
  salida_origen_box?: string | null;
  ubicacion_actual_zone?: string | null;
  ubicacion_actual_box?: string | null;
  ubicacion_actual_at?: string | null;
  ubicacion_actual_estado?: BaseUbicacionActualEstado | null;
  ubicacion_interrumpida?: boolean;
  en_proceso_activo?: boolean;
  liberado_circuito?: boolean;
  entrega_en_camino?: boolean;
  entregado_at?: string | null;
  entregado_por_nombre?: string | null;
  entregado_desde_zone_name?: string | null;
  entregado_destino_zone_name?: string | null;
  siguiente_destino?: BaseSiguienteDestino | null;
}

export interface BaseIdleDockItem {
  key: string;
  tier: 'SIN_ASIGNACION' | 'TERMINADO';
  targetId: string;
  circuito_id: string;
  n_ute: string;
  tractor_plate: string;
  semi_plate: string;
  tractor_n: string | null;
  semi_n: string | null;
  zone_name: string | null;
  box_name: string | null;
  timestamp: string;
  created_at?: string | null;
  ubicacion_actual_zone?: string | null;
  ubicacion_actual_box?: string | null;
  ubicacion_actual_at?: string | null;
  ubicacion_actual_estado?: BaseUbicacionActualEstado | null;
  ubicacion_responsable?: string | null;
  ultimo_proceso_interrumpido?: boolean;
  notes: BaseProcesoNota[];
  notes_count: number;
}

export interface BaseCircuitoTerminado {
  circuito_id: string;
  n_ute: string;
  tractor_plate: string;
  semi_plate: string;
  tractor_n: string | null;
  semi_n: string | null;
  egreso_at: string;
  baja_coord_nombre: string;
}

export interface BaseCatalogUnit {
  id: string;
  n_ute: string;
  tractor_plate: string;
  semi_plate: string;
}

export interface BaseTallerOperario {
  id: string;
  nombre_usuario: string;
  box_id: string | null;
}

export interface BaseTallerBoxDef {
  box_id: string;
  box_name: string;
  short_code: string;
}

export interface BaseLocationMeta {
  mode: 'ACTUAL_LOCAL' | 'ACTIVA_OTRA_ZONA' | 'ULTIMA_UBICACION' | 'SIN_UBICACION';
  label: string;
  shortLabel: string;
}

export interface BaseCardTimestampMeta {
  iso: string | null;
  label: string;
  tooltip: string;
  tone: BaseTimestampTone;
  icon: 'clock' | 'check';
}

export type BaseCardGeneralStatus =
  | 'RESERVADO_EN_ZONA'
  | 'PREASIGNADO_OTRA_ZONA'
  | 'PREASIGNADO_LIBRE'
  | 'PREASIGNADO_BASE'
  | 'TRABAJANDO_ADENTRO'
  | 'TRABAJANDO_AFUERA'
  | 'FINALIZADO'
  | 'INTERRUMPIDO'
  | 'SIN_ASIGNACION';

export interface BaseCardGeneralStatusMeta {
  status: BaseCardGeneralStatus;
  compactLabel: string;
  expandedLabel: string;
}

// ============================================================================
// HELPERS CANÓNICOS 1:1 (UnitLicensePlate.tsx + CardTimestamp.tsx + cardStatusMeta.ts)
// ============================================================================

export function formatPlateDisplay(raw: string): string {
  const clean = (raw || '').replace(/[\s-]/g, '').toUpperCase();
  if (!clean) return '---';
  const mercosur = clean.match(/^([A-Z]{2})(\d{3})([A-Z]{2})$/);
  if (mercosur) return `${mercosur[1]} ${mercosur[2]} ${mercosur[3]}`;
  const nacional = clean.match(/^([A-Z]{3})(\d{3})$/);
  if (nacional) return `${nacional[1]} ${nacional[2]}`;
  return clean;
}

export function normalizeDominio(raw: string): string {
  return (raw || '').replace(/[\s-]/g, '').toUpperCase();
}

export function sanitizeCircuitoNumeroInput(raw: string): string {
  return String(raw || '').replace(/\D/g, '').slice(0, 5);
}

/**
 * Partición estrictamente disjunta en Capa C0 (mine ∩ zone = ∅) para Pendientes en /qr.
 */
export function partitionPendientesByUser<
  T extends {
    asignaciones_zona?: BaseZoneAsignacionItem[];
    encargado_id?: string | null;
    usuarios_ids?: string[];
  }
>(items: readonly T[], currentUserId?: string | null): { mine: T[]; zone: T[] } {
  const uid = currentUserId?.trim();
  const mine: T[] = [];
  const zone: T[] = [];
  for (const item of items) {
    let isMine = false;
    if (uid) {
      if (item.asignaciones_zona && item.asignaciones_zona.length > 0) {
        isMine = item.asignaciones_zona.some(
          (a) => a.encargado_id === uid && a.estado !== 'TERMINADO' && !a.termino_at
        );
      } else if (item.encargado_id === uid) {
        isMine = true;
      } else if (item.usuarios_ids?.includes(uid)) {
        isMine = true;
      }
    }
    if (isMine) mine.push(item);
    else zone.push(item);
  }
  return { mine, zone };
}

export function splitHourAndDate(iso: string | null | undefined): { hour: string; date: string } | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const mo = String(d.getMonth() + 1).padStart(2, '0');
  return { hour: `${hh}:${mm}`, date: `${dd}/${mo}` };
}

export function formatDiffMin(startIso?: string | null, endIso?: string | null): number | null {
  if (!startIso || !endIso) return null;
  const start = new Date(startIso).getTime();
  const end = new Date(endIso).getTime();
  if (Number.isNaN(start) || Number.isNaN(end)) return null;
  return Math.max(0, Math.round((end - start) / 60000));
}

export function formatDurationMin(mins: number | null): string {
  if (mins === null || mins === undefined) return '';
  if (mins < 60) return `${mins}m`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h}h ${m}m`;
}

export function resolveLocationMeta(params: {
  isSinAsignacion?: boolean;
  isHold: boolean;
  isFinalizado: boolean;
  isReservado: boolean;
  isTrabajando: boolean;
  enProcesoActivo?: boolean;
  originZone?: string | null;
  currentZone?: string | null;
}): BaseLocationMeta {
  const hasOriginZone = Boolean(params.originZone?.trim());

  if (params.isSinAsignacion) {
    if (hasOriginZone) {
      return { mode: 'ULTIMA_UBICACION', label: 'ÚLTIMA UBICACIÓN', shortLabel: 'ÚLT. UBICACIÓN' };
    }
    return { mode: 'SIN_UBICACION', label: 'EN PLANTA', shortLabel: 'EN PLANTA' };
  }

  if (params.isFinalizado) {
    return { mode: 'ULTIMA_UBICACION', label: 'ÚLTIMA UBICACIÓN', shortLabel: 'ÚLT. UBICACIÓN' };
  }

  if (params.isHold) {
    if (params.enProcesoActivo) {
      const origin = params.originZone?.trim();
      const current = params.currentZone?.trim();
      const isDifferentZone =
        Boolean(origin) && (!current || origin!.toLowerCase() !== current.toLowerCase());
      return {
        mode: 'ACTIVA_OTRA_ZONA',
        label: isDifferentZone ? 'EN OTRA ZONA' : 'UBICACIÓN ACTUAL',
        shortLabel: isDifferentZone ? 'EN OTRA ZONA' : 'UBIC. ACTUAL',
      };
    }
    if (hasOriginZone) {
      return { mode: 'ULTIMA_UBICACION', label: 'ÚLTIMA UBICACIÓN', shortLabel: 'ÚLT. UBICACIÓN' };
    }
    return { mode: 'SIN_UBICACION', label: 'SIN UBICACIÓN', shortLabel: 'SIN UBICACIÓN' };
  }

  if (params.isReservado || params.isTrabajando) {
    return { mode: 'ACTUAL_LOCAL', label: 'UBICACIÓN ACTUAL', shortLabel: 'UBIC. ACTUAL' };
  }

  return { mode: 'ULTIMA_UBICACION', label: 'ÚLTIMA UBICACIÓN', shortLabel: 'ÚLT. UBICACIÓN' };
}

export function resolveCardTimestampMeta(params: {
  isSinAsignacion?: boolean;
  isInterrumpido?: boolean;
  isHold: boolean;
  isReservado: boolean;
  isTrabajando: boolean;
  isFinalizado: boolean;
  enProcesoActivo?: boolean;
  liberadoCircuito?: boolean;
  inicioAt?: string | null;
  llegadaAt?: string | null;
  salidaAt?: string | null;
  salidaPreviaAt?: string | null;
  ubicacionActualAt?: string | null;
  ubicacionActualEstado?: BaseUbicacionActualEstado | null;
  createdAt?: string | null;
  fallbackTimestamp?: string | null;
}): BaseCardTimestampMeta {
  if (params.isFinalizado) {
    return {
      iso: params.salidaAt || null,
      label: 'TERMINADO',
      tooltip: 'Horario de terminado en zona',
      tone: 'neutral',
      icon: 'check',
    };
  }
  if (params.isTrabajando) {
    return {
      iso: params.inicioAt || params.llegadaAt || null,
      label: 'INICIO',
      tooltip: 'Horario de inicio de trabajo en box',
      tone: 'success',
      icon: 'clock',
    };
  }
  if (params.isReservado) {
    return {
      iso: params.llegadaAt || null,
      label: 'EN ZONA',
      tooltip: 'En zona desde (esperando ingreso a box)',
      tone: 'primary',
      icon: 'clock',
    };
  }
  if (params.isHold) {
    if (params.enProcesoActivo) {
      const activeIso = params.ubicacionActualAt || params.salidaPreviaAt || params.createdAt || null;
      const isOtherZoneWaiting = params.ubicacionActualEstado === 'RESERVADO';
      return {
        iso: activeIso,
        label: isOtherZoneWaiting ? 'EN ZONA' : 'INICIO',
        tooltip: isOtherZoneWaiting ? 'En espera en otra zona desde' : 'Trabajando en otra zona desde',
        tone: 'warning',
        icon: 'clock',
      };
    }
    const prevFinishIso = params.salidaPreviaAt || params.ubicacionActualAt || null;
    if (prevFinishIso) {
      const wasInterrupted =
        Boolean(params.isInterrumpido) || params.ubicacionActualEstado === 'INTERRUMPIDO';
      return {
        iso: prevFinishIso,
        label: wasInterrupted ? 'INTERRUMPIDO' : 'FINALIZÓ',
        tooltip: wasInterrupted
          ? 'Horario de interrupción en última ubicación'
          : 'Horario de terminado de la última tarea',
        tone: wasInterrupted ? 'danger' : params.liberadoCircuito ? 'success' : 'neutral',
        icon: 'check',
      };
    }
    return {
      iso: params.createdAt || params.fallbackTimestamp || null,
      label: 'PREASIGNADO',
      tooltip: 'Horario de preasignación en zona',
      tone: 'neutral',
      icon: 'clock',
    };
  }
  if (params.isSinAsignacion) {
    const prevIso = params.ubicacionActualAt || params.salidaPreviaAt || null;
    if (prevIso) {
      return {
        iso: prevIso,
        label: params.isInterrumpido ? 'INTERRUMPIDO' : 'FINALIZÓ',
        tooltip: params.isInterrumpido
          ? 'Horario de interrupción en última ubicación'
          : 'Horario de terminado en última ubicación',
        tone: params.isInterrumpido ? 'danger' : 'neutral',
        icon: 'check',
      };
    }
    return {
      iso: params.fallbackTimestamp || params.createdAt || null,
      label: 'INGRESO',
      tooltip: 'Horario de ingreso a planta',
      tone: 'success',
      icon: 'clock',
    };
  }
  return {
    iso: params.salidaAt || params.inicioAt || params.llegadaAt || params.createdAt || null,
    label: 'ACTUAL',
    tooltip: 'Horario operativo actual',
    tone: 'neutral',
    icon: 'clock',
  };
}

export function resolveCardGeneralStatus(params: {
  isSinAsignacion?: boolean;
  isInterrumpido?: boolean;
  isHold: boolean;
  isReservado: boolean;
  isTrabajando: boolean;
  isFinalizado: boolean;
  enProcesoActivo?: boolean;
  liberadoCircuito?: boolean;
  entregaEnCamino?: boolean;
  entregadoDesdeZone?: string | null;
  entregadoAt?: string | null;
  siguienteDestinoZone?: string | null;
  estadoBox?: BaseEstadoBox | null;
  originZone?: string | null;
}): BaseCardGeneralStatusMeta {
  if (params.isSinAsignacion) {
    if (params.isInterrumpido) {
      return { status: 'INTERRUMPIDO', compactLabel: 'INTERRUMP.', expandedLabel: 'INTERRUMPIDO' };
    }
    return { status: 'SIN_ASIGNACION', compactLabel: 'SIN ASIGNAR', expandedLabel: 'SIN ASIGNACIÓN' };
  }
  if (params.isFinalizado) {
    const dest = params.siguienteDestinoZone?.trim();
    if (params.entregadoAt && dest) {
      return {
        status: 'FINALIZADO',
        compactLabel: `ENV · ${dest}`,
        expandedLabel: `ENTREGADO A ${dest.toUpperCase()}`,
      };
    }
    if (dest) {
      return {
        status: 'FINALIZADO',
        compactLabel: dest,
        expandedLabel: `SIGUIENTE: ${dest.toUpperCase()}`,
      };
    }
    return { status: 'FINALIZADO', compactLabel: 'FIN', expandedLabel: 'FINALIZÓ' };
  }
  if (params.isTrabajando) {
    if (params.estadoBox === 'afuera') {
      return { status: 'TRABAJANDO_AFUERA', compactLabel: 'AFUERA', expandedLabel: 'AFUERA' };
    }
    return { status: 'TRABAJANDO_ADENTRO', compactLabel: 'ADENTRO', expandedLabel: 'ADENTRO' };
  }
  if (params.isReservado) {
    return { status: 'RESERVADO_EN_ZONA', compactLabel: 'EN ZONA', expandedLabel: 'EN ZONA · SIN BOX' };
  }
  if (params.isHold) {
    if (params.enProcesoActivo) {
      const origin = params.originZone?.trim();
      return {
        status: 'PREASIGNADO_OTRA_ZONA',
        compactLabel: 'OTRA ZONA',
        expandedLabel: origin ? `EN ${origin.toUpperCase()}` : 'EN OTRA ZONA',
      };
    }
    if (params.entregaEnCamino) {
      const fromZone = params.entregadoDesdeZone?.trim();
      return {
        status: 'PREASIGNADO_LIBRE',
        compactLabel: fromZone ? `DE ${fromZone}` : 'EN CAMINO',
        expandedLabel: fromZone ? `EN TRÁNSITO ← ${fromZone.toUpperCase()}` : 'EN TRÁNSITO',
      };
    }
    if (params.liberadoCircuito) {
      return { status: 'PREASIGNADO_LIBRE', compactLabel: 'LIBRE', expandedLabel: 'LIBRE PARA TRAER' };
    }
    return { status: 'PREASIGNADO_BASE', compactLabel: 'PENDIENTE', expandedLabel: 'PREASIGNADO' };
  }
  return { status: 'PREASIGNADO_BASE', compactLabel: 'PENDIENTE', expandedLabel: 'PREASIGNADO' };
}

// ============================================================================
// ZONAS Y BOXES DE MOCKUP (Consistentes en /coordinacion, /taller y /qr)
// ============================================================================

export const BASE_ZONES = [
  { id: 'z-mec', title: 'mecánica', label: 'Mecánica' },
  { id: 'z-elec', title: 'electricidad', label: 'Electricidad' },
  { id: 'z-gom', title: 'gomería', label: 'Gomería' },
  { id: 'z-car', title: 'carrocería', label: 'Carrocería' },
] as const;

export const INITIAL_MECANICA_BOXES: BaseTallerBoxDef[] = [
  { box_id: 'b-42', box_name: 'Box 42', short_code: '42' },
  { box_id: 'b-43', box_name: 'Box 43', short_code: '43' },
  { box_id: 'b-44', box_name: 'Box 44', short_code: '44' },
];

export const INITIAL_MECANICA_OPERARIOS: BaseTallerOperario[] = [
  { id: 'op-1', nombre_usuario: 'C. Vega', box_id: 'b-42' },
  { id: 'op-2', nombre_usuario: 'L. Paz', box_id: 'b-42' },
  { id: 'op-3', nombre_usuario: 'J. Morales', box_id: 'b-43' },
  { id: 'op-4', nombre_usuario: 'M. Silva', box_id: null },
];

// ============================================================================
// TIMELINES DE CIRCUITOS (Demuestra reordenamiento y compresión ✓ ×N > 5 pasos)
// ============================================================================

export const INITIAL_BASE_TIMELINES: Record<string, BaseCircuitoTimelineStep[]> = {
  'circ-ae412': [
    { proceso_id: 'st-101', zone_id: 'z-lav', zone_name: 'Lavadero', status: 'TERMINADO' },
    { proceso_id: 'p-mec-1', zone_id: 'z-mec', zone_name: 'Mecánica', status: 'EN_CURSO' },
    { proceso_id: 'h-ae412-elec', zone_id: 'z-elec', zone_name: 'Electricidad', status: 'PREASIGNADO' },
    { proceso_id: 'h-ae412-gom', zone_id: 'z-gom', zone_name: 'Gomería', status: 'PREASIGNADO' },
  ],
  'circ-ad809': [
    { proceso_id: 'st-201', zone_id: 'z-lav', zone_name: 'Lavadero', status: 'TERMINADO' },
    { proceso_id: 'st-202', zone_id: 'z-gom', zone_name: 'Gomería', status: 'TERMINADO' },
    { proceso_id: 'st-203', zone_id: 'z-car', zone_name: 'Carrocería', status: 'TERMINADO' },
    { proceso_id: 'p-mec-2', zone_id: 'z-mec', zone_name: 'Mecánica', status: 'EN_CURSO' },
    { proceso_id: 'h-ad809-elec', zone_id: 'z-elec', zone_name: 'Electricidad', status: 'PREASIGNADO' },
    { proceso_id: 'h-ad809-ctrl', zone_id: 'z-ctrl', zone_name: 'Control', status: 'PREASIGNADO' },
  ],
  'circ-af193': [
    { proceso_id: 'st-301', zone_id: 'z-lav', zone_name: 'Lavadero', status: 'TERMINADO' },
    { proceso_id: 'p-mec-res1', zone_id: 'z-mec', zone_name: 'Mecánica', status: 'EN_CURSO' },
    { proceso_id: 'h-af193-gom', zone_id: 'z-gom', zone_name: 'Gomería', status: 'PREASIGNADO' },
  ],
  'circ-ac624': [
    { proceso_id: 'p-elec-1', zone_id: 'z-elec', zone_name: 'Electricidad', status: 'EN_CURSO' },
    { proceso_id: 'h-mec-yel', zone_id: 'z-mec', zone_name: 'Mecánica', status: 'PREASIGNADO' },
    { proceso_id: 'h-car-ac', zone_id: 'z-car', zone_name: 'Carrocería', status: 'PREASIGNADO' },
  ],
  'circ-ag251': [
    { proceso_id: 'p-gom-fin', zone_id: 'z-gom', zone_name: 'Gomería', status: 'TERMINADO' },
    { proceso_id: 'h-mec-freed', zone_id: 'z-mec', zone_name: 'Mecánica', status: 'PREASIGNADO' },
    { proceso_id: 'h-car-ag', zone_id: 'z-car', zone_name: 'Carrocería', status: 'PREASIGNADO' },
  ],
  'circ-ae718': [
    { proceso_id: 'p-elec-fin', zone_id: 'z-elec', zone_name: 'Electricidad', status: 'TERMINADO' },
    { proceso_id: 'h-mec-sky', zone_id: 'z-mec', zone_name: 'Mecánica', status: 'PREASIGNADO' },
  ],
  'circ-ab305': [
    { proceso_id: 'st-701', zone_id: 'z-lav', zone_name: 'Lavadero', status: 'TERMINADO' },
    { proceso_id: 'p-mec-fin1', zone_id: 'z-mec', zone_name: 'Mecánica', status: 'TERMINADO' },
    { proceso_id: 'h-elec-ab', zone_id: 'z-elec', zone_name: 'Electricidad', status: 'PREASIGNADO' },
  ],
  'circ-aa936': [
    { proceso_id: 'st-801', zone_id: 'z-gom', zone_name: 'Gomería', status: 'TERMINADO' },
    { proceso_id: 'p-mec-fin2', zone_id: 'z-mec', zone_name: 'Mecánica', status: 'TERMINADO' },
  ],
  'circ-ag114': [
    {
      proceso_id: 'st-901',
      zone_id: 'z-car',
      zone_name: 'Carrocería',
      status: 'INTERRUMPIDO',
      box_name: 'Box 12',
      encargado_nombre: 'D. Paredes',
      cerrado_por_coordinacion: true,
    },
  ],
};

// ============================================================================
// CARDS DE ZONAS (Estado inicial unificado para /coordinacion, /taller y /qr)
// ============================================================================

export const INITIAL_BASE_CARDS: BasePlaneacionCard[] = [
  // --- MECÁNICA · TRABAJANDO (ADENTRO Box 42 — Card fijada por defecto en /coordinacion) ---
  {
    proceso_id: 'p-mec-1',
    circuito_id: 'circ-ae412',
    n_ute: '412',
    tractor_plate: 'AE 412 KM',
    semi_plate: 'AE 882 ZP',
    tractor_n: '48210',
    semi_n: '10428',
    zone_id: 'z-mec',
    zone_name: 'Mecánica',
    box_id: 'b-42',
    box_name: 'Box 42',
    estado: 'adentro',
    etapa_ciclo: 'ACTIVO',
    llegada_at: '2026-12-06T08:12:00-03:00',
    inicio_at: '2026-12-06T08:30:00-03:00',
    salida_at: null,
    usuarios_ids: ['op-1', 'op-2'],
    usuarios_nombres: ['C. Vega', 'L. Paz'],
    encargado_id: 'enc-vega',
    encargado_nombre: 'c.vega',
    asignaciones_zona: [
      {
        intervencion_id: 'int-1',
        proceso_id: 'p-mec-1',
        encargado_id: 'enc-vega',
        encargado_nombre: 'c.vega',
        estado: 'PENDIENTE',
        es_titular_box: true,
      },
      {
        intervencion_id: 'int-2',
        proceso_id: 'p-mec-1-co',
        encargado_id: 'enc-pereyra',
        encargado_nombre: 'r.pereyra',
        estado: 'PENDIENTE',
        es_titular_box: false,
      },
    ],
    notes: [
      {
        id: 'n-101',
        texto: 'Prioridad salida 15:00 — revisar válvulas de freno en eje trasero y purgado completo.',
        usuario_id: null,
        usuario: null,
        location: 'Coordinación',
        timestamp: '2026-12-06T08:05:00-03:00',
      },
      {
        id: 'n-102',
        texto: 'Cambiadas cintas traseras derechas. Falta prueba de presión de aire y control de pérdidas.',
        usuario_id: 'op-1',
        usuario: 'C. Vega',
        location: 'Box 42',
        timestamp: '2026-12-06T10:18:00-03:00',
      },
    ],
    notes_count: 2,
  },
  // --- MECÁNICA · TRABAJANDO (AFUERA Box 43 — Timeline 6 pasos -> compresión ✓ ×2 en hover; semi_n null -> 00000) ---
  {
    proceso_id: 'p-mec-2',
    circuito_id: 'circ-ad809',
    n_ute: '309',
    tractor_plate: 'AD 809 RT',
    semi_plate: 'AD 319 CK',
    tractor_n: '48215',
    semi_n: null,
    zone_id: 'z-mec',
    zone_name: 'Mecánica',
    box_id: 'b-43',
    box_name: 'Box 43',
    estado: 'afuera',
    etapa_ciclo: 'ACTIVO',
    llegada_at: '2026-12-06T09:00:00-03:00',
    inicio_at: '2026-12-06T09:15:00-03:00',
    salida_at: null,
    usuarios_ids: ['op-3'],
    usuarios_nombres: ['J. Morales'],
    encargado_nombre: 'R. Pereyra',
    notes: [
      {
        id: 'n-201',
        texto: 'Service 60.000 km: filtros de combustible y aceite hidráulico en playa exterior.',
        usuario_id: 'op-3',
        usuario: 'J. Morales',
        location: 'Box 43',
        timestamp: '2026-12-06T09:42:00-03:00',
      },
    ],
    notes_count: 1,
  },
  // --- MECÁNICA · RESERVADO (EN ZONA · SIN BOX · Azul + CardInterventionBadge emerald ÚLT. INTERVENCIÓN) ---
  {
    proceso_id: 'p-mec-res1',
    circuito_id: 'circ-af193',
    n_ute: '193',
    tractor_plate: 'AF 193 PL',
    semi_plate: 'AF 640 LM',
    tractor_n: '48224',
    semi_n: '10440',
    zone_id: 'z-mec',
    zone_name: 'Mecánica',
    box_id: null,
    box_name: 'Sin Box',
    estado: null,
    etapa_ciclo: 'ACTIVO',
    llegada_at: '2026-12-06T10:25:00-03:00',
    inicio_at: null,
    salida_at: null,
    salida_origen_zone: 'Lavadero',
    salida_origen_box: 'Box 01',
    salida_previa_at: '2026-12-06T10:08:00-03:00',
    ubicacion_actual_zone: 'Lavadero',
    ubicacion_actual_box: 'Box 01',
    usuarios_nombres: [],
    notes: [
      {
        id: 'n-301',
        texto: 'Revisar amortiguadores delanteros y control de juego de dirección al liberar Box 44.',
        usuario_id: null,
        usuario: null,
        location: 'Coordinación',
        timestamp: '2026-12-06T10:12:00-03:00',
      },
    ],
    notes_count: 1,
  },
  // --- MECÁNICA · PREASIGNADO LIBERADO (Pulso verde .animate-card-freed + CardInterventionBadge emerald) ---
  {
    proceso_id: 'h-mec-freed',
    hold_id: 'h-mec-freed',
    circuito_id: 'circ-ag251',
    n_ute: '251',
    tractor_plate: 'AG 251 DQ',
    semi_plate: 'AG 511 NW',
    tractor_n: '48228',
    semi_n: null,
    zone_id: 'z-mec',
    zone_name: 'Mecánica',
    box_id: null,
    box_name: 'Sin Box',
    estado: null,
    etapa_ciclo: 'PLANIFICADO_HOLD',
    created_at: '2026-12-06T09:10:00-03:00',
    salida_origen_zone: 'Gomería',
    salida_origen_box: 'Box 46',
    salida_previa_at: '2026-12-06T10:40:00-03:00',
    ubicacion_actual_zone: 'Gomería',
    ubicacion_actual_box: 'Box 46',
    ubicacion_actual_at: '2026-12-06T10:40:00-03:00',
    ubicacion_actual_estado: 'FINALIZADO',
    en_proceso_activo: false,
    liberado_circuito: true,
    usuarios_nombres: [],
    encargado_id: 'enc-vega',
    encargado_nombre: 'c.vega',
    asignaciones_zona: [
      {
        intervencion_id: 'int-h-251',
        proceso_id: 'h-mec-freed',
        encargado_id: 'enc-vega',
        encargado_nombre: 'c.vega',
        estado: 'PENDIENTE',
        es_titular_box: true,
      },
    ],
    nota_planificacion: 'Liberada de Gomería tras rotación. Ingresar para alineación de tren delantero.',
    notes: [
      {
        id: 'n-401',
        texto: 'Rotación y balanceo terminados; lista para retirar hacia Mecánica.',
        usuario_id: 'op-g1',
        usuario: 'F. Ledesma',
        location: 'Box 46',
        timestamp: '2026-12-06T10:40:00-03:00',
      },
    ],
    notes_count: 1,
  },
  // --- MECÁNICA · PREASIGNADO EN TRÁNSITO (Sky accent · entrega_en_camino desde Electricidad) ---
  {
    proceso_id: 'h-mec-sky',
    hold_id: 'h-mec-sky',
    circuito_id: 'circ-ae718',
    n_ute: '718',
    tractor_plate: 'AE 718 HR',
    semi_plate: 'AE 403 BV',
    tractor_n: '48231',
    semi_n: null,
    zone_id: 'z-mec',
    zone_name: 'Mecánica',
    box_id: null,
    box_name: 'Sin Box',
    estado: null,
    etapa_ciclo: 'PLANIFICADO_HOLD',
    created_at: '2026-12-06T09:30:00-03:00',
    salida_origen_zone: 'Electricidad',
    salida_origen_box: 'Box 18',
    salida_previa_at: '2026-12-06T10:50:00-03:00',
    ubicacion_actual_zone: 'Electricidad',
    ubicacion_actual_box: 'Box 18',
    ubicacion_actual_at: '2026-12-06T10:50:00-03:00',
    ubicacion_actual_estado: 'FINALIZADO',
    en_proceso_activo: false,
    liberado_circuito: true,
    entrega_en_camino: true,
    entregado_at: '2026-12-06T10:55:00-03:00',
    entregado_por_nombre: 'E. Navarro',
    entregado_desde_zone_name: 'Electricidad',
    usuarios_nombres: [],
    nota_planificacion: 'Control de soporte de alternador tras reemplazo eléctrico.',
    notes: [
      {
        id: 'n-501',
        texto: 'Alternador instalado y probado. En tránsito hacia Mecánica para torque final de tensores.',
        usuario_id: 'op-e1',
        usuario: 'E. Navarro',
        location: 'Box 18',
        timestamp: '2026-12-06T10:55:00-03:00',
      },
    ],
    notes_count: 1,
  },
  // --- MECÁNICA · PREASIGNADO DOBLE CARTA (Yellow #FDE68A / #3B2908 · Activa en Electricidad Box 19) ---
  {
    proceso_id: 'h-mec-yel',
    hold_id: 'h-mec-yel',
    circuito_id: 'circ-ac624',
    n_ute: '624',
    tractor_plate: 'AC 624 VN',
    semi_plate: 'AC 207 TR',
    tractor_n: '48219',
    semi_n: '10391',
    zone_id: 'z-mec',
    zone_name: 'Mecánica',
    box_id: null,
    box_name: 'Sin Box',
    estado: null,
    etapa_ciclo: 'PLANIFICADO_HOLD',
    created_at: '2026-12-06T09:50:00-03:00',
    ubicacion_actual_zone: 'Electricidad',
    ubicacion_actual_box: 'Box 19',
    ubicacion_actual_at: '2026-12-06T08:45:00-03:00',
    ubicacion_actual_estado: 'TRABAJANDO',
    en_proceso_activo: true,
    liberado_circuito: false,
    usuarios_nombres: [],
    nota_planificacion: 'Al salir de Electricidad controlar pérdida en retén diferencial.',
    notes: [
      {
        id: 'n-601',
        texto: 'Al finalizar diagnóstico ABS en Electricidad, pasa directo a Mecánica por retén.',
        usuario_id: null,
        usuario: null,
        location: 'Coordinación',
        timestamp: '2026-12-06T09:52:00-03:00',
      },
    ],
    notes_count: 1,
  },
  // --- MECÁNICA · FINALIZÓ con siguiente destino Electricidad (UnitQrCode en /taller y /qr) ---
  {
    proceso_id: 'p-mec-fin1',
    circuito_id: 'circ-ab305',
    n_ute: '305',
    tractor_plate: 'AB 305 TK',
    semi_plate: 'AB 712 QM',
    tractor_n: '48204',
    semi_n: '10375',
    zone_id: 'z-mec',
    zone_name: 'Mecánica',
    box_id: 'b-42',
    box_name: 'Box 42',
    estado: 'adentro',
    etapa_ciclo: 'ACTIVO',
    llegada_at: '2026-12-06T07:10:00-03:00',
    inicio_at: '2026-12-06T07:25:00-03:00',
    salida_at: '2026-12-06T08:45:00-03:00',
    usuarios_ids: ['op-1'],
    usuarios_nombres: ['C. Vega'],
    encargado_id: 'enc-vega',
    encargado_nombre: 'c.vega',
    salio_con_pendientes: true,
    asignaciones_zona: [
      {
        intervencion_id: 'int-f-1',
        proceso_id: 'p-mec-fin1',
        encargado_id: 'enc-vega',
        encargado_nombre: 'c.vega',
        estado: 'TERMINADO',
        es_titular_box: true,
        termino_at: '2026-12-06T08:45:00-03:00',
      },
      {
        intervencion_id: 'int-f-2',
        proceso_id: 'p-mec-fin1-co',
        encargado_id: 'enc-pereyra',
        encargado_nombre: 'r.pereyra',
        estado: 'PENDIENTE',
        es_titular_box: false,
      },
    ],
    siguiente_destino: {
      proceso_id: 'h-elec-ab',
      zone_id: 'z-elec',
      zone_name: 'Electricidad',
    },
    notes: [
      {
        id: 'n-701',
        texto: 'Embrague regulado y probado. Pasa a Electricidad para sensor de marcha.',
        usuario_id: 'op-1',
        usuario: 'C. Vega',
        location: 'Box 42',
        timestamp: '2026-12-06T08:44:00-03:00',
      },
    ],
    notes_count: 1,
  },
  // --- MECÁNICA · FINALIZÓ última etapa (Listo para egreso) ---
  {
    proceso_id: 'p-mec-fin2',
    circuito_id: 'circ-aa936',
    n_ute: '936',
    tractor_plate: 'AA 936 MX',
    semi_plate: 'AB 410 LK',
    tractor_n: '48192',
    semi_n: null,
    zone_id: 'z-mec',
    zone_name: 'Mecánica',
    box_id: 'b-43',
    box_name: 'Box 43',
    estado: 'adentro',
    etapa_ciclo: 'ACTIVO',
    llegada_at: '2026-12-06T06:40:00-03:00',
    inicio_at: '2026-12-06T06:50:00-03:00',
    salida_at: '2026-12-06T08:05:00-03:00',
    usuarios_ids: ['op-3'],
    usuarios_nombres: ['J. Morales'],
    encargado_nombre: 'R. Pereyra',
    siguiente_destino: null,
    notes: [
      {
        id: 'n-801',
        texto: 'Control preventivo general sin novedades. Apto para egreso.',
        usuario_id: 'op-3',
        usuario: 'J. Morales',
        location: 'Box 43',
        timestamp: '2026-12-06T08:04:00-03:00',
      },
    ],
    notes_count: 1,
  },

  // --- ELECTRICIDAD (Columna colapsada 148px inicialmente -> expande a 348px en hover) ---
  {
    proceso_id: 'p-elec-1',
    circuito_id: 'circ-ac624',
    n_ute: '624',
    tractor_plate: 'AC 624 VN',
    semi_plate: 'AC 207 TR',
    tractor_n: '48219',
    semi_n: '10391',
    zone_id: 'z-elec',
    zone_name: 'Electricidad',
    box_id: 'b-19',
    box_name: 'Box 19',
    estado: 'adentro',
    etapa_ciclo: 'ACTIVO',
    llegada_at: '2026-12-06T08:30:00-03:00',
    inicio_at: '2026-12-06T08:45:00-03:00',
    salida_at: null,
    usuarios_nombres: ['E. Navarro'],
    encargado_nombre: 'E. Navarro',
    notes: [
      {
        id: 'n-610',
        texto: 'Reemplazo de sensor ABS rueda trasera izquierda y test de alternador.',
        usuario_id: 'op-e1',
        usuario: 'E. Navarro',
        location: 'Box 19',
        timestamp: '2026-12-06T09:20:00-03:00',
      },
    ],
    notes_count: 1,
  },
  {
    proceso_id: 'h-elec-ab',
    hold_id: 'h-elec-ab',
    circuito_id: 'circ-ab305',
    n_ute: '305',
    tractor_plate: 'AB 305 TK',
    semi_plate: 'AB 712 QM',
    tractor_n: '48204',
    semi_n: '10375',
    zone_id: 'z-elec',
    zone_name: 'Electricidad',
    box_id: null,
    box_name: 'Sin Box',
    estado: null,
    etapa_ciclo: 'PLANIFICADO_HOLD',
    created_at: '2026-12-06T08:48:00-03:00',
    salida_origen_zone: 'Mecánica',
    salida_origen_box: 'Box 42',
    salida_previa_at: '2026-12-06T08:45:00-03:00',
    ubicacion_actual_zone: 'Mecánica',
    ubicacion_actual_box: 'Box 42',
    ubicacion_actual_at: '2026-12-06T08:45:00-03:00',
    ubicacion_actual_estado: 'FINALIZADO',
    en_proceso_activo: false,
    liberado_circuito: true,
    usuarios_nombres: [],
    notes: [],
    notes_count: 0,
  },
  {
    proceso_id: 'p-elec-fin',
    circuito_id: 'circ-ae718',
    n_ute: '718',
    tractor_plate: 'AE 718 HR',
    semi_plate: 'AE 403 BV',
    tractor_n: '48231',
    semi_n: null,
    zone_id: 'z-elec',
    zone_name: 'Electricidad',
    box_id: 'b-18',
    box_name: 'Box 18',
    estado: 'adentro',
    etapa_ciclo: 'ACTIVO',
    llegada_at: '2026-12-06T08:50:00-03:00',
    inicio_at: '2026-12-06T09:05:00-03:00',
    salida_at: '2026-12-06T10:50:00-03:00',
    entregado_at: '2026-12-06T10:55:00-03:00',
    entregado_por_nombre: 'E. Navarro',
    entregado_destino_zone_name: 'Mecánica',
    siguiente_destino: {
      proceso_id: 'h-mec-sky',
      zone_id: 'z-mec',
      zone_name: 'Mecánica',
    },
    usuarios_nombres: ['E. Navarro'],
    notes: [],
    notes_count: 0,
  },

  // --- GOMERÍA ---
  {
    proceso_id: 'p-gom-fin',
    circuito_id: 'circ-ag251',
    n_ute: '251',
    tractor_plate: 'AG 251 DQ',
    semi_plate: 'AG 511 NW',
    tractor_n: '48228',
    semi_n: null,
    zone_id: 'z-gom',
    zone_name: 'Gomería',
    box_id: 'b-46',
    box_name: 'Box 46',
    estado: 'adentro',
    etapa_ciclo: 'ACTIVO',
    llegada_at: '2026-12-06T09:15:00-03:00',
    inicio_at: '2026-12-06T09:25:00-03:00',
    salida_at: '2026-12-06T10:40:00-03:00',
    siguiente_destino: {
      proceso_id: 'h-mec-freed',
      zone_id: 'z-mec',
      zone_name: 'Mecánica',
    },
    usuarios_nombres: ['F. Ledesma'],
    notes: [
      {
        id: 'n-901',
        texto: 'Rotación eje motriz y control de presión 110 PSI.',
        usuario_id: 'op-g1',
        usuario: 'F. Ledesma',
        location: 'Box 46',
        timestamp: '2026-12-06T10:39:00-03:00',
      },
    ],
    notes_count: 1,
  },
  {
    proceso_id: 'h-ae412-gom',
    hold_id: 'h-ae412-gom',
    circuito_id: 'circ-ae412',
    n_ute: '412',
    tractor_plate: 'AE 412 KM',
    semi_plate: 'AE 882 ZP',
    tractor_n: '48210',
    semi_n: '10428',
    zone_id: 'z-gom',
    zone_name: 'Gomería',
    box_id: null,
    box_name: 'Sin Box',
    estado: null,
    etapa_ciclo: 'PLANIFICADO_HOLD',
    created_at: '2026-12-06T08:40:00-03:00',
    ubicacion_actual_zone: 'Mecánica',
    ubicacion_actual_box: 'Box 42',
    ubicacion_actual_at: '2026-12-06T08:30:00-03:00',
    ubicacion_actual_estado: 'TRABAJANDO',
    en_proceso_activo: true,
    liberado_circuito: false,
    usuarios_nombres: [],
    notes: [],
    notes_count: 0,
  },

  // --- CARROCERÍA ---
  {
    proceso_id: 'h-car-ac',
    hold_id: 'h-car-ac',
    circuito_id: 'circ-ac624',
    n_ute: '624',
    tractor_plate: 'AC 624 VN',
    semi_plate: 'AC 207 TR',
    tractor_n: '48219',
    semi_n: '10391',
    zone_id: 'z-car',
    zone_name: 'Carrocería',
    box_id: null,
    box_name: 'Sin Box',
    estado: null,
    etapa_ciclo: 'PLANIFICADO_HOLD',
    created_at: '2026-12-06T10:05:00-03:00',
    ubicacion_actual_zone: 'Electricidad',
    ubicacion_actual_box: 'Box 19',
    ubicacion_actual_at: '2026-12-06T08:45:00-03:00',
    ubicacion_actual_estado: 'TRABAJANDO',
    en_proceso_activo: true,
    liberado_circuito: false,
    usuarios_nombres: [],
    notes: [],
    notes_count: 0,
  },
];

// ============================================================================
// IDLE DOCK (/coordinacion) + CIRCUITOS TERMINADOS + CATÁLOGO PARA ALTA
// ============================================================================

export const INITIAL_IDLE_ITEMS: BaseIdleDockItem[] = [
  {
    key: 'idle-af318',
    tier: 'SIN_ASIGNACION',
    targetId: 'circ-af318',
    circuito_id: 'circ-af318',
    n_ute: '318',
    tractor_plate: 'AF 318 ZW',
    semi_plate: 'AF 102 PR',
    tractor_n: '48236',
    semi_n: null,
    zone_name: null,
    box_name: null,
    timestamp: '2026-12-06T11:02:00-03:00',
    created_at: '2026-12-06T11:02:00-03:00',
    notes: [
      {
        id: 'n-i1',
        texto: 'Ingresada por portón QR. Pendiente asignar primera zona en Coordinación.',
        usuario_id: null,
        usuario: null,
        location: 'Coordinación',
        timestamp: '2026-12-06T11:03:00-03:00',
      },
    ],
    notes_count: 1,
  },
  {
    key: 'idle-ag114',
    tier: 'SIN_ASIGNACION',
    targetId: 'circ-ag114',
    circuito_id: 'circ-ag114',
    n_ute: '114',
    tractor_plate: 'AG 114 RP',
    semi_plate: 'AG 490 VX',
    tractor_n: '48201',
    semi_n: '10360',
    zone_name: null,
    box_name: null,
    timestamp: '2026-12-06T10:15:00-03:00',
    ubicacion_actual_zone: 'Carrocería',
    ubicacion_actual_box: 'Box 12',
    ubicacion_actual_at: '2026-12-06T10:15:00-03:00',
    ubicacion_actual_estado: 'INTERRUMPIDO',
    ubicacion_responsable: 'D. Paredes',
    ultimo_proceso_interrumpido: true,
    notes: [
      {
        id: 'n-i2',
        texto: 'Trabajo interrumpido por faltante de repuesto de guardabarros. Reprogramar.',
        usuario_id: null,
        usuario: null,
        location: 'Coordinación',
        timestamp: '2026-12-06T10:16:00-03:00',
      },
    ],
    notes_count: 1,
  },
  {
    key: 'idle-aa936',
    tier: 'TERMINADO',
    targetId: 'p-mec-fin2',
    circuito_id: 'circ-aa936',
    n_ute: '936',
    tractor_plate: 'AA 936 MX',
    semi_plate: 'AB 410 LK',
    tractor_n: '48192',
    semi_n: null,
    zone_name: 'Mecánica',
    box_name: 'Box 43',
    timestamp: '2026-12-06T08:05:00-03:00',
    notes: [
      {
        id: 'n-i3',
        texto: 'Control preventivo general sin novedades. Apto para egreso.',
        usuario_id: 'op-3',
        usuario: 'J. Morales',
        location: 'Box 43',
        timestamp: '2026-12-06T08:04:00-03:00',
      },
    ],
    notes_count: 1,
  },
];

export const INITIAL_TERMINADOS_CIRCUITOS: BaseCircuitoTerminado[] = [
  {
    circuito_id: 'circ-term-1',
    n_ute: '504',
    tractor_plate: 'AD 504 BT',
    semi_plate: 'AD 771 QS',
    tractor_n: '48188',
    semi_n: '10342',
    egreso_at: '2026-12-06T09:40:00-03:00',
    baja_coord_nombre: 'm.rodriguez',
  },
  {
    circuito_id: 'circ-term-2',
    n_ute: '645',
    tractor_plate: 'AE 645 ND',
    semi_plate: 'AE 908 GJ',
    tractor_n: '48179',
    semi_n: null,
    egreso_at: '2026-12-06T08:15:00-03:00',
    baja_coord_nombre: 'm.rodriguez',
  },
];

export const INITIAL_CATALOG_AVAILABLE: BaseCatalogUnit[] = [
  { id: 'cat-1', n_ute: '088', tractor_plate: 'AG 088 KS', semi_plate: 'AG 512 LR' },
  { id: 'cat-2', n_ute: '337', tractor_plate: 'AD 337 AV', semi_plate: 'LEM 785' },
  { id: 'cat-3', n_ute: '519', tractor_plate: 'AF 519 CD', semi_plate: 'AF 822 PT' },
  { id: 'cat-4', n_ute: '204', tractor_plate: 'AE 204 JK', semi_plate: 'AE 619 MN' },
];
