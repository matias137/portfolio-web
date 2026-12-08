export const EOR_TODAY_ISO = '2026-12-06';

export const MESES_NOMBRES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

export const MESES_ABREV = [
  'Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun',
  'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic',
];

const MESES_CICLO = [
  'ene', 'feb', 'mar', 'abr', 'may', 'jun',
  'jul', 'ago', 'sep', 'oct', 'nov', 'dic',
];

export interface TripInfo {
  km: number;
  hr: string;
  tractor: string;
  n_ute: string;
}

export interface SvNivel {
  nivel: 'verde' | 'naranja' | 'rojo' | 'neutral';
  label: string;
}

export interface MonthDiagramaData {
  mes_tab: string;
  anio: number;
  mes_numero: number;
  tira_dias: string;
  icm: number | null;
  isp: number | null;
}

export interface DriverObservation {
  id: string;
  fecha: string;
  unidad_dominio: string;
  evento: string;
  detalle: string;
}

export interface RetornoInfo {
  fecha_retorno: string;
  dias_para_retorno: number;
  retorna_cuando: 'HOY' | 'MAÑANA' | 'PRÓXIMO';
  estado_capacitacion: 'CRÍTICA' | 'ALTA' | 'MEDIA' | 'AL DÍA';
}

export interface EorDriverFull {
  id: string;
  nombre: string;
  iniciales: string;
  avatarBg: string;
  dni: string;
  fecha_alta: string;
  email: string;
  telefono: string;
  telef_corp: string;
  servicio: 'CAMPO' | 'METANOL' | 'LIVIANO' | 'YPF' | 'GLP' | 'GRALES.';
  n_ute: string;
  tractor: string;
  marca_tr: string;
  semi: string;
  marca_semi: string;
  cisternado: string;
  // Documentación conductor
  venc_periodico: string;
  venc_licencia_nacional: string;
  venc_cargas_peligrosas: string;
  venc_psicofisico: string;
  apto_medico_venc: string;
  apto_medico_estado: 'Activo' | 'Observado' | 'Vencido' | 'Pendiente';
  avalado_contratos: string;
  obs_documentacion: string;
  // Documentación unidad (Flota / Diaria)
  vtv_tr: string;
  mas_tr: string;
  vtv_semi: string;
  mas_semi: string;
  // Seguridad Vial Anual
  seguridad_vial_anual: {
    anio: number;
    icm_promedio: number;
    isp_promedio: number;
  };
  // Retorno & KM del día contexto
  retorno_info: RetornoInfo | null;
  km_hoy: { km_totales: number; hoja_ruta: string; dominio: string } | null;
  observaciones: DriverObservation[];
  monthsMap: Record<string, MonthDiagramaData>;
  tripsMap: Record<string, TripInfo>;
}

export function clasificarIcm(icm: number | null | undefined): SvNivel {
  if (icm === null || icm === undefined || Number.isNaN(icm)) {
    return { nivel: 'neutral', label: 'Sin datos' };
  }
  if (icm < 0.08) return { nivel: 'verde', label: 'Bajo Riesgo' };
  if (icm <= 0.12) return { nivel: 'naranja', label: 'Riesgo Medio' };
  return { nivel: 'rojo', label: 'Alto Riesgo' };
}

export function clasificarIsp(isp: number | null | undefined): SvNivel {
  if (isp === null || isp === undefined || Number.isNaN(isp)) {
    return { nivel: 'neutral', label: 'Sin datos' };
  }
  if (isp < 1.2) return { nivel: 'verde', label: 'Excelente' };
  if (isp <= 1.5) return { nivel: 'naranja', label: 'Atención' };
  return { nivel: 'rojo', label: 'Crítico' };
}

export function getBaseState(val: string | undefined | null): string {
  if (!val || val === '-' || val === '0') return '';
  const str = String(val).toUpperCase().trim();
  if (str.includes('+')) return str.split('+')[0].trim();
  return str;
}

