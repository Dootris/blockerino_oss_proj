// src/features/infrastructure/weatherApi.js
// 현재 날씨 조회 (Open-Meteo, 키 불필요, 데이터 CC BY 4.0)
// - 응답: current.weather_code(WMO 코드), current.wind_speed_10m(km/h)
// - 실패(네트워크·타임아웃·HTTP 오류·형식 이상)하면 null을 돌려주고 throw하지 않는다
const BASE_URL = "https://api.open-meteo.com/v1/forecast";
const TIMEOUT_MS = 6000;

export function buildWeatherUrl(lat, lon) {
  const params = [
    `latitude=${lat}`,
    `longitude=${lon}`,
    "current=weather_code,wind_speed_10m",
    "wind_speed_unit=kmh",
    "timezone=auto",
  ];
  return `${BASE_URL}?${params.join("&")}`;
}

// 응답 JSON → { weatherCode, windKmh } 또는 null
export function parseWeatherResponse(data) {
  const weatherCode = data?.current?.weather_code;
  const windKmh = data?.current?.wind_speed_10m;
  if (!Number.isFinite(weatherCode) || !Number.isFinite(windKmh)) return null;
  return { weatherCode, windKmh };
}

export async function fetchCurrentWeather(
  lat,
  lon,
  { fetchFn = typeof fetch !== "undefined" ? fetch : undefined, timeoutMs = TIMEOUT_MS } = {}
) {
  if (!fetchFn) return null;
  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    const res = await fetchFn(buildWeatherUrl(lat, lon), { signal: controller?.signal });
    if (!res?.ok) {
      console.warn("날씨 조회 실패", res?.status);
      return null;
    }
    const weather = parseWeatherResponse(await res.json());
    if (!weather) console.warn("날씨 응답 형식이 이상함");
    return weather;
  } catch (e) {
    console.warn("날씨 조회 실패", e?.message ?? e);
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}
