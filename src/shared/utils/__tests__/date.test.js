import { formatShortDateLabel } from "../date";

describe("로비 상태바 날짜", () => {
  test("MM.DD (요일) 형식", () => {
    expect(formatShortDateLabel("2026-12-07")).toBe("12.07 (월)");
    expect(formatShortDateLabel("2026-12-13")).toBe("12.13 (일)");
  });

  test("한 자리 월·일은 0을 붙인다", () => {
    expect(formatShortDateLabel("2027-01-02")).toBe("01.02 (토)");
  });
});
