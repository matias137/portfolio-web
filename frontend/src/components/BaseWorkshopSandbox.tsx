import { useCallback, useState } from 'react';
import {
  INITIAL_BASE_CARDS,
  INITIAL_BASE_TIMELINES,
  INITIAL_CATALOG_AVAILABLE,
  INITIAL_IDLE_ITEMS,
  INITIAL_MECANICA_BOXES,
  INITIAL_MECANICA_OPERARIOS,
  INITIAL_TERMINADOS_CIRCUITOS,
  type BaseCatalogUnit,
  type BaseCircuitoTerminado,
  type BaseCircuitoTimelineStep,
  type BaseEstadoBox,
  type BaseIdleDockItem,
  type BasePlaneacionCard,
  type BaseTallerOperario,
} from '../data/baseFixture';
import { BaseCoordinacionView } from './base/BaseCoordinacionView';
import { BaseTallerView } from './base/BaseTallerView';
import { BaseQrMobileView } from './base/BaseQrMobileView';

type BaseView = 'coordinacion' | 'taller' | 'qr';

interface BaseWorkshopSandboxProps {
  fixture?: Record<string, unknown>;
}

export function BaseWorkshopSandbox(_props: BaseWorkshopSandboxProps) {
  const [view, setView] = useState<BaseView>('coordinacion');
  const [cards, setCards] = useState<BasePlaneacionCard[]>(INITIAL_BASE_CARDS);
  const [idleItems, setIdleItems] = useState<BaseIdleDockItem[]>(INITIAL_IDLE_ITEMS);
  const [terminados] = useState<BaseCircuitoTerminado[]>(INITIAL_TERMINADOS_CIRCUITOS);
  const [timelines, setTimelines] = useState<Record<string, BaseCircuitoTimelineStep[]>>(
    INITIAL_BASE_TIMELINES
  );
  const [operarios, setOperarios] = useState<BaseTallerOperario[]>(INITIAL_MECANICA_OPERARIOS);
  const [catalog, setCatalog] = useState<BaseCatalogUnit[]>(INITIAL_CATALOG_AVAILABLE);

  const handleAddNote = useCallback(
    (
      targetId: string,
      circuitoId: string,
      text: string,
      location: string,
      author: string | null
    ) => {
      const note = {
        id: `n-${Date.now()}`,
        texto: text,
        usuario_id: author ? 'usr-demo' : null,
        usuario: author,
        location,
        timestamp: new Date().toISOString(),
      };
      setCards((prev) =>
        prev.map((c) =>
          c.proceso_id === targetId || c.circuito_id === circuitoId
            ? { ...c, notes: [...c.notes, note], notes_count: c.notes.length + 1 }
            : c
        )
      );
      setIdleItems((prev) =>
        prev.map((it) =>
          it.targetId === targetId || it.circuito_id === circuitoId
            ? { ...it, notes: [...it.notes, note], notes_count: it.notes.length + 1 }
            : it
        )
      );
    },
    []
  );

  const handleUpdateNumbers = useCallback(
    (circuitoId: string, patch: { tractorN?: string | null; semiN?: string | null }) => {
      setCards((prev) =>
        prev.map((c) =>
          c.circuito_id === circuitoId
            ? {
                ...c,
                tractor_n: patch.tractorN !== undefined ? patch.tractorN : c.tractor_n,
                semi_n: patch.semiN !== undefined ? patch.semiN : c.semi_n,
              }
            : c
        )
      );
      setIdleItems((prev) =>
        prev.map((it) =>
          it.circuito_id === circuitoId
            ? {
                ...it,
                tractor_n: patch.tractorN !== undefined ? patch.tractorN : it.tractor_n,
                semi_n: patch.semiN !== undefined ? patch.semiN : it.semi_n,
              }
            : it
        )
      );
    },
    []
  );

  const handleReorderTimeline = useCallback(
    (circuitoId: string, orderedPreasignadoIds: string[]) => {
      setTimelines((prev) => {
        const steps = prev[circuitoId];
        if (!steps) return prev;
        const preById = new Map(
          steps.filter((s) => s.status === 'PREASIGNADO').map((s) => [s.proceso_id, s])
        );
        const reordered = orderedPreasignadoIds
          .map((id) => preById.get(id))
          .filter((s): s is BaseCircuitoTimelineStep => Boolean(s));
        let cursor = 0;
        const nextSteps = steps.map((s) =>
          s.status === 'PREASIGNADO' && cursor < reordered.length ? reordered[cursor++] : s
        );
        return { ...prev, [circuitoId]: nextSteps };
      });
    },
    []
  );

  const handleUndoCard = useCallback((card: BasePlaneacionCard) => {
    setCards((prev) => prev.filter((c) => c.proceso_id !== card.proceso_id));
  }, []);

  const handleAddCatalogUnit = useCallback((unit: BaseCatalogUnit) => {
    const nowIso = new Date().toISOString();
    const circId = `circ-new-${Date.now()}`;
    setIdleItems((prev) => [
      {
        key: `idle-${circId}`,
        tier: 'SIN_ASIGNACION',
        targetId: circId,
        circuito_id: circId,
        n_ute: unit.n_ute,
        tractor_plate: unit.tractor_plate,
        semi_plate: unit.semi_plate,
        tractor_n: null,
        semi_n: null,
        zone_name: null,
        box_name: null,
        timestamp: nowIso,
        created_at: nowIso,
        notes: [],
        notes_count: 0,
      },
      ...prev,
    ]);
    setCatalog((prev) => prev.filter((u) => u.id !== unit.id));
  }, []);

  const handleMoveOperarioToBox = useCallback((operarioId: string, targetBoxId: string | null) => {
    setOperarios((prev) => {
      const targetOp = prev.find((o) => o.id === operarioId);
      const nextOps = prev.map((o) =>
        o.id === operarioId ? { ...o, box_id: targetBoxId } : o
      );
      if (targetOp && targetBoxId) {
        setCards((prevCards) =>
          prevCards.map((c) =>
            c.box_id === targetBoxId &&
            Boolean(c.inicio_at) &&
            !c.salida_at &&
            !c.usuarios_nombres.includes(targetOp.nombre_usuario)
              ? { ...c, usuarios_nombres: [...c.usuarios_nombres, targetOp.nombre_usuario] }
              : c
          )
        );
      }
      return nextOps;
    });
  }, []);

  const handleReceiveHoldToReservado = useCallback((holdId: string) => {
    const nowIso = new Date().toISOString();
    setCards((prev) =>
      prev.map((c) =>
        c.proceso_id === holdId || c.hold_id === holdId
          ? {
              ...c,
              hold_id: null,
              etapa_ciclo: 'ACTIVO',
              llegada_at: nowIso,
              en_proceso_activo: false,
              entrega_en_camino: false,
              liberado_circuito: false,
            }
          : c
      )
    );
  }, []);

  const handleAssignReservadoToBox = useCallback(
    (procesoId: string, boxId: string, estado: BaseEstadoBox) => {
      const nowIso = new Date().toISOString();
      const box = INITIAL_MECANICA_BOXES.find((b) => b.box_id === boxId);
      const boxOps = operarios.filter((o) => o.box_id === boxId).map((o) => o.nombre_usuario);
      setCards((prev) =>
        prev.map((c) =>
          c.proceso_id === procesoId
            ? {
                ...c,
                box_id: boxId,
                box_name: box?.box_name || 'Box 44',
                estado,
                inicio_at: nowIso,
                usuarios_nombres: boxOps,
                encargado_nombre: 'R. Pereyra',
              }
            : c
        )
      );
    },
    [operarios]
  );

  const handleFinishBoxCard = useCallback((procesoId: string) => {
    const nowIso = new Date().toISOString();
    setCards((prev) => {
      const target = prev.find((c) => c.proceso_id === procesoId);
      const openAsignaciones =
        target?.asignaciones_zona?.filter((a) => a.estado !== 'TERMINADO' && !a.termino_at) ?? [];
      const hasOtherOpen = openAsignaciones.length > 1;
      const nextCards = prev.map((c) =>
        c.proceso_id === procesoId
          ? {
              ...c,
              salida_at: nowIso,
              salio_con_pendientes: hasOtherOpen || Boolean(c.salio_con_pendientes),
              asignaciones_zona: c.asignaciones_zona?.map((a) =>
                a.encargado_id === 'enc-vega'
                  ? { ...a, estado: 'TERMINADO' as const, termino_at: nowIso }
                  : a
              ),
            }
          : c
      );
      if (target && hasOtherOpen) {
        const remaining = openAsignaciones.filter((a) => a.encargado_id !== 'enc-vega');
        if (remaining.length > 0) {
          const regenHold: BasePlaneacionCard = {
            ...target,
            proceso_id: `h-regen-${Date.now()}`,
            hold_id: `h-regen-${Date.now()}`,
            box_id: null,
            box_name: 'Sin Box',
            estado: null,
            etapa_ciclo: 'PLANIFICADO_HOLD',
            llegada_at: null,
            inicio_at: null,
            salida_at: null,
            liberado_circuito: true,
            en_proceso_activo: false,
            encargado_id: remaining[0].encargado_id,
            encargado_nombre: remaining[0].encargado_nombre,
            asignaciones_zona: remaining,
            nota_planificacion: `Faltante pendiente tras salida parcial de ${target.box_name}.`,
          };
          return [...nextCards, regenHold];
        }
      }
      return nextCards;
    });
  }, []);

  const handleCompleteOwnAsignacion = useCallback((targetId: string) => {
    const nowIso = new Date().toISOString();
    setCards((prev) =>
      prev.map((c) => {
        if (
          c.proceso_id !== targetId &&
          !c.asignaciones_zona?.some(
            (a) => a.intervencion_id === targetId || a.proceso_id === targetId
          )
        ) {
          return c;
        }
        const nextAsig = c.asignaciones_zona?.map((a) =>
          a.encargado_id === 'enc-vega'
            ? { ...a, estado: 'TERMINADO' as const, termino_at: nowIso }
            : a
        );
        return { ...c, asignaciones_zona: nextAsig };
      })
    );
  }, []);

  const handleConfirmEntrega = useCallback((procesoId: string, destinoName: string) => {
    const nowIso = new Date().toISOString();
    setCards((prev) =>
      prev.map((c) =>
        c.proceso_id === procesoId
          ? {
              ...c,
              entregado_at: nowIso,
              entregado_por_nombre: 'c.vega',
              entregado_destino_zone_name: destinoName,
            }
          : c
      )
    );
  }, []);

  const handleQrAltaUnidad = useCallback(
    (params: {
      tractorPlate: string;
      semiPlate: string;
      tractorN: string | null;
      semiN: string | null;
      registrarLlegadaZona: boolean;
    }) => {
      const nowIso = new Date().toISOString();
      const circId = `circ-qr-${Date.now()}`;
      if (params.registrarLlegadaZona) {
        setCards((prev) => [
          {
            proceso_id: `p-qr-${Date.now()}`,
            circuito_id: circId,
            n_ute: '088',
            tractor_plate: params.tractorPlate,
            semi_plate: params.semiPlate,
            tractor_n: params.tractorN,
            semi_n: params.semiN,
            zone_id: 'z-mec',
            zone_name: 'Mecánica',
            box_id: null,
            box_name: 'Sin Box',
            estado: null,
            etapa_ciclo: 'ACTIVO',
            llegada_at: nowIso,
            inicio_at: null,
            salida_at: null,
            usuarios_nombres: [],
            notes: [],
            notes_count: 0,
          },
          ...prev,
        ]);
      } else {
        setIdleItems((prev) => [
          {
            key: `idle-${circId}`,
            tier: 'SIN_ASIGNACION',
            targetId: circId,
            circuito_id: circId,
            n_ute: '088',
            tractor_plate: params.tractorPlate,
            semi_plate: params.semiPlate,
            tractor_n: params.tractorN,
            semi_n: params.semiN,
            zone_name: null,
            box_name: null,
            timestamp: nowIso,
            created_at: nowIso,
            notes: [],
            notes_count: 0,
          },
          ...prev,
        ]);
      }
    },
    []
  );

  return (
    <div>
      <div className="system-view-tabs" role="tablist" aria-label="Vistas de BASE">
        <button
          type="button"
          role="tab"
          aria-selected={view === 'coordinacion'}
          className={`tab-btn${view === 'coordinacion' ? ' is-active' : ''}`}
          onClick={() => setView('coordinacion')}
        >
          /coordinacion
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === 'taller'}
          className={`tab-btn${view === 'taller' ? ' is-active' : ''}`}
          onClick={() => setView('taller')}
        >
          /taller
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === 'qr'}
          className={`tab-btn${view === 'qr' ? ' is-active' : ''}`}
          onClick={() => setView('qr')}
        >
          /qr · BaseQR
        </button>
      </div>

      {view === 'coordinacion' && (
        <BaseCoordinacionView
          cards={cards}
          idleItems={idleItems}
          terminados={terminados}
          timelines={timelines}
          availableCatalog={catalog}
          onAddNote={handleAddNote}
          onUpdateNumbers={handleUpdateNumbers}
          onReorderTimeline={handleReorderTimeline}
          onUndoCard={handleUndoCard}
          onAddCatalogUnit={handleAddCatalogUnit}
        />
      )}

      {view === 'taller' && (
        <BaseTallerView
          cards={cards}
          boxes={INITIAL_MECANICA_BOXES}
          operarios={operarios}
          timelines={timelines}
          currentUserId="enc-vega"
          onCompleteAsignacion={handleCompleteOwnAsignacion}
          onAddNote={handleAddNote}
          onMoveOperarioToBox={handleMoveOperarioToBox}
          onUndoCard={handleUndoCard}
        />
      )}

      {view === 'qr' && (
        <BaseQrMobileView
          cards={cards}
          boxes={INITIAL_MECANICA_BOXES}
          operarios={operarios}
          currentUserId="enc-vega"
          onCompleteAsignacion={handleCompleteOwnAsignacion}
          onReceiveHoldToReservado={handleReceiveHoldToReservado}
          onAssignReservadoToBox={handleAssignReservadoToBox}
          onFinishBoxCard={handleFinishBoxCard}
          onConfirmEntrega={handleConfirmEntrega}
          onMoveOperarioToBox={handleMoveOperarioToBox}
          onQrAltaUnidad={handleQrAltaUnidad}
        />
      )}
    </div>
  );
}
