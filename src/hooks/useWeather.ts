import { useQuery } from '@tanstack/react-query';
import { fetchWeather, type GeoResult, type CityWeather } from '@/lib/weather-api';

export function useWeather(city: GeoResult | null) {
  return useQuery<CityWeather | null>({
    queryKey: ['weather', city?.latitude, city?.longitude],
    queryFn: async () => {
      if (!city) return null;
      const weather = await fetchWeather(city.latitude, city.longitude);
      return { city, weather, fetchedAt: Date.now() };
    },
    enabled: !!city,
    refetchInterval: 5 * 60 * 1000,
    staleTime: 3 * 60 * 1000,
  });
}

export function useMultiWeather(cities: GeoResult[]) {
  return cities.map(city => ({
    city,
    ...useWeather(city),
  }));
}
