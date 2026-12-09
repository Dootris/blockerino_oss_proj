// src/features/weather/domain/weather.js
// 날씨 → 로비 배경 종류 (순수 함수)
// - Open-Meteo 현재 날씨(WMO weather_code, 풍속 km/h)를 배경 4종 중 하나로 바꾼다
// - 우선순위: rainy > windy > sunny > cloudy. 눈·안개 등 에셋이 없는 날씨와 모르는 코드는 cloudy
// - 시연용 강제 지정: 웹 주소의 ?weather=rainy 등

export const WeatherType = {
  SUNNY: "sunny",
  RAINY: "rainy",
  WINDY: "windy",
  CLOUDY: "cloudy",
};

const WEATHER_TYPES = Object.values(WeatherType);

// 이 풍속(km/h) 이상이면 바람 부는 날 (프로젝트에서 정한 기준)
export const WINDY_KMH = 25;

// 비로 보는 WMO 코드 구간: 이슬비·비·어는 비(51~67), 소나기(80~82), 뇌우(95~99)
const RAINY_CODES = [
  [51, 67],
  [80, 82],
  [95, 99],
];

// 맑음(0), 대체로 맑음(1)
const SUNNY_CODES = [0, 1];

const isNumber = (v) => typeof v === "number" && Number.isFinite(v);

// code: WMO weather_code, windKmh: 10m 풍속(km/h). 값이 이상하면 그 조건만 건너뛴다
export function getWeatherType(code, windKmh) {
  const hasCode = isNumber(code);
  if (hasCode && RAINY_CODES.some(([from, to]) => code >= from && code <= to)) return WeatherType.RAINY;
  if (isNumber(windKmh) && windKmh >= WINDY_KMH) return WeatherType.WINDY;
  if (hasCode && SUNNY_CODES.includes(code)) return WeatherType.SUNNY;
  return WeatherType.CLOUDY;
}

// 주소 검색 문자열("?weather=rainy") → 강제 지정 날씨, 없거나 모르는 값이면 null
export function parseWeatherOverride(search) {
  if (typeof search !== "string" || search === "") return null;
  const value = new URLSearchParams(search).get("weather");
  const type = value?.trim().toLowerCase();
  return WEATHER_TYPES.includes(type) ? type : null;
}

// ── 캐시 (LOBBY_WEATHER) ─────────────────────────────────────
// { fetchedAt, lat, lon, weatherCode, windKmh }: 조회한 원본 값을 저장하고, 배경 종류는 그릴 때 계산한다

// 이 시간 안에 조회한 값이 있으면 API를 다시 부르지 않는다
export const WEATHER_CACHE_MS = 30 * 60 * 1000;
// 조회에 실패하면 이 시간 동안은 다시 시도하지 않는다 (오프라인에서 계속 부르지 않게)
export const WEATHER_RETRY_MS = 5 * 60 * 1000;

// 위치를 모를 때 쓰는 좌표 (포항)
export const POHANG = { lat: 36.02, lon: 129.34 };

// 좌표는 소수점 2자리(약 1km)로 반올림해서 쓰고 저장한다
export const roundCoord = (n) => Math.round(n * 100) / 100;

// 저장된 값이 없거나 깨졌을 때 (불러오기 전 null과 구분하려고 빈 객체로 둔다)
export const EMPTY_WEATHER_CACHE = Object.freeze({ fetchedAt: null });

// 저장값 → 캐시. 숫자 칸이 하나라도 이상하면 빈 캐시
export function normalizeWeatherCache(raw) {
  if (!raw || typeof raw !== "object") return EMPTY_WEATHER_CACHE;
  const { fetchedAt, lat, lon, weatherCode, windKmh } = raw;
  if (![ fetchedAt, lat, lon, weatherCode, windKmh ].every(isNumber)) return EMPTY_WEATHER_CACHE;
  return { fetchedAt, lat, lon, weatherCode, windKmh };
}

// now 기준으로 30분 안에 조회한 값인지 (시계가 거꾸로 가 있으면 오래된 것으로 본다)
export function isWeatherCacheFresh(cache, now) {
  const at = cache?.fetchedAt;
  return isNumber(at) && now >= at && now - at < WEATHER_CACHE_MS;
}

// 캐시 → 배경 종류, 조회한 값이 없으면 null (기본 배경)
export function weatherTypeOf(cache) {
  return isNumber(cache?.fetchedAt) ? getWeatherType(cache.weatherCode, cache.windKmh) : null;
}
