export const CHAIR_COLORS = [
  { value: '#a0a0a0', label: 'Gris' },
  { value: '#2a2a2a', label: 'Negro' },
  { value: '#1a56db', label: 'Azul' },
  { value: '#991b1b', label: 'Rojo' },
  { value: '#15803d', label: 'Verde' },
];

export const CHAIR_MATERIALS = [
  { value: 'Metal', label: 'Metal', specification: 'Aluminio pulido' },
  { value: 'Madera', label: 'Madera' },
  { value: 'Plastico', label: 'Plástico' },
];

export const DEFAULT_CHAIR_CONFIGURATION = {
  variant: 'ergo',
  colorTela: CHAIR_COLORS[0].value,
  materialPatas: CHAIR_MATERIALS[0].value,
};

export function readSharedConfiguration(address) {
  const { searchParams } = new URL(address);
  const variant = searchParams.get('modelo');
  const colorTela = searchParams.get('color')?.toLowerCase();
  const materialPatas = searchParams.get('material');

  if (
    (variant !== 'ergo' && variant !== 'gamer') ||
    !/^#[0-9a-f]{6}$/.test(colorTela ?? '') ||
    !CHAIR_MATERIALS.some(({ value }) => value === materialPatas)
  ) {
    return null;
  }

  return { variant, colorTela, materialPatas };
}

export function makeConfigurationLink(address, { variant, colorTela, materialPatas }) {
  const url = new URL(address);
  url.search = new URLSearchParams({ modelo: variant, color: colorTela, material: materialPatas }).toString();
  url.hash = '';
  return url.href;
}
