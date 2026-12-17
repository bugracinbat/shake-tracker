import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filterAndSortEarthquakes } from '../../src/utils/filterAndSortEarthquakes.ts';

const event = (id, mag, depth, distance, date_time, city) => ({
  earthquake_id: id, mag, depth, date_time, title: city + ' earthquake',
  location_properties: { closestCity: { name: city, distance }, epiCenter: { name: city } },
});
const events = [
  event('far', 3, 20, 80, '2025-05-01T12:00:00Z', 'Ankara'),
  event('near', 5, 10, 5, '2025-05-02T12:00:00Z', 'Istanbul'),
  event('mid', 4, 30, 40, '2025-05-03T12:00:00Z', 'Izmir'),
];
const filters = { magnitudeRange: [0, 10], depthRange: [0, 700], dateRange: [null, null],
  location: '', cities: [], sortBy: 'date', sortOrder: 'desc' };
const ids = (items) => items.map((item) => item.earthquake_id);
const sorted = (overrides) => ids(filterAndSortEarthquakes(events, { ...filters, ...overrides }));

test('distance sorts nearest and farthest correctly without mutating input', () => {
  assert.deepEqual(sorted({ sortBy: 'distance', sortOrder: 'asc' }), ['near','mid','far']);
  assert.deepEqual(sorted({ sortBy: 'distance', sortOrder: 'desc' }), ['far','mid','near']);
  assert.deepEqual(ids(events), ['far','near','mid']);
});
test('date, magnitude and depth respect both directions', () => {
  for (const [sortBy, ascending] of [['date',['far','near','mid']],['magnitude',['far','mid','near']],['depth',['near','far','mid']]]) {
    assert.deepEqual(sorted({ sortBy, sortOrder: 'asc' }), ascending);
    assert.deepEqual(sorted({ sortBy, sortOrder: 'desc' }), [...ascending].reverse());
  }
});
test('combined filters are inclusive and location search is trimmed and case-insensitive', () => {
  assert.deepEqual(sorted({magnitudeRange:[5,5],depthRange:[10,10],location:'  ISTANBUL ',cities:['Istanbul'],
    dateRange:[new Date('2025-05-02T12:00:00Z'),new Date('2025-05-02T12:00:00Z')]}), ['near']);
});
test('invalid dates are last and excluded when filtering a date range', () => {
  const bad = event('invalid', 4, 10, 20, 'bad', 'Ankara');
  for (const sortOrder of ['asc','desc']) assert.equal(ids(filterAndSortEarthquakes([...events,bad], {...filters,sortOrder})).at(-1),'invalid');
  assert.ok(!ids(filterAndSortEarthquakes([...events,bad], {...filters,dateRange:[new Date('2025-05-01'),null]})).includes('invalid'));
});
