// src/features/lobby/domain/characters.js
// 로비 캐릭터 목록 (순수 데이터)
// - { id, name, sprite }  sprite: LOBBY_ASSETS.cats의 키 (이미지 require는 assets.js에서만)
// - 저장값(LOBBY_CHARACTER)이 목록에 없으면 기본 캐릭터(explorer)
export const CHARACTERS = [
    { id: "explorer", name: "탐험가 냥이", sprite: "explorer", price: 0 },
  { id: "gray", name: "회색 냥이", sprite: "gray", price: 500 },
  { id: "black", name: "검은 냥이", sprite: "black", price: 500 },
];

export const DEFAULT_CHARACTER_ID = "explorer";

// 저장된 값 → 있는 캐릭터 id (없거나 모르는 id면 기본 캐릭터)
export function normalizeCharacterId(raw) {
  return CHARACTERS.some((c) => c.id === raw) ? raw : DEFAULT_CHARACTER_ID;
}

export function findCharacter(id) {
  return CHARACTERS.find((c) => c.id === id) ?? CHARACTERS.find((c) => c.id === DEFAULT_CHARACTER_ID);
}
