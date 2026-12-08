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
