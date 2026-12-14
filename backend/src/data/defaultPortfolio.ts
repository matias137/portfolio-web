import type { DesignHighlight } from '../db/schema.js';

export interface ProjectSummaryDTO {
  slug: string;
  kicker: string;
  title: string;
  subtitle: string;
  tier: 'core' | 'complementary';
  summary: string;
  miniFlow: string[];
  stackTags: string[];
  lensTags: string[];
  sortOrder: number;
}

export interface ProjectDetailDTO {
  slug: string;
  userContext: string;
  designDecisions: string[];
  evolutionNotes: string;
  uiHighlights: DesignHighlight[];
  mockupFixture: Record<string, unknown>;
}

export const DEFAULT_PROJECTS: ProjectSummaryDTO[] = [
  {
    slug: 'eor',
    kicker: '01 · Datos y seguimiento documental',
    title: 'EOR',
    subtitle: 'Depuración de datos y control de vencimientos',
    tier: 'core',
    summary:
      'Cruza planillas operativas con lógica fuzzy, integra hojas 2026/2027 en paralelo hacia PostgreSQL y actualiza fichas individuales en vivo vía SSE.',
    miniFlow: ['Sheets 26/27', 'Fuzzy', 'n8n + Render', 'PostgreSQL', 'SSE + UI'],
    stackTags: ['Google Sheets', 'n8n', 'Render', 'PostgreSQL', 'SSE', 'Python'],
    lensTags: ['datos', 'automatizacion', 'logistica', 'funcional', 'qa'],
    sortOrder: 1,
  },
  {
    slug: 'dash',
    kicker: '02 · Hub central de información',
    title: 'DASH',
    subtitle: 'De lectura directa en Sheets a Tablero y Cartelera C0',
    tier: 'core',
    summary:
      'Centraliza el dato en PostgreSQL para lectura humana inmediata y para surtir otras planillas, con despacho Kanban sin clipping y Auto-Cartelera 60s en Capa C0.',
    miniFlow: ['Fuentes', 'Tablero', 'Auto-Cartelera C0'],
    stackTags: ['React', 'Vite', 'PostgreSQL', 'SQL', 'Google Sheets'],
    lensTags: ['datos', 'hub', 'ux', 'frontend', 'logistica', 'funcional'],
    sortOrder: 2,
  },
  {
    slug: 'base',
    kicker: '03 · Operativa de taller y campo',
    title: 'BASE',
    subtitle: 'Coordinación, Taller, /qr y app Android BaseQR',
    tier: 'core',
    summary:
      'Tres superficies sincronizadas (/coordinacion, /taller y /qr · BaseQR) sobre un circuito único: co-encargados multitarea, salida parcial con pendientes, partición C0 Mis asignaciones y push FCM v1.',
    miniFlow: ['Coordinación', 'Taller', '/qr · BaseQR'],
    stackTags: ['React', 'Vite', 'Node.js', 'Android WebView', 'FCM v1', 'WCAG 2.2'],
    lensTags: ['taller', 'flota', 'ux', 'frontend', 'logistica', 'funcional', 'qa', 'soporte'],
    sortOrder: 3,
  },
  {
    slug: 'operativas-mdm',
    kicker: '04 · Operación diaria y campo',
    title: 'Operación Diaria, Sheets & MDM',
    subtitle: 'Alertas sin ruido, disponibilidad por zona y flota Android BaseQR',
    tier: 'complementary',
    summary:
      'Productos cotidianos integrados al ritmo operativo: alertas accionables de vacío, disponibilidad pintada por zona en Sheets y dispositivos en campo gestionados con MDM + BaseQR FCM.',
    miniFlow: ['Alertas vacío', 'Viajes por zona', 'MDM + BaseQR'],
    stackTags: ['Google Sheets', 'n8n', 'Python', 'ManageEngine MDM', 'Android', 'FCM v1'],
    lensTags: ['sheets', 'automatizacion', 'soporte', 'mdm', 'logistica', 'qa'],
    sortOrder: 4,
  },
];

