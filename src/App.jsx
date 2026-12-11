import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import ChairViewer from './components/ChairViewer';
import { ChairTitle } from './components/ChairTitle';
import { PartInspector } from './components/PartInspector';
import { CHAIR_PART_DETAILS } from './components/chairPartDetails';
import { orbitWithKeyboard } from './components/keyboardOrbit';
import { CHAIR_COLORS, CHAIR_FINISHES, CHAIR_MATERIALS, makeConfigurationLink } from './store/chairConfiguration';
import { useConfigStore } from './store/useConfigStore';
import './App.css';

const TslChairViewer = lazy(() => import('./components/TslChairViewer'));
const PerformanceReadout = lazy(() => import('./components/ScenePerformance').then(
  ({ PerformanceReadout }) => ({ default: PerformanceReadout }),
));
const TITLES = {
  ergo: 'Diseñada\npara durar.',
  gamer: 'Domina\nel juego.',
};

export default function App() {
  const [menuActivo, setMenuActivo] = useState(null); 
  const [notice, setNotice] = useState(null);
  const [manualLink, setManualLink] = useState(null);
  const [selectedPart, setSelectedPart] = useState(null);
  const [view, setView] = useState(null);
  const [tslBackend, setTslBackend] = useState(null);
  const [tslFailed, setTslFailed] = useState(false);
  const [tslFps, setTslFps] = useState(null);
  const shareButton = useRef(null);
  const shareInput = useRef(null);
  const orbitControls = useRef(null);
  const playExplosion = useRef(null);

  // Traemos los estados del Sprint 2 y agregamos los del Sprint 3
  const { 
    variant, setVariant,
    colorTela, setColorTela, 
    materialPatas, setMaterialPatas,
    acabado, setAcabado,
    isHighContrast, toggleHighContrast,
    isExploded, toggleExploded,
    showSpecs, toggleSpecs,
    activeHotspot, setActiveHotspot
  } = useConfigStore();

  const isGamer = variant === 'gamer';
  const isTsl = acabado === 'tsl';
  const partDetails = CHAIR_PART_DETAILS[variant];
  const activePart = selectedPart ?? Object.keys(partDetails)[0];
  const selectedMaterial = CHAIR_MATERIALS.find(({ value }) => value === materialPatas) ?? CHAIR_MATERIALS[0];
  const measurePerformance = new URLSearchParams(window.location.search).get('perf') === '1';

  useEffect(() => {
    if (!notice) return;
    const timeout = setTimeout(() => setNotice(null), 3000);
    return () => clearTimeout(timeout);
  }, [notice]);

  useEffect(() => {
    if (!manualLink) return;
    shareInput.current.focus();
    shareInput.current.select();
  }, [manualLink]);

  function selectChair(nextVariant) {
    if (nextVariant === variant) return;
    setVariant(nextVariant);
    setSelectedPart(null);
  }

  function changeView() {
    setSelectedPart(null);
    setActiveHotspot(null);
    toggleExploded();
    if (!isExploded) playExplosion.current?.();
  }

  function selectFinish(next) {
    if (next === acabado) return;
    if (isTsl || next === 'tsl') {
      const controls = orbitControls.current;
      if (controls) {
        setView({ position: controls.object.position.toArray(), target: controls.target.toArray() });
      }
      setTslBackend(null);
      setTslFailed(false);
      setTslFps(null);
    }
    setAcabado(next);
  }

  async function shareConfiguration() {
    const link = makeConfigurationLink(window.location.href, { variant, colorTela, materialPatas, acabado });
    try {
      await navigator.clipboard.writeText(link);
      setManualLink(null);
      setNotice({ text: 'Enlace copiado al portapapeles' });
    } catch {
      setManualLink(link);
      setNotice({ text: 'El enlace está listo para copiar' });
    }
  }

  function closeManualLink() {
    setManualLink(null);
    shareButton.current.focus();
  }

  const viewerProps = {
    variant,
    controlsRef: orbitControls,
    playExplosion,
    activePart: isExploded ? activePart : null,
    onSelectPart: setSelectedPart,
    view,
    measurePerformance,
  };

  return (
    // Agregamos la clase condicional para el modo alto contraste
    <div className={`app-container ${isHighContrast ? 'high-contrast' : ''} ${isExploded ? 'is-exploded' : ''}`}>
      
      <div className={notice ? 'toast-message' : undefined} role="status">
        {notice?.text}
      </div>

      <div className="ui-overlay">
        <div className="logo">VITRINA</div>

        {/* Botón de Especificaciones (Nuevo Sprint 3) */}
        <button className="specs-btn" onClick={() => toggleSpecs(true)}>
          Especificaciones
        </button>

        {/* --- Eventos de Mouse, Teclado y Animaciones --- */}
        <div className="chair-selector">
          <button className={!isGamer ? 'active' : ''} aria-pressed={!isGamer} onClick={() => selectChair('ergo')}>
            Silla Ergonómica
          </button>
          <button className={isGamer ? 'active' : ''} aria-pressed={isGamer} onClick={() => selectChair('gamer')}>
            Silla Gamer
          </button>
        </div>

        {isExploded ? (
          <PartInspector key={variant} parts={partDetails} activePart={activePart} onSelect={setSelectedPart} />
        ) : (
          <div className="product-info">
            <p className="category">{isGamer ? 'AERO ONE - SILLA GAMER' : 'AERO ONE - SILLA ERGONÓMICA'}</p>
            <ChairTitle text={TITLES[variant]} highContrast={isHighContrast} />
            <p className="price">{isGamer ? 'Desde $450 USD' : 'Desde $1.290 USD'}</p>
          </div>
        )}

        {/* --- Menú inferior con las nuevas opciones --- */}
        <div className="bottom-menu">
          <button onClick={() => setMenuActivo(menuActivo === 'color' ? null : 'color')}>Color</button>
          <button aria-expanded={menuActivo === 'material'} onClick={() => setMenuActivo(menuActivo === 'material' ? null : 'material')}>Material</button>
          
          {/* Botón Vista Explosionada */}
          <button onClick={changeView} style={{ color: isExploded ? '#00ff88' : undefined }}>
            {isExploded ? 'Vista Normal' : 'Vista Explosionada'}
          </button>

          {/* Botón Alto Contraste */}
          <button onClick={toggleHighContrast} aria-pressed={isHighContrast} style={{ color: isHighContrast ? '#ffff00' : undefined }}>
            Alto Contraste
          </button>

          <button onClick={() => setNotice({ text: 'Configuración guardada' })} style={{ color: '#00ff88' }}>Guardar</button>
          <button className="share-button" ref={shareButton} onClick={shareConfiguration}>Compartir</button>
        </div>

        {/* Paneles de color y material (Sprint 2) */}
        {menuActivo === 'color' && (
          <div className="customization-panel">
            <p className="panel-title">Selecciona el color de la tela:</p>
            <div className="color-options">
              {CHAIR_COLORS.map(({ value, label }) => (
                <button 
                  key={value}
                  aria-label={label}
                  aria-pressed={colorTela === value}
                  onClick={() => setColorTela(value)}
                  className={`color-btn ${colorTela === value ? 'active' : ''}`}
                  style={{ backgroundColor: value }}
                />
              ))}
            </div>
          </div>
        )}

        {menuActivo === 'material' && (
          <div className="customization-panel finishes-panel">
            <p className="panel-title">Selecciona el material de las patas:</p>
            <div className="material-options">
              {CHAIR_MATERIALS.map(({ value, label }) => (
                <button 
                  key={value}
                  aria-pressed={materialPatas === value}
                  onClick={() => setMaterialPatas(value)}
                  className={`material-btn ${materialPatas === value ? 'active' : ''}`}
                >
                  {label}
                </button>
              ))}
            </div>
            <p className="panel-title" id="finish-options-title">Acabado</p>
            <div className="finish-options" role="group" aria-labelledby="finish-options-title">
              {CHAIR_FINISHES.map(({ value, label }) => (
                <button
                  key={value}
                  aria-pressed={acabado === value}
                  onClick={() => selectFinish(value)}
                  className={`material-btn ${acabado === value ? 'active' : ''}`}
                >
                  {label}
                </button>
              ))}
            </div>
            {isTsl && (
              <p className="renderer-status" role="status">
                {tslFailed ? 'Motor de Tejido TSL no disponible' : tslBackend ? `Motor activo · ${tslBackend}` : 'Preparando Tejido TSL…'}
              </p>
            )}
          </div>
        )}

        {manualLink && (
          <div className="customization-panel share-panel">
            <label htmlFor="configuration-link">Copia el enlace de tu configuración</label>
            <input
              id="configuration-link"
              ref={shareInput}
              value={manualLink}
              readOnly
              onFocus={(event) => event.currentTarget.select()}
              onKeyDown={(event) => { if (event.key === 'Escape') closeManualLink(); }}
            />
            <button type="button" onClick={closeManualLink}>Cerrar</button>
          </div>
        )}
      </div>

      {/* PANEL FLOTANTE DEL HOTSPOT (Sprint 3) */}
      {!isExploded && activeHotspot && (
        <div className="hotspot-panel">
          <button className="close-btn" onClick={() => setActiveHotspot(null)}>X</button>
          <h3>{activeHotspot.title}</h3>
          <p>{activeHotspot.text}</p>
        </div>
      )}

      {/* MODAL DE ESPECIFICACIONES (Sprint 3) */}
      {showSpecs && (
        <div className="modal-overlay" onClick={() => toggleSpecs(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <button className="close-btn" onClick={() => toggleSpecs(false)}>X</button>
            <h2>Especificaciones Técnicas</h2>
            <div className="specs-grid">
              <div><strong>Dimensiones:</strong><br/>Alto: 112-124 cm<br/>Ancho: 68 cm<br/>Fondo: 66 cm</div>
              <div><strong>Peso máximo:</strong><br/>Soporta hasta 120 kg</div>
              <div>
                <strong>Materiales:</strong><br/>
                Malla elastomérica<br/>
                {selectedMaterial.specification ?? selectedMaterial.label}
              </div>
              <div><strong>Garantía:</strong><br/>12 años en estructura<br/>5 años en tapizado</div>
            </div>
          </div>
        </div>
      )}

      <div
        className="canvas-wrapper"
        tabIndex={0}
        role="region"
        aria-label="Visor 3D. Usa las flechas para girar la silla y las teclas más y menos para acercar y alejar."
        onKeyDown={(event) => orbitWithKeyboard(event, orbitControls.current)}
      >
        {isTsl ? (
          <Suspense fallback={<p className="viewer-status">Preparando Tejido TSL…</p>}>
            <TslChairViewer
              {...viewerProps}
              onBackend={setTslBackend}
              onFailure={() => setTslFailed(true)}
              onSample={setTslFps}
            />
          </Suspense>
        ) : <ChairViewer {...viewerProps} />}
      </div>
      {measurePerformance && (
        <Suspense fallback={null}>
          <PerformanceReadout tslFps={isTsl ? (tslFailed ? null : tslFps) : undefined} />
        </Suspense>
      )}
    </div>
  );
}
