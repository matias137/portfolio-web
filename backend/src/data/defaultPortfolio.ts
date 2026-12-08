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
      'Cruza planillas operativas con lógica fuzzy, orquesta n8n local y Render en paralelo hacia PostgreSQL y resuelve fichas individuales sin fricción.',
    miniFlow: ['Sheets', 'Fuzzy', 'n8n + Render', 'PostgreSQL', 'Ficha UI'],
    stackTags: ['Google Sheets', 'n8n', 'Render', 'PostgreSQL', 'Python'],
    lensTags: ['datos', 'automatizacion', 'logistica', 'funcional', 'qa'],
    sortOrder: 1,
  },
  {
    slug: 'dash',
    kicker: '02 · Hub central de información',
    title: 'DASH',
    subtitle: 'De lectura directa en Sheets a Tablero',
    tier: 'core',
    summary:
      'Centraliza el dato en PostgreSQL para lectura humana inmediata y para surtir otras planillas, con asignación Kanban sin clipping ni parpadeos.',
    miniFlow: ['Fuentes', 'Tablero', 'Lectura + Sheets'],
    stackTags: ['React', 'Vite', 'PostgreSQL', 'SQL', 'Google Sheets'],
    lensTags: ['datos', 'hub', 'ux', 'frontend', 'logistica', 'funcional'],
    sortOrder: 2,
  },
  {
    slug: 'base',
    kicker: '03 · Operativa de taller',
    title: 'BASE',
    subtitle: 'Coordinación de flota en piso y pantalla',
    tier: 'core',
    summary:
      'Tres vistas sincronizadas (/coordinacion, /taller y /mobile) sobre un único circuito de flota: tarjetas progresivas en 3 estados, etiquetas unificadas, gestión de operarios por estación y traspaso QR en campo.',
    miniFlow: ['Coordinación', 'Taller', 'Mobile'],
    stackTags: ['React', 'Vite', 'Node.js', 'ORM', 'WCAG 2.2'],
    lensTags: ['taller', 'flota', 'ux', 'frontend', 'logistica', 'funcional', 'qa', 'soporte'],
    sortOrder: 3,
  },
  {
    slug: 'operativas-mdm',
    kicker: '04 · Operación diaria y campo',
    title: 'Operación Diaria, Sheets & MDM',
    subtitle: 'Alertas, seguimiento por zona y flota Android',
    tier: 'complementary',
    summary:
      'Productos cotidianos integrados al ritmo operativo: alertas puntuales de disponibilidad, lectura geográfica en Sheets y dispositivos listos vía MDM.',
    miniFlow: ['Alertas vacío', 'Viajes por zona', 'MDM Kiosk'],
    stackTags: ['Google Sheets', 'n8n', 'Python', 'ManageEngine MDM', 'Android'],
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
      'Qué es y para qué: conservar Google Sheets como captura diaria y depurar mediante funciones fuzzy contra planillas de referencia antes de escribir en PostgreSQL, dando un único dato confiable.',
      'Por qué: orquestar automatización local junto a Render en paralelo con una cola transaccional para sostener continuidad operativa, respaldo y respuesta inmediata en pantalla.',
      'Ajustado al entorno: copia directa (sin formato) de patentes Mercosur con un clic para pegar en sistemas externos, semáforo de vencimientos y legajo individual con ciclos de kilómetros, Seguridad Vial (ICM/ISP) y calendario con selección Shift+Clic.',
    ],
    evolutionNotes:
      'Absorbe nuevas planillas fuente, métricas de seguridad vial y reglas documentales sin rehacer la interfaz de consulta.',
    uiHighlights: [
      {
        title: 'Calendario de días de diagrama y kilómetros',
        rationale:
          'Integra días de diagrama, alertas de fatiga, puntos de viaje con kilómetros por fecha y selección de rango con Shift+Clic para calcular totales al instante.',
        sourceNote: 'TrimestralCalendar.jsx · individual.css',
      },
      {
        title: 'Ficha unificada con ciclos comparativos e ICM/ISP',
        rationale:
          'Oculta la lista lateral al inspeccionar un legajo e integra ciclos de liquidación y Seguridad Vial (ICM/ISP) en la cabecera.',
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
      'Ajustado al entorno: tarjetas de Libres compactas que se expanden al interactuar, columna VUELVE con retornos del día y Modo Cartelera para pantallas compartidas en oficina.',
    ],
    evolutionNotes:
      'Escala desde visor directo a Hub central capaz de sumar salidas y métricas sin duplicar fuentes.',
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
        title: 'Columna VUELVE y Modo Cartelera TV',
        rationale:
          'Agrupa retornos de Ayer/Hoy/Mañana con insignias de diagrama y estado, permite ajustar columnas y pasa a cartelera ocultando controles de edición.',
        sourceNote: 'ReturnColumn.tsx · KanbanBoard.tsx · Header.tsx',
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
      'En taller se coordina de pie, entre monitores compartidos de oficina, pantallas de zona en piso y celulares en movimiento. Cada cambio de estado debe leerse al instante sin abrir modales invasivos ni perder trazabilidad.',
    designDecisions: [
      'Qué es y para qué: unificar tres vistas sincronizadas (/coordinacion, /taller y /mobile) sobre un único circuito de flota, reemplazando modales invasivos por lectura progresiva en el mismo tablero.',
      'Por qué: en taller se trabaja de pie entre monitores compartidos y teléfonos en movimiento; cada cambio de estado debe leerse al instante sin perder trazabilidad.',
      'Ajustado al entorno: patentes Mercosur con pestañas de OT editables inline, marcas horarias 24h sin cronómetros, asignación de operarios por box y traspaso de unidades por QR en campo.',
    ],
    evolutionNotes:
      'Itera en paralelo con la operación diaria de taller: cada fricción entre coordinación, encargados de zona y piso se absorbe sin fragmentar el modelo de circuito.',
    uiHighlights: [
      {
        title: 'Cards progresivas en 3 estados y edición de OT inline',
        rationale:
          'Permite escanear decenas de unidades en reposo y revelar notas, línea de procesos y edición directa de OT Tractor/Semi sin abandonar el tablero.',
        sourceNote: 'UnitPlaneacionCard.tsx · ProcesoTimelineBar.tsx · UnitLicensePlate.tsx',
      },
      {
        title: 'Badges unificados y pulso de liberación',
        rationale:
          'Muestra de un vistazo intervención activa en otra zona, paso previo en taller, entrega en camino, circuito interrumpido y pulso verde cuando una unidad queda libre para entrar.',
        sourceNote: 'CardInterventionBadge.tsx · CardTimestamp.tsx · cardStatusMeta.ts',
      },
      {
        title: 'Operarios por box y traspaso de unidades por QR',
        rationale:
          'En Taller organiza unidades adentro/afuera y operarios por box, mientras /mobile traslada el flujo al teléfono con swipe a Terminados y escaneo QR.',
        sourceNote: 'ZoneBoxMatrixContainer.tsx · TallerLoginTerminalPage.tsx · QrMobileShell.tsx',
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
      'Entre el dato crudo y los tableros principales vive una capa diaria crítica: alertas oportunas, ubicación por zona y teléfonos corporativos sin fricción.',
    designDecisions: [
      'Notificaciones de vacío disparadas solo cuando existe acción posible, evitando fatiga de alertas.',
      'Seguimiento de viajes agrupado por zona dentro de Google Sheets para lectura inmediata en la planilla habitual.',
      'MDM (ManageEngine) tratado como diseño de producto: modo Kiosk, permisos preconfigurados y despliegue remoto en Android.',
    ],
    evolutionNotes:
      'Ajustes semanales al ritmo de los corredores de viaje, reglas de alerta y nuevos dispositivos en campo.',
    uiHighlights: [],
    mockupFixture: {},
  },
};
