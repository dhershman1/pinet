const { test } = require('node:test')
const assert = require('node:assert/strict')
const buildEntries = require('../_internals/_entries')

const places = doclets => buildEntries(doclets).map(({ owner, id, file }) => [owner, id, file])
const animal = { kind: 'class', name: 'Animal', longname: 'module:zoo.Animal' }
const plant = { kind: 'class', name: 'Plant', longname: 'Plant' }

test('entries -- functions are found by their name', () => {
  assert.deepEqual(places([{ name: 'add' }, { name: 'utils/math', memberof: 'module:utils' }]), [
    ['', 'add', 'add.html'],
    ['', 'utils/math', 'utils_math.html']
  ])
})

test('entries -- only the second one with a name gets a new place', () => {
  assert.deepEqual(places([
    animal,
    { name: 'speak', memberof: 'module:zoo.Animal', scope: 'instance' },
    plant,
    { name: 'speak', memberof: 'Plant', scope: 'instance' },
    { name: 'make', memberof: 'Plant', scope: 'static' }
  ]), [
    ['', 'Animal', 'Animal.html'],
    ['Animal#', 'speak', 'speak.html'],
    ['', 'Plant', 'Plant.html'],
    ['Plant#', 'Plant#speak', 'Plant_speak.html'],
    ['Plant.', 'make', 'make.html']
  ])
})

test('entries -- counts when there is no other name left', () => {
  assert.deepEqual(places([{ name: 'a' }, { name: 'a' }, { name: 'a' }]).map(([, id, file]) => [id, file]), [
    ['a', 'a.html'],
    ['a-2', 'a-2.html'],
    ['a-3', 'a-3.html']
  ])
})

test('entries -- names that end up with the same file name keep their id', () => {
  assert.deepEqual(places([{ name: '$' }, { name: '_' }]).map(([, id, file]) => [id, file]), [['$', '_.html'], ['_', '_-2.html']])
})

test('entries -- values of an enum belong to it, and the doclets are left alone', () => {
  const doclets = [{ kind: 'constant', isEnum: true, name: 'Color', longname: 'Color' }, { name: 'RED', memberof: 'Color', scope: 'static' }]

  assert.equal(places(doclets)[1][0], 'Color.')
  assert.deepEqual(Object.keys(doclets[1]), ['name', 'memberof', 'scope'])
})
