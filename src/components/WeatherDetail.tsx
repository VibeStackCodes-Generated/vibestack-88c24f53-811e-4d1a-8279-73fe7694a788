import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Card } from '@/components/ui/card';
import { Droplets, Wind, Gauge, CloudRain, Thermometer, Eye, Cloud } from 'lucide-react';
import { getWeatherInfo, getWindDirection, type CityWeather } from '@/lib/weather-api';
import { format } from 'date-fns';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

interface WeatherDetailProps {
  data: CityWeather | null;
  open: boolean;
  onClose: () => void;
}

export default function WeatherDetail({ data, open, onClose }: WeatherDetailProps) {
  if (!data) return null;
  const { city, weather } = data;
  const current = weather.current;
  const info = getWeatherInfo(current.weather_code, current.is_day);

  const hourlyData = weather.hourly.time.slice(0, 24).map((t, i) => ({
    time: format(new Date(t), 'HH:mm'),
    temp: Math.round(weather.hourly.temperature_2m[i]),
    icon: getWeatherInfo(weather.hourly.weather_code[i], 1).icon,
  }));

  const dailyData = weather.daily.time.map((d, i) => ({
    day: format(new Date(d), 'EEE'),
    max: Math.round(weather.daily.temperature_2m_max[i]),
    min: Math.round(weather.daily.temperature_2m_min[i]),
    icon: getWeatherInfo(weather.daily.weather_code[i], 1).icon,
    rain: weather.daily.precipitation_sum[i],
    wind: Math.round(weather.daily.wind_speed_10m_max[i]),
  }));

  const stats = [
    { icon: Thermometer, label: 'Feels Like', value: `${Math.round(current.apparent_temperature)}°C`, color: 'text-red-400' },
    { icon: Droplets, label: 'Humidity', value: `${current.relative_humidity_2m}%`, color: 'text-sky-400' },
    { icon: Wind, label: 'Wind', value: `${Math.round(current.wind_speed_10m)} km/h ${getWindDirection(current.wind_direction_10m)}`, color: 'text-teal-400' },
    { icon: Gauge, label: 'Pressure', value: `${Math.round(current.pressure_msl)} hPa`, color: 'text-orange-400' },
    { icon: CloudRain, label: 'Precipitation', value: `${current.precipitation} mm`, color: 'text-blue-400' },
    { icon: Cloud, label: 'Cloud Cover', value: `${current.cloud_cover}%`, color: 'text-slate-400' },
  ];

  return (
    <Sheet open={open} onOpenChange={v => !v && onClose()}>
      <SheetContent className="w-full sm:max-w-lg bg-background/95 backdrop-blur-xl border-border/50 overflow-y-auto">
        <SheetHeader className="pb-4">
          <SheetTitle className="text-foreground flex items-center gap-3">
            <span className="text-3xl">{info.icon}</span>
            <div>
              <div className="text-xl font-bold">{city.name}</div>
              <div className="text-sm text-muted-foreground font-normal">
                {city.admin1 ? `${city.admin1}, ` : ''}{city.country}
              </div>
            </div>
          </SheetTitle>
        </SheetHeader>

        <div className="space-y-6 pb-8">
          <div className="text-center py-4">
            <div className="text-6xl font-bold text-foreground">
              {Math.round(current.temperature_2m)}°C
            </div>
            <p className="text-lg text-muted-foreground mt-1">{info.label}</p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {stats.map(s => (
              <Card key={s.label} className="bg-card/40 border-border/30 p-3 text-center">
                <s.icon className={`h-4 w-4 mx-auto mb-1.5 ${s.color}`} />
                <p className="text-xs text-muted-foreground">{s.label}</p>
                <p className="text-sm font-semibold text-foreground mt-0.5">{s.value}</p>
              </Card>
            ))}
          </div>

          <div>
            <h4 className="text-sm font-semibold text-foreground mb-3">24-Hour Forecast</h4>
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={hourlyData}>
                  <defs>
                    <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(199, 89%, 48%)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(199, 89%, 48%)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="time"
                    tick={{ fontSize: 10, fill: 'hsl(215, 20%, 55%)' }}
                    axisLine={false}
                    tickLine={false}
                    interval={3}
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: 'hsl(215, 20%, 55%)' }}
                    axisLine={false}
                    tickLine={false}
                    domain={['dataMin - 2', 'dataMax + 2']}
                    width={30}
                  />
                  <Tooltip
                    contentStyle={{
                      background: 'hsl(222, 47%, 12%)',
                      border: '1px solid hsl(217, 33%, 20%)',
                      borderRadius: '8px',
                      color: 'hsl(210, 40%, 98%)',
                      fontSize: 12,
                    }}
                    formatter={(val: number) => [`${val}°C`, 'Temperature']}
                  />
                  <Area
                    type="monotone"
                    dataKey="temp"
                    stroke="hsl(199, 89%, 48%)"
                    strokeWidth={2}
                    fill="url(#tempGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-foreground mb-3">7-Day Forecast</h4>
            <div className="space-y-2">
              {dailyData.map((d, i) => (
                <div key={d.day + i} className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-card/30 border border-border/20">
                  <span className="text-sm text-muted-foreground w-10">{i === 0 ? 'Today' : d.day}</span>
                  <span className="text-lg">{d.icon}</span>
                  <div className="flex-1 flex items-center gap-2">
                    <span className="text-sm font-medium text-foreground w-8 text-right">{d.max}°</span>
                    <div className="flex-1 h-1.5 rounded-full bg-secondary/50 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-sky-400 to-amber-400"
                        style={{ width: `${((d.max - d.min) / 40) * 100}%`, marginLeft: `${((d.min + 10) / 50) * 100}%` }}
                      />
                    </div>
                    <span className="text-sm text-muted-foreground w-8">{d.min}°</span>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground w-16 justify-end">
                    <CloudRain className="h-3 w-3" />
                    {d.rain}mm
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
