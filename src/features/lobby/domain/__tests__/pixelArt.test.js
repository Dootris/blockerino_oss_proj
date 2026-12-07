import { PIXEL_ICONS, isValidPixelArt, toRuns } from "../pixelArt";

describe("픽셀 격자", () => {
  test("같은 글자끼리 묶는다", () => {
    expect(toRuns("..aab")).toEqual([
      { char: ".", length: 2 },
      { char: "a", length: 2 },
      { char: "b", length: 1 },
    ]);
  });

  test("줄 길이가 다르거나 팔레트에 없는 글자가 있으면 잘못된 격자", () => {
    expect(isValidPixelArt({ pixels: ["aa", "a"], palette: { a: "#000" } })).toBe(false);
    expect(isValidPixelArt({ pixels: ["ab"], palette: { a: "#000" } })).toBe(false);
    expect(isValidPixelArt({ pixels: ["a."], palette: { a: "#000" } })).toBe(true);
  });

  test.each(Object.keys(PIXEL_ICONS))("아이콘 %s 격자가 올바르다", (name) => {
    expect(isValidPixelArt(PIXEL_ICONS[name])).toBe(true);
  });
});
