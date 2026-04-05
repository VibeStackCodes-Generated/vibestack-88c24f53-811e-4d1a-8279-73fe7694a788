import { useState, useCallback } from 'react';
import { CloudSun, RefreshCw, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { AnimatePresence, motion } from 'framer-motion';
import { useQueryClient } from '@tanstack/react-query';
import CitySearch from '@/components/CitySearch';
import WeatherCard from '@/components/WeatherCard';
import WeatherDetail from '@/components/WeatherDetail';
import EmptyState from '@/components/EmptyState';
import LoadingCard from '@/components/LoadingCard';
import { useMultiWeather } from '@/hooks/useWeather';
import { getSavedCities, saveCities, type GeoResult, type CityWeather } from '@/lib/weather-api';

export default function Index() {
  const [cities, setCities] = useState<GeoResult[]>(() => getSavedCities());
  const [selectedWeather, setSelectedWeather] = useState<CityWeather | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const queryClient = useQueryClient();

  const weatherResults = useMultiWeather(cities);

  const addCity = useCallback((city: GeoResult) => {
    setCities(prev => {
      if (prev.some(c => c.id === city.id)) {
        toast.info(`${city.name} is already on your dashboard`);
        return prev;
      }
      const next = [...prev, city];
      saveCities(next);
      toast.success(`Added ${city.name}, ${city.country}`);
      return next;
    });
  }, []);

  const removeCity = useCallback((id: number) => {
    setCities(prev => {
      const city = prev.find(c => c.id === id);
      const next = prev.filter(c => c.id !== id);
      saveCities(next);
      if (city) toast(`Removed ${city.name}`);
      return next;
    });
  }, []);

  const refreshAll = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ['weather'] });
    toast.success('Refreshing all weather data...');
  }, [queryClient]);

  const openDetail = useCallback((data: CityWeather) => {
    setSelectedWeather(data);
    setDetailOpen(true);
  }, []);

  const loadingCount = weatherResults.filter(r => r.isLoading).length;
  const lastUpdated = weatherResults.find(r => r.data)?.data?.fetchedAt;

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-xl border-b border-border/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="flex items-center gap-3 shrink-0">
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              >
                <CloudSun className="h-8 w-8 text-primary" />
              </motion.div>
              <div>
                <h1 className="text-xl font-bold text-foreground tracking-tight">SkyPulse</h1>
                <p className="text-xs text-muted-foreground">Live World Weather</p>
              </div>
            </div>

            <div className="flex-1 flex items-center gap-3 w-full sm:w-auto">
              <CitySearch onAdd={addCity} existingIds={cities.map(c => c.id)} />
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {cities.length > 0 && (
                <Badge variant="secondary" className="text-xs">
                  <MapPin className="h-3 w-3 mr-1" />
                  {cities.length} {cities.length === 1 ? 'city' : 'cities'}
                </Badge>
              )}
              {cities.length > 0 && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={refreshAll}
                  className="text-muted-foreground hover:text-foreground"
                  title="Refresh all"
                >
                  <RefreshCw className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {cities.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            {lastUpdated && (
              <p className="text-xs text-muted-foreground mb-4">
                Last updated: {new Date(lastUpdated).toLocaleTimeString()} · Auto-refreshes every 5 min
              </p>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              <AnimatePresence mode="popLayout">
                {weatherResults.map((result, i) => {
                  if (result.isLoading) {
                    return <LoadingCard key={`loading-${result.city.id}`} />;
                  }
                  if (result.data) {
                    return (
                      <WeatherCard
                        key={result.city.id}
                        data={result.data}
                        onRemove={() => removeCity(result.city.id)}
                        onClick={() => openDetail(result.data!)}
                        index={i}
                      />
                    );
                  }
                  return null;
                })}
              </AnimatePresence>
            </div>
          </>
        )}
      </main>

      <WeatherDetail
        data={selectedWeather}
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
      />

      <footer className="max-w-7xl mx-auto px-4 sm:px-6 py-8 mt-8 border-t border-border/20">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>SkyPulse — Powered by Open-Meteo</span>
          <span>Weather data refreshes every 5 minutes</span>
        </div>
      </footer>
    </div>
  );
}
