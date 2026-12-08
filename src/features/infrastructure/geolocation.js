// src/features/infrastructure/geolocation.js
// 사용자 현재 위치 (브라우저 Geolocation API, 새 라이브러리 없음)
// - 좌표는 소수점 2자리(약 1km)로 반올림해서 돌려준다
// - 거부·실패·미지원·시간 초과면 null을 돌려주고 throw하지 않는다 (날씨는 포항 좌표로 대신 조회)
// - 권한 창에 답하지 않고 있으면 브라우저 timeout 옵션이 동작하지 않아서, 직접 타이머를 건다
import { roundCoord } from "@/src/features/weather/domain/weather";

const TIMEOUT_MS = 5000;
// 30분 안에 얻은 위치면 브라우저가 다시 재지 않고 그 값을 준다 (날씨 캐시 주기와 같음)
const MAX_AGE_MS = 30 * 60 * 1000;

const defaultGeolocation = () => (typeof navigator !== "undefined" ? navigator.geolocation : undefined);

export function getUserCoords({ geolocation = defaultGeolocation(), timeoutMs = TIMEOUT_MS } = {}) {
  if (!geolocation?.getCurrentPosition) return Promise.resolve(null);
  return new Promise((resolve) => {
    let done = false;
    const finish = (value) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      resolve(value);
    };
    const timer = setTimeout(() => finish(null), timeoutMs);
    try {
      geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos?.coords?.latitude;
          const lon = pos?.coords?.longitude;
          finish(Number.isFinite(lat) && Number.isFinite(lon) ? { lat: roundCoord(lat), lon: roundCoord(lon) } : null);
        },
        (err) => {
          console.warn("위치 조회 실패, 포항 좌표 사용", err?.message ?? err);
          finish(null);
        },
        { enableHighAccuracy: false, timeout: timeoutMs, maximumAge: MAX_AGE_MS }
      );
    } catch (e) {
      console.warn("위치 조회 실패, 포항 좌표 사용", e?.message ?? e);
      finish(null);
    }
  });
}
