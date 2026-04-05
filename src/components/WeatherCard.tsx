import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { X, Droplets, Wind, Eye, Gauge, Thermometer, CloudRain } from 'lucide-react';
import { motion } from 'framer-motion';
import { getWeatherInfo, getWindDirection, type CityWeather } from '@/lib/weather-api';
import { format } from 'date-fns';

interface WeatherCardProps {
  data: CityWeather;
  onRemove: () => void;
  onClick: () => void;
  index: number;
}

export default function WeatherCard({ data, onRemove, onClick, index }: WeatherCardProps) {
  const { city, weather } = data;
  const current = weather.current;
  const info = getWeatherInfo(current.weather_code, current.is_day);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -20, scale: 0.95 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      layout
    >
      <Card
        onClick={onClick}
        className={`relative overflow-hidden cursor-pointer group bg-gradient-to-br ${info.gradient} bg-card/40 backdrop-blur-sm border-border/30 hover:border-primary/40 transition-all duration-300 hover:shadow-lg hover:shadow-primary/5`}
      >
        <Button
          variant="ghost"
          size="icon"
          onClick={e => { e.stopPropagation(); onRemove(); }}
          className="absolute top-2 right-2 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive z-10"
        >
          <X className="h-3.5 w-3.5" />
        </Button>

        <div className="p-5">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="font-semibold text-foreground text-lg leading-tight">{city.name}</h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                {city.admin1 ? `${city.admin1}, ` : ''}{city.country}
              </p>
            </div>
            <span className="text-4xl" role="img" aria-label={info.label}>{info.icon}</span>
          </div>

          <div className="flex items-end gap-2 mb-1">
            <span className="text-4xl font-bold text-foreground tracking-tight">
              {Math.round(current.temperature_2m)}°
            </span>
            <span className="text-sm text-muted-foreground mb-1.5">C</span>
          </div>
          <p className="text-sm text-muted-foreground mb-4">{info.label}</p>

          <div className="text-xs text-muted-foreground mb-3">
            Feels like {Math.round(current.apparent_temperature)}°C
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Droplets className="h-3.5 w-3.5 text-sky-400" />
              <span>{current.relative_humidity_2m}%</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Wind className="h-3.5 w-3.5 text-teal-400" />
              <span>{Math.round(current.wind_speed_10m)} km/h {getWindDirection(current.wind_direction_10m)}</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Gauge className="h-3.5 w-3.5 text-orange-400" />
              <span>{Math.round(current.pressure_msl)} hPa</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <CloudRain className="h-3.5 w-3.5 text-blue-400" />
              <span>{current.precipitation} mm</span>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-border/30">
            <div className="flex justify-between">
              {weather.daily.time.slice(0, 5).map((day, i) => (
                <div key={day} className="flex flex-col items-center gap-1">
                  <span className="text-[10px] text-muted-foreground">
                    {i === 0 ? 'Today' : format(new Date(day), 'EEE')}
                  </span>
                  <span className="text-sm">
                    {getWeatherInfo(weather.daily.weather_code[i], 1).icon}
                  </span>
                  <div className="flex gap-1 text-[10px]">
                    <span className="text-foreground font-medium">{Math.round(weather.daily.temperature_2m_max[i])}°</span>
                    <span className="text-muted-foreground">{Math.round(weather.daily.temperature_2m_min[i])}°</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
