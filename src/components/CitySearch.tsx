import { useState, useRef, useEffect } from 'react';
import { Search, MapPin, Plus, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { searchCities, type GeoResult } from '@/lib/weather-api';
import { motion, AnimatePresence } from 'framer-motion';

interface CitySearchProps {
  onAdd: (city: GeoResult) => void;
  existingIds: number[];
}

export default function CitySearch({ onAdd, existingIds }: CitySearchProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GeoResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  function handleChange(val: string) {
    setQuery(val);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (val.length < 2) {
      setResults([]);
      setOpen(false);
      return;
    }
    setLoading(true);
    debounceRef.current = setTimeout(async () => {
      const res = await searchCities(val);
      setResults(res);
      setOpen(res.length > 0);
      setLoading(false);
    }, 300);
  }

  function handleSelect(city: GeoResult) {
    onAdd(city);
    setQuery('');
    setResults([]);
    setOpen(false);
  }

  return (
    <div ref={containerRef} className="relative w-full max-w-md">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        {loading && <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground animate-spin" />}
        <Input
          placeholder="Search any city worldwide..."
          value={query}
          onChange={e => handleChange(e.target.value)}
          onFocus={() => results.length > 0 && setOpen(true)}
          className="pl-10 pr-10 h-12 bg-card/60 backdrop-blur-sm border-border/50 text-foreground placeholder:text-muted-foreground focus-visible:ring-primary/50"
        />
      </div>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="absolute z-50 top-full mt-2 w-full bg-card/95 backdrop-blur-xl border border-border/50 rounded-xl shadow-2xl overflow-hidden"
          >
            {results.map(city => {
              const alreadyAdded = existingIds.includes(city.id);
              return (
                <button
                  key={city.id}
                  disabled={alreadyAdded}
                  onClick={() => handleSelect(city)}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-secondary/60 transition-colors text-left disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <MapPin className="h-4 w-4 text-primary shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{city.name}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {city.admin1 ? `${city.admin1}, ` : ''}{city.country}
                    </p>
                  </div>
                  {alreadyAdded ? (
                    <span className="text-xs text-muted-foreground">Added</span>
                  ) : (
                    <Plus className="h-4 w-4 text-primary" />
                  )}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
