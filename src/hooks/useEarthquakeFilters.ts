import { useMemo, useState, useCallback } from 'react';
import type { Earthquake } from '../types/earthquake';
import type { EarthquakeFilter } from '../components/EarthquakeFilters';
import { filterAndSortEarthquakes } from '../utils/filterAndSortEarthquakes';

const defaultFilters: EarthquakeFilter = {
  magnitudeRange: [0, 10],
  depthRange: [0, 700],
  dateRange: [null, null],
  location: '',
  cities: [],
  sortBy: 'date',
  sortOrder: 'desc',
};

export const useEarthquakeFilters = (earthquakes: Earthquake[]) => {
  const [filters, setFilters] = useState<EarthquakeFilter>(defaultFilters);

  const filteredAndSortedEarthquakes = useMemo(
    () => filterAndSortEarthquakes(earthquakes, filters),
    [earthquakes, filters]
  );

  const resetFilters = useCallback(() => {
    setFilters(defaultFilters);
  }, []);

  const updateFilters = useCallback((newFilters: EarthquakeFilter) => {
    setFilters(newFilters);
  }, []);

  return {
    filters,
    filteredEarthquakes: filteredAndSortedEarthquakes,
    updateFilters,
    resetFilters,
  };
};