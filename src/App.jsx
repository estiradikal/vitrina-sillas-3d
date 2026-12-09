import { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows, Bounds, Center } from '@react-three/drei';
import { Chair } from './components/Chair';
import { PartInspector } from './components/PartInspector';
import { CAMERA_FIT_DURATION } from './components/chairExplosion';
import { CHAIR_PART_DETAILS } from './components/chairPartDetails';
import { useConfigStore } from './store/useConfigStore';
import './App.css';

export default function App() {
  const [isGamer, setIsGamer] = useState(false);
  const [menuActivo, setMenuActivo] = useState(null); 
  const [showToast, setShowToast] = useState(false);
  const [selectedPart, setSelectedPart] = useState(null);

  // Traemos los estados del Sprint 2 y agregamos los del Sprint 3
  const { 
    colorTela, setColorTela, 
    materialPatas, setMaterialPatas,
    isHighContrast, toggleHighContrast,
    isExploded, toggleExploded,
    showSpecs, toggleSpecs,
    activeHotspot, setActiveHotspot
  } = useConfigStore();

  const variant = isGamer ? 'gamer' : 'ergo';
  const partDetails = CHAIR_PART_DETAILS[variant];
  const activePart = selectedPart ?? Object.keys(partDetails)[0];
  const coloresDisponibles = ['#a0a0a0', '#2a2a2a', '#1a56db', '#991b1b', '#15803d'];

  function selectChair(nextIsGamer) {
    if (nextIsGamer === isGamer) return;
    setIsGamer(nextIsGamer);
    setSelectedPart(null);
  }

  function changeView() {
    setSelectedPart(null);
    setActiveHotspot(null);
    toggleExploded();
  }

  const handleGuardar = () => {
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2500);
  };

  return (
    // Agregamos la clase condicional para el modo alto contraste
    <div className={`app-container ${isHighContrast ? 'high-contrast' : ''} ${isExploded ? 'is-exploded' : ''}`}>
      
      {showToast && (
        <div className="toast-message">
          Configuración guardada
        </div>
      )}

      <div className="ui-overlay">
        <div className="logo">VITRINA</div>

        {/* Botón de Especificaciones (Nuevo Sprint 3) */}
        <button className="specs-btn" onClick={() => toggleSpecs(true)}>
          Especificaciones
        </button>

        {/* --- Eventos de Mouse, Teclado y Animaciones --- */}
        <div className="chair-selector">
          <button className={!isGamer ? 'active' : ''} onClick={() => selectChair(false)}>
            Silla Ergonómica
          </button>
          <button className={isGamer ? 'active' : ''} onClick={() => selectChair(true)}>
            Silla Gamer
          </button>
        </div>

        {isExploded ? (
          <PartInspector key={variant} parts={partDetails} activePart={activePart} onSelect={setSelectedPart} />
        ) : (
          <div className="product-info">
            <p className="category">{isGamer ? 'AERO ONE - SILLA GAMER' : 'AERO ONE - SILLA ERGONÓMICA'}</p>
            <h1 className="title">{isGamer ? 'Domina el juego.' : 'Diseñada para durar.'}</h1>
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
          <button onClick={toggleHighContrast} style={{ color: isHighContrast ? '#ffff00' : undefined }}>
            Alto Contraste
          </button>

          <button onClick={handleGuardar} style={{ color: '#00ff88' }}>Guardar</button>
        </div>

        {/* Paneles de color y material (Sprint 2) */}
        {menuActivo === 'color' && (
          <div className="customization-panel">
            <p className="panel-title">Selecciona el color de la tela:</p>
            <div className="color-options">
              {coloresDisponibles.map((color) => (
                <button 
                  key={color}
                  onClick={() => setColorTela(color)}
                  className={`color-btn ${colorTela === color ? 'active' : ''}`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>
        )}

        {menuActivo === 'material' && (
          <div className="customization-panel">
            <p className="panel-title">Selecciona el material de las patas:</p>
            <div className="material-options">
              {['Metal', 'Madera', 'Plastico'].map((mat) => (
                <button 
                  key={mat}
                  onClick={() => setMaterialPatas(mat)}
                  className={`material-btn ${materialPatas === mat ? 'active' : ''}`}
                >
                  {mat}
                </button>
              ))}
            </div>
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
              <div><strong>Materiales:</strong><br/>Malla elastomérica<br/>Aluminio pulido</div>
              <div><strong>Garantía:</strong><br/>12 años en estructura<br/>5 años en tapizado</div>
            </div>
          </div>
        </div>
      )}

      <div className="canvas-wrapper">
        {/* --- Fundamentos de la Web 3D, Escena, Cámara y Renderizador --- */}
        <Canvas camera={{ position: [0, 0, 5], fov: 45 }} shadows>
          
          {/* --- Iluminación, Sombras, Helpers y Puesta en Escena --- */}
          <ambientLight intensity={0.5} />
          <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} castShadow intensity={1.5} />
          <Environment preset="city" />

          {/* --- Geometrías, Materiales Básicos, Modelos 3D, Controles de Cámara --- */}
          <Bounds key={variant} maxDuration={CAMERA_FIT_DURATION}>
            <Center>
              <Chair
                variant={variant}
                activePart={isExploded ? activePart : null}
                onSelectPart={setSelectedPart}
                castShadow
                rotation={isGamer ? [0, Math.PI, 0] : [0, 0, 0]}
              />
            </Center>
          </Bounds>

          {/* --- Iluminación, Sombras, Helpers y Puesta en Escena --- */}
          <ContactShadows position={[0, -1.5, 0]} opacity={0.7} scale={10} blur={2} far={4} />
          
          {/* --- Geometrías, Materiales Básicos, Modelos 3D, Controles de Cámara --- */}
          <OrbitControls makeDefault enablePan={false} minDistance={1.5} />
        </Canvas>
      </div>
    </div>
  );
}
