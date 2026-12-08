// src/infrastructure/weatherStorage.js
// 로비 날씨 캐시 저장소 (AsyncStorage)
// - LOBBY_WEATHER: { fetchedAt, lat, lon, weatherCode, windKmh }
// 값이 없거나 깨져 있으면 null을 돌려준다 (정리는 features/weather/domain/weather.js의 normalizeWeatherCache)
import AsyncStorage from "@react-native-async-storage/async-storage";

const WEATHER_KEY = "LOBBY_WEATHER";

export async function loadWeatherCache() {
  const value = await AsyncStorage.getItem(WEATHER_KEY);
  if (value == null) return null;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

export async function saveWeatherCache(cache) {
  await AsyncStorage.setItem(WEATHER_KEY, JSON.stringify(cache));
}
