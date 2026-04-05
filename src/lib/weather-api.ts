export interface GeoResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  admin1?: string;
  country_code: string;
}

export interface WeatherData {
  current: {
    temperature_2m: number;
    relative_humidity_2m: number;
    apparent_temperature: number;
    weather_code: number;
    wind_speed_10m: number;
    wind_direction_10m: number;
    is_day: number;
    precipitation: number;
    cloud_cover: number;
    pressure_msl: number;
  };
  daily: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    weather_code: number[];
    precipitation_sum: number[];
    wind_speed_10m_max: number[];
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    weather_code: number[];
  };
}

export interface CityWeather {
  city: GeoResult;
  weather: WeatherData;
  fetchedAt: number;
}

export async function searchCities(query: string): Promise<GeoResult[]> {
  if (!query || query.length < 2) return [];
  const res = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=8&language=en&format=json`
  );
  const data = await res.json();
  return data.results || [];
}

export async function fetchWeather(lat: number, lon: number): Promise<WeatherData> {
  const res = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m,is_day,precipitation,cloud_cover,pressure_msl&daily=temperature_2m_max,temperature_2m_min,weather_code,precipitation_sum,wind_speed_10m_max&hourly=temperature_2m,weather_code&timezone=auto&forecast_days=7`
  );
  return res.json();
}

export function getWeatherInfo(code: number, isDay: number): { label: string; icon: string; gradient: string } {
  const day = isDay === 1;
  const map: Record<number, { label: string; icon: string; gradient: string }> = {
    0: { label: 'Clear Sky', icon: day ? '☀️' : '🌙', gradient: day ? 'from-amber-400/20 to-sky-400/20' : 'from-indigo-600/20 to-slate-800/20' },
    1: { label: 'Mainly Clear', icon: day ? '🌤️' : '🌙', gradient: day ? 'from-amber-300/20 to-sky-300/20' : 'from-indigo-500/20 to-slate-700/20' },
    2: { label: 'Partly Cloudy', icon: '⛅', gradient: 'from-slate-300/20 to-sky-400/20' },
    3: { label: 'Overcast', icon: '☁️', gradient: 'from-slate-400/20 to-slate-600/20' },
    45: { label: 'Foggy', icon: '🌫️', gradient: 'from-slate-300/20 to-slate-500/20' },
    48: { label: 'Rime Fog', icon: '🌫️', gradient: 'from-slate-300/20 to-slate-500/20' },
    51: { label: 'Light Drizzle', icon: '🌦️', gradient: 'from-sky-400/20 to-slate-500/20' },
    53: { label: 'Drizzle', icon: '🌦️', gradient: 'from-sky-400/20 to-slate-500/20' },
    55: { label: 'Dense Drizzle', icon: '🌧️', gradient: 'from-sky-500/20 to-slate-600/20' },
    61: { label: 'Light Rain', icon: '🌧️', gradient: 'from-blue-400/20 to-slate-500/20' },
    63: { label: 'Rain', icon: '🌧️', gradient: 'from-blue-500/20 to-slate-600/20' },
    65: { label: 'Heavy Rain', icon: '🌧️', gradient: 'from-blue-600/20 to-slate-700/20' },
    66: { label: 'Freezing Rain', icon: '🌨️', gradient: 'from-cyan-400/20 to-slate-600/20' },
    67: { label: 'Heavy Freezing Rain', icon: '🌨️', gradient: 'from-cyan-500/20 to-slate-700/20' },
    71: { label: 'Light Snow', icon: '🌨️', gradient: 'from-white/20 to-slate-400/20' },
    73: { label: 'Snow', icon: '❄️', gradient: 'from-white/20 to-slate-500/20' },
    75: { label: 'Heavy Snow', icon: '❄️', gradient: 'from-white/20 to-slate-600/20' },
    77: { label: 'Snow Grains', icon: '🌨️', gradient: 'from-white/20 to-slate-400/20' },
    80: { label: 'Light Showers', icon: '🌦️', gradient: 'from-sky-400/20 to-blue-500/20' },
    81: { label: 'Showers', icon: '🌧️', gradient: 'from-sky-500/20 to-blue-600/20' },
    82: { label: 'Heavy Showers', icon: '⛈️', gradient: 'from-sky-600/20 to-blue-700/20' },
    85: { label: 'Snow Showers', icon: '🌨️', gradient: 'from-white/20 to-blue-400/20' },
    86: { label: 'Heavy Snow Showers', icon: '🌨️', gradient: 'from-white/20 to-blue-500/20' },
    95: { label: 'Thunderstorm', icon: '⛈️', gradient: 'from-yellow-400/20 to-slate-700/20' },
    96: { label: 'Thunderstorm + Hail', icon: '⛈️', gradient: 'from-yellow-500/20 to-slate-800/20' },
    99: { label: 'Thunderstorm + Heavy Hail', icon: '⛈️', gradient: 'from-yellow-600/20 to-slate-900/20' },
  };
  return map[code] || { label: 'Unknown', icon: '🌡️', gradient: 'from-slate-400/20 to-slate-600/20' };
}

export function getWindDirection(deg: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round(deg / 45) % 8];
}

const STORAGE_KEY = 'skypulse_cities';

export function getSavedCities(): GeoResult[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveCities(cities: GeoResult[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cities));
}
