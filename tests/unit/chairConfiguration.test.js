import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import {
  CHAIR_COLORS,
  CHAIR_MATERIALS,
  makeConfigurationLink,
  readSharedConfiguration,
} from '../../src/store/chairConfiguration.js';

test('todos los modelos, colores y materiales sobreviven la ida y vuelta por URL', () => {
  for (const variant of ['ergo', 'gamer']) {
    for (const { value: colorTela } of CHAIR_COLORS) {
      for (const { value: materialPatas } of CHAIR_MATERIALS) {
        const config = { variant, colorTela, materialPatas };
        const link = makeConfigurationLink('https://vitrina.example/?perf=1#entorno', config);
        assert.deepEqual(readSharedConfiguration(link), config);
        assert.equal(new URL(link).searchParams.has('perf'), false);
        assert.equal(new URL(link).hash, '');
      }
    }
  }
});

test('ignora los enlaces incompletos o con valores no admitidos', () => {
  const origin = 'https://vitrina.example/';
  assert.equal(readSharedConfiguration(origin), null);
  assert.equal(readSharedConfiguration(origin + '?modelo=gamer&color=%23a0a0a0'), null);
  assert.equal(readSharedConfiguration(origin + '?modelo=otro&color=%23a0a0a0&material=Metal'), null);
  assert.equal(readSharedConfiguration(origin + '?modelo=ergo&color=rojo&material=Metal'), null);
  assert.equal(readSharedConfiguration(origin + '?modelo=ergo&color=%23a0a0a0&material=Piedra'), null);
});

test('la fuente del título 3D tiene un contorno para la eñe', async () => {
  const source = new URL('../../src/assets/fonts/helvetiker_bold.typeface.json', import.meta.url);
  const { glyphs } = JSON.parse(await readFile(source, 'utf8'));
  assert.ok(glyphs['ñ'].o.startsWith(glyphs.n.o));
});
