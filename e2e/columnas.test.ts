import { expect, test } from 'bun:test'
import { columnasBrechas, columnasEntidades, ordenar, ordenDe, type Columna } from '../src/data/columnas'
import type { Riesgo } from '../src/data/registro'

// Como llegan: del aviso más reciente al más antiguo.
const brechas = (
  [
    ['Órbita', 'Medio'],
    ['zeta', 'Alto'],
    ['Alfa', 'Medio'],
    ['Órbita', 'Alto'],
  ] as [string, Riesgo][]
).map(([nombre, riesgo], id) => ({ id, nombre, riesgo }))
const entidades = [2, 1, 3, 1].map((brechas, id) => ({ id, nombre: 'dcba'[id], brechas }))
const ids = (filas: { id: number }[]) => filas.map(({ id }) => id).join('')

test('las brechas se ordenan por fecha, empresa y riesgo', () => {
  expect(ids(ordenar(columnasBrechas, brechas))).toBe('0123')
  expect(ids(ordenar(columnasBrechas, brechas, 'antiguas'))).toBe('3210')
  // Los empates conservan el orden por fecha en los dos sentidos.
  expect(ids(ordenar(columnasBrechas, brechas, 'a-z'))).toBe('2031')
  expect(ids(ordenar(columnasBrechas, brechas, 'z-a'))).toBe('1032')
  expect(ids(ordenar(columnasBrechas, brechas, 'mayor-riesgo'))).toBe('1302')
  expect(ids(ordenar(columnasBrechas, brechas, 'menor-riesgo'))).toBe('0213')
  expect(ids(brechas)).toBe('0123')
})

test('las empresas se ordenan por último aviso, nombre y número de brechas', () => {
  expect(ids(ordenar(columnasEntidades, entidades))).toBe('0123')
  expect(ids(ordenar(columnasEntidades, entidades, 'antiguas'))).toBe('3210')
  expect(ids(ordenar(columnasEntidades, entidades, 'a-z'))).toBe('3210')
  expect(ids(ordenar(columnasEntidades, entidades, 'z-a', true))).toBe('0123')
  expect(ids(ordenar(columnasEntidades, entidades, 'mas-brechas'))).toBe('2013')
  expect(ids(ordenar(columnasEntidades, entidades, 'menos-brechas'))).toBe('1302')
})

test('cada lista solo admite los órdenes de sus columnas', () => {
  expect(ordenDe('mayor-riesgo', 'brechas')).toBe('mayor-riesgo')
  expect(ordenDe('mayor-riesgo', 'empresas')).toBeUndefined()
  expect(ordenDe('mas-brechas', 'instituciones')).toBe('mas-brechas')
  for (const valor of ['', 'nada', null, undefined]) expect(ordenDe(valor, 'brechas')).toBeUndefined()
})

test('ninguna lista repite un orden y todas tienen uno por defecto', () => {
  for (const columnas of [columnasBrechas, columnasEntidades] as Columna<never>[][]) {
    const valores = columnas.flatMap(({ orden }) => (orden ? [orden.asc.valor, orden.desc.valor] : []))
    expect(new Set(valores).size).toBe(valores.length)
    expect(valores).toContain(undefined)
  }
})
