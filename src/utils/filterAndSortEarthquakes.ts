import type { Earthquake } from '../types/earthquake';
import type { EarthquakeFilter } from '../components/EarthquakeFilters';

export function filterAndSortEarthquakes(
  earthquakes: readonly Earthquake[],
  filters: EarthquakeFilter
): Earthquake[] {
  const search = filters.location.trim().toLowerCase();
  const [minMagnitude, maxMagnitude] = filters.magnitudeRange;
  const [minDepth, maxDepth] = filters.depthRange;
  const [start, end] = filters.dateRange;

  const filtered = earthquakes.filter((eq) => {
    if (!(eq.mag >= minMagnitude && eq.mag <= maxMagnitude)) return false;
    if (!(eq.depth >= minDepth && eq.depth <= maxDepth)) return false;
    if (start || end) {
      const timestamp = new Date(eq.date_time).getTime();
      if (!Number.isFinite(timestamp)) return false;
      if (start && timestamp < start.getTime()) return false;
      if (end && timestamp > end.getTime()) return false;
    }
    const { closestCity, epiCenter } = eq.location_properties;
    if (search && ![eq.title, closestCity.name, epiCenter.name].some(
      (value) => value.toLowerCase().includes(search)
    )) return false;
    return !filters.cities.length || filters.cities.includes(closestCity.name);
  });

  const sortValue = (eq: Earthquake): number => {
    switch (filters.sortBy) {
      case 'date': return new Date(eq.date_time).getTime();
      case 'magnitude': return eq.mag;
      case 'depth': return eq.depth;
      case 'distance': return eq.location_properties.closestCity.distance;
    }
  };

  return filtered.sort((a, b) => {
    const left = sortValue(a);
    const right = sortValue(b);
    // Unknown values belong at the end, regardless of sort direction.
    if (!Number.isFinite(left)) return Number.isFinite(right) ? 1 : 0;
    if (!Number.isFinite(right)) return -1;
    return filters.sortOrder === 'asc' ? left - right : right - left;
  });
}
