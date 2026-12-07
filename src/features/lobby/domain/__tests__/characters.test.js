import { CHARACTERS, DEFAULT_CHARACTER_ID, findCharacter, normalizeCharacterId } from "../characters";

describe("로비 캐릭터", () => {
  test("고양이 3종, id가 겹치지 않는다", () => {
    expect(CHARACTERS.map((c) => c.id)).toEqual(["explorer", "gray", "black"]);
  });

  test("기본 캐릭터는 탐험가 냥이", () => {
    expect(DEFAULT_CHARACTER_ID).toBe("explorer");
    expect(findCharacter(DEFAULT_CHARACTER_ID).name).toBe("탐험가 냥이");
  });

  test("저장된 값이 없거나 목록에 없는 id면 기본 캐릭터", () => {
    expect(normalizeCharacterId(null)).toBe("explorer");
    expect(normalizeCharacterId("orange-cat")).toBe("explorer");
    expect(normalizeCharacterId("black")).toBe("black");
  });

  test("findCharacter는 모르는 id에 기본 캐릭터를 돌려준다", () => {
    expect(findCharacter("gray").name).toBe("회색 냥이");
    expect(findCharacter("nope").id).toBe("explorer");
  });
});
