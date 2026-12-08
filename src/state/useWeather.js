// src/state/useWeather.js
// 로비 날씨: 캐시(LOBBY_WEATHER) → 필요할 때만 Open-Meteo 조회 → 배경 종류(weatherType)
// - 캐시 atom은 앱 전체에서 하나라서, 로비가 다시 마운트돼도 마지막 날씨가 바로 보인다 (노을 방 → 날씨 페이드 반복 없음)
// - 조회는 마운트 후(useEffect)에만 한다. 정적 렌더·첫 렌더는 항상 기본 배경(null) → 하이드레이션 차이 없음
// - 30분 안에 조회한 값이 있으면 API를 부르지 않는다(위치도 묻지 않음). 로비가 떠 있는 동안 1분마다 확인해서 30분이 지나면 다시 조회
// - 좌표는 사용자 위치(소수점 2자리), 거부·실패·미지원이면 포항
// - 실패하면 이전 캐시를 그대로 두고(없으면 기본 배경), 5분 동안은 다시 시도하지 않는다
// - 시연용: 웹 주소에 ?weather=rainy 등이 있으면 API 대신 그 값으로 고정 (저장하지 않음)
import { useEffect } from "react";
import { Platform } from "react-native";
import { atom, useAtomValue, useSetAtom } from "jotai";
import { getUserCoords } from "@/src/features/infrastructure/geolocation";
import { fetchCurrentWeather } from "@/src/features/infrastructure/weatherApi";
import { loadWeatherCache, saveWeatherCache } from "@/src/infrastructure/weatherStorage";
import {
  POHANG,
  WEATHER_RETRY_MS,
  isWeatherCacheFresh,
  normalizeWeatherCache,
  parseWeatherOverride,
  weatherTypeOf,
} from "@/src/features/weather/domain/weather";
import { persistedAtom } from "./persistedAtom";

// 캐시가 오래됐는지 확인하는 간격 (API는 30분이 지났을 때만 부른다)
const CHECK_MS = 60 * 1000;

// 조회한 날씨. 불러오기 전에는 null, 저장된 값이 없으면 빈 캐시(fetchedAt: null)
export const weatherCacheAtom = persistedAtom(loadWeatherCache, normalizeWeatherCache, saveWeatherCache, "로비 날씨");

// 시연용 강제 지정. 아직 안 읽었으면 undefined, 없으면 null
const weatherOverrideAtom = atom(undefined);

// 마지막으로 조회를 시도한 시각과 진행 중 여부 (앱이 켜져 있는 동안만)
const fetchStateAtom = atom({ attemptedAt: null, inFlight: false });

function readOverride() {
  if (Platform.OS !== "web" || typeof window === "undefined") return null;
  return parseWeatherOverride(window.location?.search ?? "");
}

// 캐시가 오래됐으면 조회해서 저장한다 (조건이 안 맞으면 아무것도 안 함)
const refreshWeatherAtom = atom(null, async (get, set) => {
  const cache = get(weatherCacheAtom);
  const now = Date.now();
  const { attemptedAt, inFlight } = get(fetchStateAtom);
  if (cache == null || get(weatherOverrideAtom) !== null) return;
  if (isWeatherCacheFresh(cache, now) || inFlight) return;
  if (attemptedAt != null && now - attemptedAt < WEATHER_RETRY_MS) return;

  set(fetchStateAtom, { attemptedAt: now, inFlight: true });
  const { lat, lon } = (await getUserCoords()) ?? POHANG;
  const weather = await fetchCurrentWeather(lat, lon);
  set(fetchStateAtom, { attemptedAt: now, inFlight: false });
  if (weather) set(weatherCacheAtom, { fetchedAt: Date.now(), lat, lon, ...weather });
});

// 로비 배경 종류: "sunny" | "rainy" | "windy" | "cloudy" | null(기본 배경)
export function useWeather() {
  const cache = useAtomValue(weatherCacheAtom);
  const override = useAtomValue(weatherOverrideAtom);
  const setOverride = useSetAtom(weatherOverrideAtom);
  const refresh = useSetAtom(refreshWeatherAtom);
  const ready = cache != null && override === null;

  useEffect(() => {
    if (override === undefined) setOverride(readOverride());
  }, [ override, setOverride ]);

  useEffect(() => {
    if (!ready) return undefined;
    refresh();
    const timer = setInterval(refresh, CHECK_MS);
    return () => clearInterval(timer);
  }, [ ready, refresh ]);

  return override ?? weatherTypeOf(cache);
}
