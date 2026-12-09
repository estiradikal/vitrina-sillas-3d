import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows, Center } from '@react-three/drei';
import { Chair } from './components/Chair';
import { ChairTitle } from './components/ChairTitle';
import { PartInspector } from './components/PartInspector';
import { CHAIR_PART_DETAILS } from './components/chairPartDetails';
import { orbitWithKeyboard } from './components/keyboardOrbit';
import { CHAIR_COLORS, CHAIR_MATERIALS, makeConfigurationLink } from './store/chairConfiguration';
import { useConfigStore } from './store/useConfigStore';
import './App.css';

const ScenePerformance = lazy(() => import('./components/ScenePerformance'));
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
  const shareButton = useRef(null);
  const shareInput = useRef(null);
  const orbitControls = useRef(null);

  // Traemos los estados del Sprint 2 y agregamos los del Sprint 3
  const { 
    variant, setVariant,
    colorTela, setColorTela, 
    materialPatas, setMaterialPatas,
    isHighContrast, toggleHighContrast,
    isExploded, toggleExploded,
    showSpecs, toggleSpecs,
    activeHotspot, setActiveHotspot
  } = useConfigStore();

  const isGamer = variant === 'gamer';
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
  }

  async function shareConfiguration() {
    const link = makeConfigurationLink(window.location.href, { variant, colorTela, materialPatas });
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
          <button onClick={() => setMenuActivo(menuActivo === 'material' ? null : 'material')}>Material</button>
          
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
          <div className="customization-panel">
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
        {/* --- Fundamentos de la Web 3D, Escena, Cámara y Renderizador --- */}
        <Canvas
          camera={{ position: [0, 0, 5], fov: 45, near: 0.01 }}
          dpr={[1, 1.5]}
          frameloop={measurePerformance ? 'always' : 'demand'}
        >
          
          {/* --- Iluminación, Sombras, Helpers y Puesta en Escena --- */}
          <ambientLight intensity={0.5} />
          <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1.5} />
          <Environment preset="city" />

          {/* --- Geometrías, Materiales Básicos, Modelos 3D, Controles de Cámara --- */}
          <Center key={variant}>
            <Chair
              variant={variant}
              controlsRef={orbitControls}
              activePart={isExploded ? activePart : null}
              onSelectPart={setSelectedPart}
              rotation={isGamer ? [0, Math.PI, 0] : [0, 0, 0]}
            />
          </Center>

          {/* --- Iluminación, Sombras, Helpers y Puesta en Escena --- */}
          <ContactShadows position={[0, -1.5, 0]} opacity={0.7} scale={10} blur={2} far={4} resolution={256} smooth={false} />
          
          {/* --- Geometrías, Materiales Básicos, Modelos 3D, Controles de Cámara --- */}
          <OrbitControls ref={orbitControls} makeDefault enablePan={false} minDistance={1.5} />
          {measurePerformance && (
            <Suspense fallback={null}>
              <ScenePerformance />
            </Suspense>
          )}
        </Canvas>
      </div>
      {measurePerformance && (
        <Suspense fallback={null}>
          <PerformanceReadout />
        </Suspense>
      )}
    </div>
  );
}
