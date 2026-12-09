import { Html } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { useCallback, useRef } from 'react';
import { MathUtils, Vector3 } from 'three';

const projected = new Vector3();
const GAP = 14;
const INSET = 8;

export function PartLabel({ part, details }) {
  const labelRef = useRef(null);
  const invalidate = useThree((state) => state.invalidate);
  const attachLabel = useCallback((node) => {
    labelRef.current = node;
    if (node) invalidate();
  }, [invalidate]);
  const anchor = part.anchor.clone();
  if (details.anchorHeight !== undefined) {
    const { min, max } = part.mesh.geometry.boundingBox;
    anchor.y = MathUtils.lerp(min.y, max.y, details.anchorHeight);
  }

  function positionLabel(object, camera, size) {
    projected.setFromMatrixPosition(object.matrixWorld).project(camera);
    const x = (projected.x + 1) * size.width / 2;
    const y = (1 - projected.y) * size.height / 2;
    const label = labelRef.current;

    if (label) {
      const width = label.offsetWidth;
      const height = label.offsetHeight;
      const spaceLeft = x - INSET;
      const spaceRight = size.width - x - INSET;
      const rightHalf = x >= size.width / 2;
      const outerSpace = rightHalf ? spaceRight : spaceLeft;
      const placeRight = outerSpace >= width + GAP ? rightHalf : spaceRight >= spaceLeft;
      const left = placeRight ? x + GAP : x - width - GAP;
      const boundedX = MathUtils.clamp(left, INSET, Math.max(INSET, size.width - width - INSET));
      const boundedY = MathUtils.clamp(y - height / 2, INSET, Math.max(INSET, size.height - height - INSET));
      label.style.transform = `translate(${boundedX - x}px, ${boundedY - y}px)`;
    }

    return [x, y];
  }

  return (
    <Html position={anchor} calculatePosition={positionLabel} wrapperClass="part-label-anchor" zIndexRange={[8, 1]}>
      <div aria-hidden="true">
        <span className="part-label-marker" />
        <div className="part-label" ref={attachLabel}>
          <h2>{details.title}</h2>
          <p>{details.text}</p>
        </div>
      </div>
    </Html>
  );
}