export function getNovedadCode(val: string | undefined | null): string {
  if (!val || val === '-' || val === '0') return 'default';
  const base = getBaseState(val);
  if (!base) return 'default';

  if (base === 'FSF' || base.startsWith('FSF')) return 'fsf';
  if (['F', 'FRANCO', 'RPT'].includes(base) || base.startsWith('F')) return 'f';
  if (base === 'VSF' || base.startsWith('VSF')) return 'vsf';
  if (['V', 'VACACIONES'].includes(base) || base.startsWith('V')) return 'v';
  if (base === 'ART') return 'art';
  if (base === 'IND' || base === 'IIND' || base.startsWith('IND')) return 'ind';
  if (base === 'S' || base.startsWith('SUSP')) return 's';
  if (base === 'A') return 'a';
  if (base === 'E' || base.startsWith('MED') || base === 'LIC') return 'e';
  if (base === 'O' || base === 'OPERATIVO' || base === 'ACTIVO' || !Number.isNaN(Number(base))) {
    return 'act';
  }
  return 'default';
}

export function getDiagramaStatusClasses(val: string | undefined | null): string {
  const code = getNovedadCode(val);
  if (code === 'act' && val) {
    const num = parseInt(getBaseState(val), 10);
    if (!Number.isNaN(num)) {
      if (num >= 22) return 'novedad-act fatiga-crit';
      if (num >= 18) return 'novedad-act fatiga-warn';
    }
  }
  return `novedad-${code}`;
}

export function getDiagramaCicloFechas(refIso = EOR_TODAY_ISO) {
  const d = new Date(`${refIso}T12:00:00`);
  const year = d.getFullYear();
  const month = d.getMonth();
  const day = d.getDate();

  let dDesde: Date;
  let dHasta: Date;
  if (day >= 26) {
    dDesde = new Date(year, month, 26);
    dHasta = new Date(year, month + 1, 25);
  } else {
    dDesde = new Date(year, month - 1, 26);
    dHasta = new Date(year, month, 25);
  }

  const startIso = `${dDesde.getFullYear()}-${String(dDesde.getMonth() + 1).padStart(2, '0')}-26`;
  const endIso = `${dHasta.getFullYear()}-${String(dHasta.getMonth() + 1).padStart(2, '0')}-25`;
  const label = `${MESES_CICLO[dDesde.getMonth()]} 26 - ${MESES_CICLO[dHasta.getMonth()]} 25`;

  return { startIso, endIso, label };
}

export function calcularCiclosComparativos(
  tripsMap: Record<string, TripInfo>,
  refIso = EOR_TODAY_ISO
) {
  const cicloActual = getDiagramaCicloFechas(refIso);
  const dPrev = new Date(`${cicloActual.startIso}T12:00:00`);
  dPrev.setDate(dPrev.getDate() - 1);
  const prevRefIso = dPrev.toISOString().substring(0, 10);
  const cicloAnterior = getDiagramaCicloFechas(prevRefIso);

  let kmActual = 0;
  let kmAnterior = 0;

  for (const [isoDate, trip] of Object.entries(tripsMap)) {
    const k = Number(trip?.km) || 0;
    if (k <= 0) continue;
    if (isoDate >= cicloActual.startIso && isoDate <= cicloActual.endIso) {
      kmActual += k;
    } else if (isoDate >= cicloAnterior.startIso && isoDate <= cicloAnterior.endIso) {
      kmAnterior += k;
    }
  }

  return {
    actual: { km: Math.round(kmActual * 100) / 100, label: cicloActual.label },
    anterior: { km: Math.round(kmAnterior * 100) / 100, label: cicloAnterior.label },
  };
}

export type DateStatus = 'vencido' | 'por_vencer' | 'vigente' | 's_d';

export function evaluateDateStatus(
  dateVal: string | null | undefined,
  warningDays = 30,
  refIso = EOR_TODAY_ISO
): { status: DateStatus; diffDays: number | null; label: string } {
  if (!dateVal) return { status: 's_d', diffDays: null, label: 'S/D' };
  const today = new Date(`${refIso}T00:00:00`);
  const target = new Date(`${dateVal.substring(0, 10)}T00:00:00`);
  if (Number.isNaN(target.getTime())) return { status: 's_d', diffDays: null, label: 'S/D' };

  const diffDays = Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return { status: 'vencido', diffDays, label: 'VENCIDO' };
  if (diffDays <= warningDays) return { status: 'por_vencer', diffDays, label: 'POR VENCER' };
  return { status: 'vigente', diffDays, label: 'VIGENTE' };
}

