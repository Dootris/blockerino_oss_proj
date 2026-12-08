import { buildWeatherUrl, fetchCurrentWeather, parseWeatherResponse } from "../weatherApi";

const okResponse = (body) => ({ ok: true, status: 200, json: async () => body });

describe("Open-Meteo 날씨 조회", () => {
  let warn;
  beforeEach(() => {
    warn = jest.spyOn(console, "warn").mockImplementation(() => {});
  });
  afterEach(() => warn.mockRestore());

  test("요청 주소: 좌표 + 현재 날씨 코드·풍속(km/h)", () => {
    expect(buildWeatherUrl(36.02, 129.34)).toBe(
      "https://api.open-meteo.com/v1/forecast?latitude=36.02&longitude=129.34&current=weather_code,wind_speed_10m&wind_speed_unit=kmh&timezone=auto"
    );
  });

  test("응답에서 코드·풍속만 꺼낸다", () => {
    expect(parseWeatherResponse({ current: { weather_code: 61, wind_speed_10m: 15.2, time: "x" } })).toEqual({
      weatherCode: 61,
      windKmh: 15.2,
    });
  });

  test("형식이 이상한 응답은 null", () => {
    expect(parseWeatherResponse(null)).toBeNull();
    expect(parseWeatherResponse({})).toBeNull();
    expect(parseWeatherResponse({ current: { weather_code: "61", wind_speed_10m: 3 } })).toBeNull();
    expect(parseWeatherResponse({ current: { weather_code: 3 } })).toBeNull();
  });

  test("성공하면 { weatherCode, windKmh }", async () => {
    const fetchFn = jest.fn(async () => okResponse({ current: { weather_code: 0, wind_speed_10m: 30 } }));
    await expect(fetchCurrentWeather(36.02, 129.34, { fetchFn })).resolves.toEqual({ weatherCode: 0, windKmh: 30 });
    expect(fetchFn).toHaveBeenCalledTimes(1);
    expect(fetchFn.mock.calls[0][0]).toContain("latitude=36.02&longitude=129.34");
  });

  test("HTTP 오류·형식 이상·네트워크 오류는 throw 없이 null", async () => {
    const httpError = jest.fn(async () => ({ ok: false, status: 503, json: async () => ({}) }));
    const badBody = jest.fn(async () => okResponse({ error: true }));
    const offline = jest.fn(async () => {
      throw new TypeError("Failed to fetch");
    });
    await expect(fetchCurrentWeather(0, 0, { fetchFn: httpError })).resolves.toBeNull();
    await expect(fetchCurrentWeather(0, 0, { fetchFn: badBody })).resolves.toBeNull();
    await expect(fetchCurrentWeather(0, 0, { fetchFn: offline })).resolves.toBeNull();
  });

  test("시간 안에 응답이 없으면 요청을 끊고 null", async () => {
    const hang = jest.fn(
      (url, { signal }) =>
        new Promise((resolve, reject) => {
          signal.addEventListener("abort", () => reject(new Error("aborted")));
        })
    );
    await expect(fetchCurrentWeather(0, 0, { fetchFn: hang, timeoutMs: 20 })).resolves.toBeNull();
  });
});
