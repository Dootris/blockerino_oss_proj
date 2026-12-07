import { CHARACTERS, DEFAULT_CHARACTER_ID, findCharacter, normalizeCharacterId } from "../characters";
import { isValidPixelArt } from "../pixelArt";

describe("로비 캐릭터", () => {
  test("id가 겹치지 않는다", () => {
    const ids = CHARACTERS.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test.each(CHARACTERS.map((c) => [c.id, c]))("%s 임시 픽셀 고양이 격자가 올바르다", (_, c) => {
    expect(isValidPixelArt(c.pixelArt)).toBe(true);
  });

  test("저장된 값이 없거나 모르는 id면 기본 캐릭터", () => {
    expect(normalizeCharacterId(null)).toBe(DEFAULT_CHARACTER_ID);
    expect(normalizeCharacterId("dog")).toBe(DEFAULT_CHARACTER_ID);
    expect(normalizeCharacterId("black-cat")).toBe("black-cat");
  });

  test("findCharacter는 모르는 id에 기본 캐릭터를 돌려준다", () => {
    expect(findCharacter("gray-cat").name).toBe("회색이");
    expect(findCharacter("nope").id).toBe(DEFAULT_CHARACTER_ID);
  });
});
