// src/features/lobby/domain/collectibles.js
// 로비 진열장에 놓는 장식 (순수 데이터)
// - 지금은 획득·잠금 규칙이 없어서 고정된 장식이다
// - 나중에 실제 수집품이 생기면 이 배열을 보유 수집품 목록으로 바꾸면 된다
// - icon: domain/pixelArt.js의 PIXEL_ICONS 키, 또는 기존 타일 이미지 "tile:gold" | "tile:stone" | "tile:grass"
export const SHELF_ROWS = [
  [
    { id: "trophy", name: "트로피", icon: "collectibles" },
    { id: "gem", name: "보석", icon: "gem" },
  ],
  [
    { id: "pickaxe", name: "곡괭이", icon: "logo" },
    { id: "orb", name: "수정구", icon: "orb" },
  ],
  [
    { id: "gold-ore", name: "금광석", icon: "tile:gold" },
    { id: "stone", name: "돌", icon: "tile:stone" },
  ],
];

const TILE_PREFIX = "tile:";

// "tile:gold" → "gold", 타일이 아니면 null
export function tileNameOf(icon) {
  return typeof icon === "string" && icon.startsWith(TILE_PREFIX) ? icon.slice(TILE_PREFIX.length) : null;
}
