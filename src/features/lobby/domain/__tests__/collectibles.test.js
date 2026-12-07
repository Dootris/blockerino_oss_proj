import { SHELF_ITEMS } from "../collectibles";
import { LOBBY_LAYOUT } from "../layout";

describe("수집품 진열장", () => {
  test("획득 규칙이 없어서 진열할 수집품은 아직 없다", () => {
    expect(SHELF_ITEMS).toEqual([]);
  });

  test("클릭 영역은 책장 위치(400, 285, 280×330)", () => {
    expect(LOBBY_LAYOUT.shelf).toEqual({ x: 400, y: 285, width: 280, height: 330 });
  });
});
