import { useEffect, useRef } from 'react';

export function PartInspector({ parts, activePart, onSelect }) {
  const activeButton = useRef(null);
  const { title, text } = parts[activePart];

  useEffect(() => {
    activeButton.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [activePart]);

  return (
    <section className="part-inspector" aria-labelledby="parts-heading">
      <h1 id="parts-heading">Piezas de la silla</h1>
      <p className="part-inspector-hint">Selecciona una pieza en el modelo o en la lista.</p>
      <ul className="part-list">
        {Object.entries(parts).map(([name, details]) => (
          <li key={name}>
            <button
              type="button"
              ref={activePart === name ? activeButton : undefined}
              aria-pressed={activePart === name}
              onClick={() => onSelect(name)}
            >
              {details.title}
            </button>
          </li>
        ))}
      </ul>
      <span className="visually-hidden" role="status">{title}. {text}</span>
    </section>
  );
}
