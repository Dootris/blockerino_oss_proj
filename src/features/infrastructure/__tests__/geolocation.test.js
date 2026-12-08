import { getUserCoords } from "../geolocation";

const fakeGeo = (impl) => ({ getCurrentPosition: jest.fn(impl) });

describe("사용자 위치 getUserCoords", () => {
  let warn;
  beforeEach(() => {
    warn = jest.spyOn(console, "warn").mockImplementation(() => {});
  });
  afterEach(() => warn.mockRestore());

  test("성공하면 소수점 2자리로 반올림한 좌표", async () => {
    const geolocation = fakeGeo((ok) => ok({ coords: { latitude: 37.56661, longitude: 126.97824 } }));
    await expect(getUserCoords({ geolocation })).resolves.toEqual({ lat: 37.57, lon: 126.98 });
  });

  test("거부·실패하면 null", async () => {
    const geolocation = fakeGeo((ok, fail) => fail({ code: 1, message: "User denied Geolocation" }));
    await expect(getUserCoords({ geolocation })).resolves.toBeNull();
  });

  test("미지원이면 null", async () => {
    await expect(getUserCoords({ geolocation: undefined })).resolves.toBeNull();
    await expect(getUserCoords({ geolocation: {} })).resolves.toBeNull();
  });

  test("권한 창에 답이 없으면 시간 초과로 null", async () => {
    const geolocation = fakeGeo(() => {});
    await expect(getUserCoords({ geolocation, timeoutMs: 20 })).resolves.toBeNull();
  });

  test("좌표가 이상하거나 getCurrentPosition이 throw해도 null", async () => {
    await expect(getUserCoords({ geolocation: fakeGeo((ok) => ok({ coords: {} })) })).resolves.toBeNull();
    const throwing = fakeGeo(() => {
      throw new Error("insecure origin");
    });
    await expect(getUserCoords({ geolocation: throwing })).resolves.toBeNull();
  });
});
