import { useQuery, useQueries } from '@tanstack/react-query';
import { fetchWeather, type GeoResult, type CityWeather } from '@/lib/weather-api';

export function useWeather(city: GeoResult) {
  return useQuery<CityWeather>({
    queryKey: ['weather', city.id, city.latitude, city.longitude],
    queryFn: async () => {
      const weather = await fetchWeather(city.latitude, city.longitude);
      return { city, weather, fetchedAt: Date.now() };
    },
    refetchInterval: 5 * 60 * 1000,
    staleTime: 3 * 60 * 1000,
  });
}

export function useMultiWeather(cities: GeoResult[]) {
  const results = useQueries({
    queries: cities.map(city => ({
      queryKey: ['weather', city.id, city.latitude, city.longitude],
      queryFn: async (): Promise<CityWeather> => {
        const weather = await fetchWeather(city.latitude, city.longitude);
        return { city, weather, fetchedAt: Date.now() };
      },
      refetchInterval: 5 * 60 * 1000,
      staleTime: 3 * 60 * 1000,
    })),
  });

  return results.map((result, i) => ({
    city: cities[i],
    data: result.data ?? null,
    isLoading: result.isLoading,
    isError: result.isError,
  }));
}
