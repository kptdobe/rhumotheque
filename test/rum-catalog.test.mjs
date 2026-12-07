/* eslint-disable import/no-unresolved */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filterRums } from '../blocks/rum-catalog/filter.js';

const rums = [
  {
    title: 'Centenario 23', maison: 'Ron Zacapa', country: 'Guatemala', type: 'Ron (style espagnol)', flavors: 'Vanille, Caramel, Chocolat',
  },
  {
    title: 'Triple Millésime', maison: 'Trois-Rivières', country: 'Martinique', type: 'Rhum agricole', flavors: 'Canne à sucre, Vanille, Agrumes',
  },
  {
    title: 'Black Edition Alligator', maison: 'Karukera', country: 'Guadeloupe', type: 'Rhum agricole', flavors: 'Fumé, Bois de chêne',
  },
];

test('without criteria every rum is listed', () => {
  assert.equal(filterRums(rums).length, 3);
});

test('search ignores accents and case and matches the house', () => {
  assert.deepEqual(filterRums(rums, { query: 'millesime' }).map((r) => r.maison), ['Trois-Rivières']);
  assert.deepEqual(filterRums(rums, { query: 'ZACAPA' }).map((r) => r.title), ['Centenario 23']);
});

test('type and country filters combine', () => {
  assert.deepEqual(filterRums(rums, { type: 'Rhum agricole', country: 'Guadeloupe' }).map((r) => r.title), ['Black Edition Alligator']);
});

test('all selected flavors must be present', () => {
  assert.deepEqual(filterRums(rums, { flavors: ['Vanille'] }).length, 2);
  assert.deepEqual(filterRums(rums, { flavors: ['Vanille', 'Agrumes'] }).map((r) => r.title), ['Triple Millésime']);
});

test('no match returns an empty list', () => {
  assert.deepEqual(filterRums(rums, { country: 'Japon' }), []);
});