export const DEFAULT_PROJECT_DETAILS: Record<string, ProjectDetailDTO> = {
  eor: {
    slug: 'eor',
    userContext:
      'Múltiples planillas se editan en paralelo con nombres distintos. Quien coordina necesita confiar en el dato y anticipar vencimientos sin revisar listas eternas.',
    designDecisions: [
      'Qué es y para qué: conservar Google Sheets como captura diaria e integrar en paralelo los ciclos 2026 y 2027 depurados por lógica fuzzy antes de escribir en PostgreSQL.',
      'Por qué: orquestar automatización local junto a Render con entrega reactiva vía SSE (0 polling constante), sosteniendo continuidad operativa y respuesta inmediata en pantalla.',
      'Ajustado al entorno: calendario continuo Dic 2026 → Ene 2027 con selección Shift+Clic entre años, copia directa de patentes Mercosur y legajo unificado con ciclos de kilómetros e ICM/ISP.',
    ],
    evolutionNotes:
      'Absorbe nuevas hojas anuales (2026/2027), alertas reactivas SSE y métricas de seguridad vial sin rehacer la interfaz ni aumentar consumo de base de datos.',
    uiHighlights: [
      {
        title: 'Continuidad interanual 2026 → 2027 y Shift+Clic',
        rationale:
          'Permite cruzar de diciembre a enero dentro del mismo TrimestralCalendar calculando kilómetros y rangos sin cortes por cambio de año ni consultas repetitivas.',
        sourceNote: 'TrimestralCalendar.jsx · useCalendarDiagramaKm.js',
      },
      {
        title: 'Ficha unificada con SSE en vivo e ICM/ISP',
        rationale:
          'Recibe cambios en tiempo real por Server-Sent Events, oculta la lista lateral al inspeccionar un legajo e integra ciclos de liquidación y Seguridad Vial (ICM/ISP).',
        sourceNote: 'IndividualModule.jsx · DriverProfileCard.jsx',
      },
      {
        title: 'Alineación vertical en vista Diaria y filtros operativos',
        rationale:
          'En la vista Diaria, patentes Mercosur 1:1 (copia directa), tractor, semi y unidad quedan siempre alineados a la izquierda junto al semáforo unificado de vencimientos, personal en retorno y filtros de estado.',
        sourceNote: 'DailyDriverCard.jsx · FiltersSidebar.jsx',
      },
    ],
    mockupFixture: {
      drivers: [
        { id: '1', name: 'Martín Pereyra', tractor: 'AE 412 KM', semi: 'AE 882 ZP', licenseDays: 18, periodicDays: 64, status: 'warning' },
        { id: '2', name: 'Lucas Quiroga', tractor: 'AD 809 RT', semi: 'AD 319 CK', licenseDays: -4, periodicDays: 42, status: 'expired' },
        { id: '3', name: 'Roberto Benítez', tractor: 'AF 193 PL', semi: 'AF 640 LM', licenseDays: 145, periodicDays: 190, status: 'ok' },
      ],
    },
  },
  dash: {
    slug: 'dash',
    userContext:
      'Coordinación responde preguntas urgentes en segundos mientras otras áreas siguen necesitando planillas actualizadas sin copiar datos a mano.',
    designDecisions: [
      'Qué es y para qué: migrar de lectura directa en Sheets a un Tablero centralizado que abastece vistas operativas (Todas, Archivo, Mis Novedades, @ Menciones) y sincroniza otras planillas sin duplicar carga.',
      'Por qué: quien coordina responde urgencias en segundos y necesita despachar unidades Libres por drag & drop sin parpadeos ni pasos intermedios.',
      'Ajustado al entorno: Auto-Cartelera tras 60s de inactividad resuelta 100% en Capa C0 (Zustand + CSS, 0 queries DB y retorno solo por clic o tecla) junto a tarjetas Libres expandibles y columna Retornos.',
    ],
    evolutionNotes:
      'Escala desde visor directo a Hub central y pantalla TV autónoma sin sumar egress ni reconexiones en base de datos.',
    uiHighlights: [
      {
        title: 'Carrusel de Libres compacto y selector de terminal',
        rationale:
          'Muestra el número UTE en reposo y despliega chofer, patente Mercosur, cisternado y terminal al interactuar, sin recortes en pantalla.',
        sourceNote: 'LibresRow.tsx · QuickAddLibre.tsx · NoveltyCard.tsx',
      },
      {
        title: 'Despacho por drag & drop sin parpadeos',
        rationale:
          'Zonas amplias de servicio (CM, EURO, MET, LIVIANO, PP, TDS) que despachan y archivan la unidad al soltar, cancelables con Escape.',
        sourceNote: 'ServiceDropOverlay.tsx',
      },
      {
        title: 'Columna VUELVE y Auto-Cartelera 60s (Capa C0)',
        rationale:
          'Agrupa retornos de Ayer/Hoy/Mañana con insignias de diagrama y pasa automáticamente a modo cartelera tras 60s sin interacción, volviendo solo ante clic o tecla sin layout shift.',
        sourceNote: 'ReturnColumn.tsx · useIdleCartelera.ts · Header.tsx',
      },
    ],
    mockupFixture: {
      freeUnits: [
        { code: '412', driver: 'Franco Giménez', terminal: 'DOCK SUD', service: 'CM' },
        { code: '248', driver: 'Diego Salvatierra', terminal: 'TVM', service: 'PP' },
        { code: '305', driver: 'Alejandro Montiel', terminal: 'TPH', service: 'LIVIANO' },
      ],
      terminals: ['DOCK SUD', 'TVM', 'TPH', 'TLC'],
    },
  },
  base: {
    slug: 'base',
    userContext:
      'En taller se coordina de pie entre monitores de oficina, terminales de zona y teléfonos Android en playa. Cada cambio de estado y cada tarea de co-encargados debe leerse al instante sin duplicar cards ni perder trazabilidad.',
    designDecisions: [
      'Qué es y para qué: unificar /coordinacion (J1), /taller (J2/J3) y /qr · BaseQR Android (J2 en campo) sobre un circuito único, incorporando co-encargados multitarea con salida parcial no-destructiva (salio_con_pendientes).',
      'Por qué: en vez de duplicar cards o abrir modales invasivos, la vista móvil particiona en Capa C0 (mine ∩ zone = ∅) «Mis asignaciones» vs. «Zona» y expone el acceso directo «Mis tareas [N]» en cabecera.',
      'Ajustado al entorno: puente WebView ↔ Android en BaseQR con push FCM v1 visible en pantalla bloqueada, animaciones espaciales 100% GPU (CardFlightPortal) respetando prefers-reduced-motion y checklist inline WCAG 2.2.',
    ],
    evolutionNotes:
      'Evolucionó hacia arquitectura multitarea J1/J2/J3, partición C0 sin queries extra y cliente Android BaseQR con notificaciones push FCM v1 y cámara QR calibrada.',
    uiHighlights: [
      {
        title: 'Checklist de co-encargados y salida parcial con pendientes',
        rationale:
          'Permite que cada encargado marque su propia intervención (done/total) y que una unidad salga del box regenerando automáticamente las tareas abiertas de otros co-encargados sin alterar el historial terminado.',
        sourceNote: 'ZoneAsignacionesChecklist.tsx · hotRamBaseService.js',
      },
      {
        title: 'Partición disjunta C0 y acceso «Mis tareas» + BaseQR FCM v1',
        rationale:
          'Separa «Mis asignaciones» del resto de la zona por UUID en memoria (0 egress extra) y conecta notificaciones push FCM v1 en BaseQR directo a la card pendiente.',
        sourceNote: 'pendientesPartition.ts · MisTareasDropdown.tsx · MainActivity.kt',
      },
      {
        title: 'Motion GPU (CardFlightPortal) y traspaso QR en campo',
        rationale:
          'Vuelo espacial translate3d al mover unidades entre columnas y flujo móvil /qr con swipe a Terminados, captura WebView calibrada y etiquetas unificadas.',
        sourceNote: 'CardFlightPortal.tsx · QrPendientesReservadosTab.tsx · QrMobileShell.tsx',
      },
    ],
    mockupFixture: {
      units: [
        { code: 'AE 412 KM', box: 'Box 42', task: 'Frenos eje trasero y purgado ABS', status: 'TRABAJANDO', assignee: 'C. Vega (Mecánico)' },
        { code: 'AD 809 RT', box: 'Box 43', task: 'Cambio filtros, aceite y diagnóstico ECU', status: 'TRABAJANDO', assignee: 'J. Morales (Mecánico)' },
        { code: 'AC 624 VN', box: 'Box 44', task: 'Sensor ABS y alternador', status: 'TRABAJANDO', assignee: 'E. Navarro (Eléctrico)' },
      ],
      staff: [
        { name: 'C. Vega', role: 'Mecánico', box: 'Box 42', busy: true },
        { name: 'J. Morales', role: 'Mecánico', box: 'Box 43', busy: true },
        { name: 'E. Navarro', role: 'Eléctrico', box: 'Box 44', busy: true },
        { name: 'M. Silva', role: 'Mecánico', box: 'Sin box', busy: false },
      ],
    },
  },
  'operativas-mdm': {
    slug: 'operativas-mdm',
    userContext:
      'Entre el dato crudo y los tableros principales vive una capa diaria crítica: alertas oportunas, disponibilidad por zona y teléfonos Android en playa sin fricción ni bloqueos.',
    designDecisions: [
      'Notificaciones de vacío filtradas contra estado de taller y diagrama para disparar avisos solo cuando existe acción real (cero fatiga de alertas).',
      'Pintado automático y webhooks de disponibilidad por zona dentro de Google Sheets para lectura inmediata en la planilla habitual.',
      'MDM (ManageEngine) + APK propio BaseQR tratados como un único producto: modo Kiosk, permisos de cámara preaprobados, retry offline y canal push FCM v1 en lockscreen.',
    ],
    evolutionNotes:
      'Evolucionó desde políticas Kiosk básicas hacia distribución continua de APKs BaseQR (CI/CD + MDM) con notificaciones dirigidas por UUID y sincronización automática por zona.',
    uiHighlights: [],
    mockupFixture: {},
  },
};
