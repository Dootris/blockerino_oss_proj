import { PIXEL_ICONS } from "../pixelArt";
import { SHELF_ROWS, tileNameOf } from "../collectibles";

describe("진열장 장식", () => {
  test("tile: 접두사를 타일 이름으로 바꾼다", () => {
    expect(tileNameOf("tile:gold")).toBe("gold");
    expect(tileNameOf("gem")).toBeNull();
  });

  test("모든 아이콘이 픽셀 아이콘 또는 기존 타일이다", () => {
    for (const item of SHELF_ROWS.flat()) {
      const tile = tileNameOf(item.icon);
      if (tile) expect(["gold", "stone", "grass"]).toContain(tile);
      else expect(PIXEL_ICONS[item.icon]).toBeDefined();
    }
  });

  test("id가 겹치지 않는다", () => {
    const ids = SHELF_ROWS.flat().map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
