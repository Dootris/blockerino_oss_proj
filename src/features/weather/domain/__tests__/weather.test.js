import {
  EMPTY_WEATHER_CACHE,
  POHANG,
  WEATHER_CACHE_MS,
  WINDY_KMH,
  WeatherType,
  getWeatherType,
  isWeatherCacheFresh,
  normalizeWeatherCache,
  parseWeatherOverride,
  roundCoord,
  weatherTypeOf,
} from "../weather";

describe("날씨 분류 getWeatherType", () => {
  test("비 코드 구간의 양 끝은 rainy", () => {
    for (const code of [51, 67, 80, 82, 95, 99]) {
      expect(getWeatherType(code, 0)).toBe(WeatherType.RAINY);
    }
  });

  test("비 코드 구간 바로 바깥은 rainy가 아니다", () => {
    for (const code of [50, 68, 79, 83, 94, 100]) {
      expect(getWeatherType(code, 0)).not.toBe(WeatherType.RAINY);
    }
  });

  test("맑음(0)·대체로 맑음(1)은 sunny, 구름 조금(2)부터는 cloudy", () => {
    expect(getWeatherType(0, 0)).toBe(WeatherType.SUNNY);
    expect(getWeatherType(1, 0)).toBe(WeatherType.SUNNY);
    expect(getWeatherType(2, 0)).toBe(WeatherType.CLOUDY);
    expect(getWeatherType(3, 0)).toBe(WeatherType.CLOUDY);
  });

  test("풍속 기준은 25km/h 이상", () => {
    expect(WINDY_KMH).toBe(25);
    expect(getWeatherType(0, 24.9)).toBe(WeatherType.SUNNY);
    expect(getWeatherType(0, 25)).toBe(WeatherType.WINDY);
    expect(getWeatherType(3, 40)).toBe(WeatherType.WINDY);
  });

  test("우선순위: 비 > 바람 > 맑음 > 흐림", () => {
    expect(getWeatherType(61, 50)).toBe(WeatherType.RAINY);
    expect(getWeatherType(0, 30)).toBe(WeatherType.WINDY);
    expect(getWeatherType(1, 10)).toBe(WeatherType.SUNNY);
  });

  test("눈·안개·모르는 코드는 cloudy", () => {
    for (const code of [45, 48, 71, 75, 77, 85, 86, 4, 999, -1]) {
      expect(getWeatherType(code, 0)).toBe(WeatherType.CLOUDY);
    }
  });

  test("값이 이상하면 그 조건만 건너뛴다", () => {
    expect(getWeatherType(null, null)).toBe(WeatherType.CLOUDY);
    expect(getWeatherType(undefined, 30)).toBe(WeatherType.WINDY);
    expect(getWeatherType("61", NaN)).toBe(WeatherType.CLOUDY);
    expect(getWeatherType(0, "30")).toBe(WeatherType.SUNNY);
  });
});

describe("시연용 강제 지정 parseWeatherOverride", () => {
  test("4종 모두 인식한다", () => {
    for (const type of ["sunny", "rainy", "windy", "cloudy"]) {
      expect(parseWeatherOverride(`?weather=${type}`)).toBe(type);
    }
  });

  test("다른 파라미터와 같이 있어도, 대소문자·공백이 섞여도 인식한다", () => {
    expect(parseWeatherOverride("?lang=ko&weather=Rainy")).toBe("rainy");
    expect(parseWeatherOverride("weather=%20windy%20")).toBe("windy");
  });

  test("없거나 모르는 값이면 null", () => {
    expect(parseWeatherOverride("")).toBeNull();
    expect(parseWeatherOverride(null)).toBeNull();
    expect(parseWeatherOverride("?lang=ko")).toBeNull();
    expect(parseWeatherOverride("?weather=snowy")).toBeNull();
    expect(parseWeatherOverride("?weather=")).toBeNull();
  });
});

describe("날씨 캐시", () => {
  const saved = { fetchedAt: 1_000_000, lat: 36.02, lon: 129.34, weatherCode: 61, windKmh: 12.5 };

  test("포항 좌표, 좌표 반올림은 소수점 2자리", () => {
    expect(POHANG).toEqual({ lat: 36.02, lon: 129.34 });
    expect(roundCoord(36.01937)).toBe(36.02);
    expect(roundCoord(129.3449)).toBe(129.34);
    expect(roundCoord(-33.8688)).toBe(-33.87);
  });

  test("저장값이 온전하면 그대로, 없거나 깨졌으면 빈 캐시", () => {
    expect(normalizeWeatherCache(saved)).toEqual(saved);
    expect(normalizeWeatherCache(null)).toBe(EMPTY_WEATHER_CACHE);
    expect(normalizeWeatherCache("x")).toBe(EMPTY_WEATHER_CACHE);
    expect(normalizeWeatherCache({ ...saved, weatherCode: "61" })).toBe(EMPTY_WEATHER_CACHE);
    expect(normalizeWeatherCache({ ...saved, windKmh: undefined })).toBe(EMPTY_WEATHER_CACHE);
  });

  test("30분 안에 조회한 값만 신선하다", () => {
    expect(WEATHER_CACHE_MS).toBe(30 * 60 * 1000);
    expect(isWeatherCacheFresh(saved, saved.fetchedAt)).toBe(true);
    expect(isWeatherCacheFresh(saved, saved.fetchedAt + WEATHER_CACHE_MS - 1)).toBe(true);
    expect(isWeatherCacheFresh(saved, saved.fetchedAt + WEATHER_CACHE_MS)).toBe(false);
  });

  test("빈 캐시·불러오기 전·시계가 거꾸로면 신선하지 않다", () => {
    expect(isWeatherCacheFresh(EMPTY_WEATHER_CACHE, 0)).toBe(false);
    expect(isWeatherCacheFresh(null, 0)).toBe(false);
    expect(isWeatherCacheFresh(saved, saved.fetchedAt - 1)).toBe(false);
  });

  test("캐시 → 배경 종류, 조회한 값이 없으면 null", () => {
    expect(weatherTypeOf(saved)).toBe(WeatherType.RAINY);
    expect(weatherTypeOf({ ...saved, weatherCode: 0, windKmh: 3 })).toBe(WeatherType.SUNNY);
    expect(weatherTypeOf(EMPTY_WEATHER_CACHE)).toBeNull();
    expect(weatherTypeOf(null)).toBeNull();
  });
});