export function formatDateAR(iso: string | null | undefined): string {
  if (!iso) return 'S/D';
  const parts = iso.substring(0, 10).split('-');
  if (parts.length !== 3) return iso;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function formatAltaDate(iso: string): string {
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const day = parseInt(parts[2], 10);
  const mIdx = parseInt(parts[1], 10) - 1;
  return `${day} ${MESES_ABREV[mIdx]?.toUpperCase() || ''} ${parts[0]}`;
}

export interface UnifiedVencItem {
  id: string;
  grupo: 'conductor' | 'unidad';
  nombre: string;
  rawFecha: string;
  formattedDate: string;
  status: DateStatus;
  diffDays: number | null;
  tooltip: string;
}

export function buildUnifiedVencimientos(driver: EorDriverFull, refIso = EOR_TODAY_ISO) {
  const raw: Array<{ id: string; grupo: 'conductor' | 'unidad'; nombre: string; rawFecha: string }> = [
    { id: 'periodico', grupo: 'conductor', nombre: 'Periódico', rawFecha: driver.venc_periodico },
    { id: 'licencia', grupo: 'conductor', nombre: 'Licencia Nac.', rawFecha: driver.venc_licencia_nacional },
    { id: 'cargas_pel', grupo: 'conductor', nombre: 'Certificado M.P', rawFecha: driver.venc_cargas_peligrosas },
    { id: 'apto_medico', grupo: 'conductor', nombre: 'Apto Médico', rawFecha: driver.apto_medico_venc },
    { id: 'vtv_tr', grupo: 'unidad', nombre: 'VTV Tractor', rawFecha: driver.vtv_tr },
    { id: 'mas_tr', grupo: 'unidad', nombre: 'MASS Tractor', rawFecha: driver.mas_tr },
    { id: 'vtv_semi', grupo: 'unidad', nombre: 'VTV Semi', rawFecha: driver.vtv_semi },
    { id: 'mas_semi', grupo: 'unidad', nombre: 'MASS Semi', rawFecha: driver.mas_semi },
  ];

  const items: UnifiedVencItem[] = raw.map((it) => {
    const ev = evaluateDateStatus(it.rawFecha, 30, refIso);
    const formattedDate = formatDateAR(it.rawFecha);
    const tooltip =
      ev.status === 'vencido'
        ? `Vencido hace ${Math.abs(ev.diffDays ?? 0)} días (${formattedDate})`
        : ev.status === 'por_vencer'
          ? `Vence en ${ev.diffDays} días (< 1 mes) (${formattedDate})`
          : `Vigente hasta ${formattedDate} (${ev.diffDays} días restantes)`;
    return { ...it, formattedDate, status: ev.status, diffDays: ev.diffDays, tooltip };
  });

  const docVencidos = items.filter((i) => i.grupo === 'conductor' && i.status === 'vencido').length;
  const uniVencidos = items.filter((i) => i.grupo === 'unidad' && i.status === 'vencido').length;
  const docPorVencer = items.filter((i) => i.grupo === 'conductor' && i.status === 'por_vencer').length;
  const uniPorVencer = items.filter((i) => i.grupo === 'unidad' && i.status === 'por_vencer').length;

  let globalStatus: DateStatus = 'vigente';
  let badgeLabel = 'AL DÍA';

  if (docVencidos + uniVencidos > 0) {
    globalStatus = 'vencido';
    if (docVencidos > 0 && uniVencidos > 0) badgeLabel = 'DOCS Y UNIDAD';
    else if (docVencidos > 0) badgeLabel = 'DOCS VENCIDOS';
    else badgeLabel = 'UNIDAD VENCIDA';
  } else if (docPorVencer + uniPorVencer > 0) {
    globalStatus = 'por_vencer';
    if (docPorVencer > 0 && uniPorVencer > 0) badgeLabel = 'DOCS Y UNIDAD (1m)';
    else if (docPorVencer > 0) badgeLabel = 'DOCS (1m)';
    else badgeLabel = 'UNIDAD (1m)';
  }

  return {
    items,
    globalStatus,
    badgeLabel,
    docVencidos,
    uniVencidos,
    docPorVencer,
    uniPorVencer,
  };
}

/**
 * Generador determinístico de 13 meses (Ene-26 a Ene-27) de diagramas y viajes con KM
 * para que tanto 90 Días (Nov-26 / Dic-26 / Ene-27) como 12 Meses (Año 2026) reflejen
 * exactamente la operativa real de EOR con puntos de kilómetros (.day-dot-km) y fatiga 18/22+.
 */
function buildDriverCalendar(opts: {
  seed: number;
  tractor: string;
  n_ute: string;
  baseIcm: number;
  baseIsp: number;
  nov26: string[];
  dic26: string[];
  ene27: string[];
  oct26Override?: string[];
  todayKm?: { km: number; hr: string } | null;
}) {
  const monthsMap: Record<string, MonthDiagramaData> = {};
  const tripsMap: Record<string, TripInfo> = {};

  const monthSpecs: Array<{ year: number; monthIdx: number }> = [];
  for (let m = 0; m < 12; m++) monthSpecs.push({ year: 2026, monthIdx: m });
  monthSpecs.push({ year: 2027, monthIdx: 0 });

  let hrCounter = 1620 + opts.seed * 41;

  for (const { year, monthIdx } of monthSpecs) {
    const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
    const tabKey = `${MESES_ABREV[monthIdx]}-${String(year).slice(-2)}`;

    let days: string[] = [];
    if (tabKey === 'Nov-26') {
      days = opts.nov26.slice(0, daysInMonth);
    } else if (tabKey === 'Dic-26') {
      days = opts.dic26.slice(0, daysInMonth);
    } else if (tabKey === 'Ene-27') {
      days = opts.ene27.slice(0, daysInMonth);
    } else if (tabKey === 'Oct-26' && opts.oct26Override) {
      days = opts.oct26Override.slice(0, daysInMonth);
    } else {
      // Patrón operativo realista 14x4 / 18x4 con vacaciones o novedad puntual en el año
      const phase = (monthIdx * 7 + opts.seed * 5) % 20;
      let run = (phase % 14) + 1;
      let restLeft = 0;
      for (let d = 1; d <= daysInMonth; d++) {
        if (monthIdx === 1 && opts.seed === 6 && d >= 10 && d <= 16) {
          days.push('V');
          run = 1;
          continue;
        }
        if (monthIdx === 6 && opts.seed === 2 && d >= 12 && d <= 15) {
          days.push('E');
          run = 1;
          continue;
        }
        if (monthIdx === 7 && opts.seed === 6 && d >= 5 && d <= 6) {
          days.push('S');
          run = 1;
          continue;
        }
        if (monthIdx === 8 && opts.seed === 5 && d === 14) {
          days.push('IND');
          run = 1;
          continue;
        }
        if (restLeft > 0) {
          days.push(restLeft === 1 && d % 3 === 0 ? 'FSF' : 'F');
          restLeft--;
        } else {
          days.push(String(run));
          const maxStretch = opts.seed === 5 ? 22 : opts.seed === 1 ? 19 : 16;
          if (run >= maxStretch) {
            restLeft = 4;
            run = 1;
          } else {
            run++;
          }
        }
      }
    }

    while (days.length < daysInMonth) days.push('-');

    const delta = ((monthIdx + opts.seed) % 3 - 1) * 0.01;
    const isFuture = year === 2027 || (year === 2026 && monthIdx > 11);

    monthsMap[tabKey] = {
      mes_tab: tabKey,
      anio: year,
      mes_numero: monthIdx + 1,
      tira_dias: days.join(','),
      icm: isFuture ? null : Math.max(0.02, Math.round((opts.baseIcm + delta) * 100) / 100),
      isp: isFuture ? null : Math.max(0.75, Math.round((opts.baseIsp + delta * 6) * 100) / 100),
    };

    // Poblar tripsMap (puntos de kilómetros .day-dot-km) para días trabajados hasta hoy (2026-12-06)
    const monthStr = String(monthIdx + 1).padStart(2, '0');
    days.forEach((raw, idx) => {
      const dayNum = idx + 1;
      const iso = `${year}-${monthStr}-${String(dayNum).padStart(2, '0')}`;
      if (iso > EOR_TODAY_ISO) return;

      if (iso === EOR_TODAY_ISO && opts.todayKm) {
        tripsMap[iso] = {
          km: opts.todayKm.km,
          hr: opts.todayKm.hr,
          tractor: opts.tractor,
          n_ute: opts.n_ute,
        };
        return;
      }

      const code = getNovedadCode(raw);
      if (code === 'act') {
        const hash = (dayNum * 13 + monthIdx * 7 + opts.seed * 17) % 10;
        if (hash !== 0 && hash !== 4) {
          hrCounter += 1;
          const kmBase = 340 + ((dayNum * 37 + opts.seed * 53 + monthIdx * 19) % 310);
          tripsMap[iso] = {
            km: Math.round(kmBase / 5) * 5,
            hr: String(hrCounter),
            tractor: opts.tractor,
            n_ute: opts.n_ute,
          };
        }
      }
    });
  }

  return { monthsMap, tripsMap };
}

export const INITIAL_EOR_DRIVERS: EorDriverFull[] = [
  // 1. Martín Pereyra — Día 19 (fatiga-warn), Licencia por vencer 18d + Periódico 64d (Cruce 90d!)
  (() => {
    const cal = buildDriverCalendar({
      seed: 1,
      tractor: 'AE 412 KM',
      n_ute: '412',
      baseIcm: 0.06,
      baseIsp: 1.12,
      oct26Override: [
        '6','7','8','9','10','11','12','13','14','15','16','17','18','19',
        'F','F','F','F','1','2','3','4','5','6','7','8','9','10','11','12','13',
      ],
      nov26: [
        '14','15','16','17','18','F','F','F','FSF',
        '1','2','3','4','5','6','7','8','9','10','11','12','13',
        'F','F','F','F','1','2','3','4',
      ],
      dic26: [
        '14','15','16','17','18','19','20','21',
        'F','F','F','F','FSF',
        '1','2','3','4','5','6','7','8','9','10','11','12','13','14','15',
        'F','F','F',
      ],
      ene27: [
        'F','1','2','3','4','5','6','7','8','9',
        'V','V','V','V','V','V','V','VSF','VSF',
        '1','2','3','4','5','6','7','8','9','10','11','12',
      ],
      todayKm: { km: 485, hr: '1842' },
    });
    return {
      id: '1',
      nombre: 'Martín Pereyra',
      iniciales: 'MP',
      avatarBg: '#19407e',
      dni: '31.482.910',
      fecha_alta: '2022-03-14',
      email: 'm.pereyra@logistica-eor.com',
      telefono: '299-418-2910',
      telef_corp: '299-504-0412',
      servicio: 'CAMPO',
      n_ute: '412',
      tractor: 'AE 412 KM',
      marca_tr: 'SCANIA R450',
      semi: 'AE 882 ZP',
      marca_semi: 'HEIL',
      cisternado: '37.000 L',
      venc_periodico: '2027-02-08',
      venc_licencia_nacional: '2026-12-24',
      venc_cargas_peligrosas: '2027-05-18',
      venc_psicofisico: '2027-04-10',
      apto_medico_venc: '2027-08-20',
      apto_medico_estado: 'Activo',
      avalado_contratos: 'YPF - SHELL - PAE',
      obs_documentacion: 'Coordinar turno conjunto Licencia + Periódico antes del 20/12.',
      vtv_tr: '2027-03-15',
      mas_tr: '2027-01-22',
      vtv_semi: '2026-12-28',
      mas_semi: '2027-04-05',
      seguridad_vial_anual: { anio: 2026, icm_promedio: 0.06, isp_promedio: 1.12 },
      retorno_info: null,
      km_hoy: { km_totales: 485, hoja_ruta: '1842', dominio: 'AE 412 KM' },
      observaciones: [
        { id: 'o1', fecha: '02/12/2026', unidad_dominio: 'AE 412 KM', evento: 'Vencimientos', detalle: 'Se notificó ventana conjunta Licencia (18d) + Periódico (64d).' },
        { id: 'o2', fecha: '18/11/2026', unidad_dominio: 'AE 882 ZP', evento: 'Control Cisterna', detalle: 'Inspección visual de válvulas de descarga aprobada sin novedades.' },
      ],
      ...cal,
    };
  })(),

  // 2. Lucas Quiroga — Licencia E (enfermedad), Vencido en Licencia (-4d) y VTV Tractor, Retorna MAÑANA con Cap CRÍTICA
  (() => {
    const cal = buildDriverCalendar({
      seed: 2,
      tractor: 'AD 809 RT',
      n_ute: '809',
      baseIcm: 0.1,
      baseIsp: 1.38,
      oct26Override: [
        '1','2','3','4','5','6','7','8','9','10','ART','ART','ART','ART','ART',
        'F','F','1','2','3','4','5','6','7','8','9','10','11','12','F','F',
      ],
      nov26: [
        '1','2','3','4','5','6','7','8','9','10','11','12','13','14','15',
        'F','F','F','F','1','2','3','4','5','6','7','8','9','10','11',
      ],
      dic26: [
        '12','13','E','E','E','E',
        '1','2','3','4','5','6','7','8','9','10','11','12','13','14',
        'F','F','F','F','1','2','3','4','5','6','7',
      ],
      ene27: [
        '8','9','10','11','12','13','14','15','F','F','F','F',
        '1','2','3','4','5','6','7','8','9','10','11','12','13','14','F','F','F','1','2',
      ],
      todayKm: null,
    });
    return {
      id: '2',
      nombre: 'Lucas Quiroga',
      iniciales: 'LQ',
      avatarBg: '#9f1239',
      dni: '29.814.305',
      fecha_alta: '2020-08-05',
      email: 'l.quiroga@logistica-eor.com',
      telefono: '299-461-8809',
      telef_corp: '299-504-0809',
      servicio: 'METANOL',
      n_ute: '809',
      tractor: 'AD 809 RT',
      marca_tr: 'VOLVO FH 460',
      semi: 'AD 319 CK',
      marca_semi: 'BONANO',
      cisternado: '40.000 L',
      venc_periodico: '2027-01-17',
      venc_licencia_nacional: '2026-12-02',
      venc_cargas_peligrosas: '2027-03-11',
      venc_psicofisico: '2026-12-20',
      apto_medico_venc: '2026-12-18',
      apto_medico_estado: 'Observado',
      avalado_contratos: 'YPF - METANOL',
      obs_documentacion: 'Requiere renovación urgente de Licencia antes de reincorporación.',
      vtv_tr: '2026-11-28',
      mas_tr: '2027-02-14',
      vtv_semi: '2027-06-10',
      mas_semi: '2027-01-04',
      seguridad_vial_anual: { anio: 2026, icm_promedio: 0.1, isp_promedio: 1.38 },
      retorno_info: {
        fecha_retorno: '2026-12-07',
        dias_para_retorno: 1,
        retorna_cuando: 'MAÑANA',
        estado_capacitacion: 'CRÍTICA',
      },
      km_hoy: null,
      observaciones: [
        { id: 'o3', fecha: '03/12/2026', unidad_dominio: 'AD 809 RT', evento: 'Licencia Médica', detalle: 'Certificado médico por 4 días (03/12 al 06/12). Retoma el 07/12.' },
        { id: 'o4', fecha: '29/11/2026', unidad_dominio: 'AD 809 RT', evento: 'Taller / VTV', detalle: 'Revisión válvula de freno en eje trasero previo a re-inspección VTV.' },
      ],
      ...cal,
    };
  })(),

  // 3. Sergio Medina — Día 23 (fatiga-crit ROJO!), ICM/ISP rojo, 612 km hoy
  (() => {
    const cal = buildDriverCalendar({
      seed: 5,
      tractor: 'AG 251 DQ',
      n_ute: '251',
      baseIcm: 0.14,
      baseIsp: 1.56,
      nov26: [
        '10','11','12','13','14','15','16','17','18','F','F','F','F',
        '1','2','3','4','5','6','7','8','9','10','11','12','13','14','15','16','17',
      ],
      dic26: [
        '18','19','20','21','22','23','24',
        'F','F','F','F','F','FSF',
        '1','2','3','4','5','6','7','8','9','10','11','12','13','14',
        'F','F','F','F',
      ],
      ene27: [
        '1','2','3','4','5','6','7','8','9','10','11','12','13','14',
        'F','F','F','F','1','2','3','4','5','6','7','8','9','10','11','12','13',
      ],
      todayKm: { km: 612, hr: '1859' },
    });
    return {
      id: '5',
      nombre: 'Sergio Medina',
      iniciales: 'SM',
      avatarBg: '#b91c1c',
      dni: '33.790.118',
      fecha_alta: '2023-05-22',
      email: 's.medina@logistica-eor.com',
      telefono: '299-422-3790',
      telef_corp: '299-504-0251',
      servicio: 'YPF',
      n_ute: '251',
      tractor: 'AG 251 DQ',
      marca_tr: 'MERCEDES ACTROS 2645',
      semi: 'AG 511 NW',
      marca_semi: 'HERMANN',
      cisternado: '38.000 L',
      venc_periodico: '2027-03-28',
      venc_licencia_nacional: '2027-03-08',
      venc_cargas_peligrosas: '2027-07-12',
      venc_psicofisico: '2027-06-04',
      apto_medico_venc: '2027-09-15',
      apto_medico_estado: 'Activo',
      avalado_contratos: 'YPF - AXION',
      obs_documentacion: 'Alerta de fatiga acumulada (23 días): programar descanso obligatorio el 08/12.',
      vtv_tr: '2027-04-20',
      mas_tr: '2027-05-11',
      vtv_semi: '2027-03-30',
      mas_semi: '2027-05-18',
      seguridad_vial_anual: { anio: 2026, icm_promedio: 0.14, isp_promedio: 1.56 },
      retorno_info: null,
      km_hoy: { km_totales: 612, hoja_ruta: '1859', dominio: 'AG 251 DQ' },
      observaciones: [
        { id: 'o5', fecha: '05/12/2026', unidad_dominio: 'AG 251 DQ', evento: 'Seguridad Vial', detalle: 'Revisión de eventos ICM de noviembre y feedback de conducción preventiva.' },
      ],
      ...cal,
    };
  })(),

  // 4. Roberto Benítez — Día 8 (novedad-act normal azul), Todo al día, excelente ICM/ISP
  (() => {
    const cal = buildDriverCalendar({
      seed: 3,
      tractor: 'AF 193 PL',
      n_ute: '193',
      baseIcm: 0.04,
      baseIsp: 0.96,
      nov26: [
        '3','4','5','6','7','8','9','10','11','12','13','14','15',
        'F','F','F','F','1','2','3','4','5','6','7','F','F','F','F','1','2',
      ],
      dic26: [
        '3','4','5','6','7','8','9','10','11','12','13','14','15','16',
        'F','F','F','F','1','2','3','4','5','6','7','8','9','10','11','F','F',
      ],
      ene27: [
        'F','F','1','2','3','4','5','6','7','8','9','10','11','12','13','14',
        'F','F','F','F','1','2','3','4','5','6','7','8','9','10','11',
      ],
      todayKm: { km: 340, hr: '1848' },
    });
    return {
      id: '3',
      nombre: 'Roberto Benítez',
      iniciales: 'RB',
      avatarBg: '#047857',
      dni: '34.129.662',
      fecha_alta: '2021-11-10',
      email: 'r.benitez@logistica-eor.com',
      telefono: '299-473-1296',
      telef_corp: '299-504-0193',
      servicio: 'LIVIANO',
      n_ute: '193',
      tractor: 'AF 193 PL',
      marca_tr: 'IVECO STRALIS 440',
      semi: 'AF 640 LM',
      marca_semi: 'SOLA Y BRUSA',
      cisternado: '35.000 L',
      venc_periodico: '2027-06-14',
      venc_licencia_nacional: '2027-04-30',
      venc_cargas_peligrosas: '2027-08-22',
      venc_psicofisico: '2027-05-19',
      apto_medico_venc: '2027-10-01',
      apto_medico_estado: 'Activo',
      avalado_contratos: 'YPF - SHELL - PUMA',
      obs_documentacion: 'Documentación y certificaciones completamente al día.',
      vtv_tr: '2027-05-12',
      mas_tr: '2027-04-28',
      vtv_semi: '2027-06-02',
      mas_semi: '2027-05-25',
      seguridad_vial_anual: { anio: 2026, icm_promedio: 0.04, isp_promedio: 0.96 },
      retorno_info: null,
      km_hoy: { km_totales: 340, hoja_ruta: '1848', dominio: 'AF 193 PL' },
      observaciones: [],
      ...cal,
    };
  })(),

  // 5. Gabriel Ferreyra — Franco (F), Retorna HOY (Cap ALTA), Licencia 26d + Periódico 78d (Cruce!)
  (() => {
    const cal = buildDriverCalendar({
      seed: 4,
      tractor: 'AC 624 VN',
      n_ute: '624',
      baseIcm: 0.07,
      baseIsp: 1.18,
      nov26: [
        '1','2','3','4','5','6','7','8','9','10','11','12','13','14',
        'F','F','F','F','1','2','3','4','5','6','7','8','9','10','11','12',
      ],
      dic26: [
        '13','14','F','F','F','F',
        '1','2','3','4','5','6','7','8','9','10','11','12','13','14','15','16',
        'F','F','F','F','1','2','3','4','5',
      ],
      ene27: [
        '6','7','8','9','10','11','12','13','14','F','F','F','FSF',
        '1','2','3','4','5','6','7','8','9','10','11','12','13','14','F','F','F','F',
      ],
      todayKm: null,
    });
    return {
      id: '4',
      nombre: 'Gabriel Ferreyra',
      iniciales: 'GF',
      avatarBg: '#4338ca',
      dni: '30.551.204',
      fecha_alta: '2021-01-19',
      email: 'g.ferreyra@logistica-eor.com',
      telefono: '299-455-1204',
      telef_corp: '299-504-0624',
      servicio: 'GLP',
      n_ute: '624',
      tractor: 'AC 624 VN',
      marca_tr: 'SCANIA G410',
      semi: 'AC 207 TR',
      marca_semi: 'CISTERNAS SUR',
      cisternado: '42.000 L',
      venc_periodico: '2027-02-22',
      venc_licencia_nacional: '2027-01-01',
      venc_cargas_peligrosas: '2027-04-14',
      venc_psicofisico: '2027-03-09',
      apto_medico_venc: '2027-07-02',
      apto_medico_estado: 'Activo',
      avalado_contratos: 'YPF GAS - TOTAL',
      obs_documentacion: 'Retoma turno hoy; turno médico unificado sugerido por ventana de 90 días.',
      vtv_tr: '2027-02-19',
      mas_tr: '2027-03-10',
      vtv_semi: '2027-01-29',
      mas_semi: '2027-03-10',
      seguridad_vial_anual: { anio: 2026, icm_promedio: 0.07, isp_promedio: 1.18 },
      retorno_info: {
        fecha_retorno: '2026-12-06',
        dias_para_retorno: 0,
        retorna_cuando: 'HOY',
        estado_capacitacion: 'ALTA',
      },
      km_hoy: null,
      observaciones: [
        { id: 'o6', fecha: '01/12/2026', unidad_dominio: 'AC 624 VN', evento: 'Capacitación', detalle: 'Pendiente módulo Humand de descarga segura GLP antes del 10/12.' },
      ],
      ...cal,
    };
  })(),

  // 6. Diego Salvatierra — Vacaciones (V), Retorna en 3d (Cap MEDIA), incluye S/A/IND en el año
  (() => {
    const cal = buildDriverCalendar({
      seed: 6,
      tractor: 'AE 718 HR',
      n_ute: '718',
      baseIcm: 0.09,
      baseIsp: 1.24,
      oct26Override: [
        '1','2','3','4','5','6','7','8','9','10','11','12','A','S','S',
        '1','2','3','4','5','6','7','8','9','10','11','12','F','F','F','F',
      ],
      nov26: [
        '1','2','3','4','5','6','7','8','9','10','11','12','13','14','15',
        'F','F','F','F','1','2','3','4','5','6','7','8','9','V','V',
      ],
      dic26: [
        'V','V','V','V','V','V','V','VSF',
        '1','2','3','4','5','6','7','8','9','10','11','12','13','14','15',
        'F','F','F','F','1','2','3','4',
      ],
      ene27: [
        '5','6','7','8','9','10','11','12','13','14','F','F','F','F',
        '1','2','3','4','5','6','7','8','9','10','11','12','13','14','F','F','F',
      ],
      todayKm: null,
    });
    return {
      id: '6',
      nombre: 'Diego Salvatierra',
      iniciales: 'DS',
      avatarBg: '#0f766e',
      dni: '28.943.771',
      fecha_alta: '2019-06-03',
      email: 'd.salvatierra@logistica-eor.com',
      telefono: '299-494-3771',
      telef_corp: '',
      servicio: 'GRALES.',
      n_ute: '718',
      tractor: 'AE 718 HR',
      marca_tr: 'VOLVO FM 420',
      semi: 'AE 403 BV',
      marca_semi: 'LAMBERT',
      cisternado: '36.000 L',
      venc_periodico: '2027-02-28',
      venc_licencia_nacional: '2027-02-05',
      venc_cargas_peligrosas: '2027-06-15',
      venc_psicofisico: '2027-05-02',
      apto_medico_venc: '2027-09-10',
      apto_medico_estado: 'Activo',
      avalado_contratos: 'YPF - GRALES.',
      obs_documentacion: 'En licencia anual ordinaria hasta el 08/12.',
      vtv_tr: '2027-01-03',
      mas_tr: '2027-04-12',
      vtv_semi: '2027-03-22',
      mas_semi: '2027-04-12',
      seguridad_vial_anual: { anio: 2026, icm_promedio: 0.09, isp_promedio: 1.24 },
      retorno_info: {
        fecha_retorno: '2026-12-09',
        dias_para_retorno: 3,
        retorna_cuando: 'PRÓXIMO',
        estado_capacitacion: 'MEDIA',
      },
      km_hoy: null,
      observaciones: [
        { id: 'o7', fecha: '27/11/2026', unidad_dominio: 'AE 718 HR', evento: 'Vacaciones', detalle: 'Inicio de período vacacional 29/11 al 08/12. Retoma 09/12.' },
      ],
      ...cal,
    };
  })(),
];
