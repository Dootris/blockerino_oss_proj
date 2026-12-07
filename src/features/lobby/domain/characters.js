// src/features/lobby/domain/characters.js
// 로비 캐릭터 목록 (순수 데이터)
// - { id, name, sprite, pixelArt }
//   sprite: 캐릭터 png (require). 있으면 이미지로 그린다. 지금은 에셋이 없어서 전부 null
//   pixelArt: sprite가 없을 때 쓰는 임시 픽셀 고양이 (domain/pixelArt.js 형식)
// - 고양이 모양은 같고 팔레트만 다르다 (고글 + 스카프 채굴 고양이)
import { lobbyColors as L } from "../../../shared/utils/Color";

// 16x16 앉은 고양이. o 외곽선, b 털, l 밝은 털, e 눈, p 분홍(귀·코), g 고글 테, w 렌즈, k 고글 끈, s 스카프
const CAT_PIXELS = [
  "..oo........oo..",
  ".obbo......obbo.",
  ".obpbo....obpbo.",
  ".obbbbbbbbbbbbo.",
  "obgggbbbbbbgggbo",
  "obgwgkkkkkkgwgbo",
  "obgggbbbbbbgggbo",
  "obbbbbbbbbbbbbbo",
  "obbebbllllbbebbo",
  "obbbbllppllbbbbo",
  ".obbssssssssbbo.",
  ".obbbsslllbbbbo.",
  ".obblllllllbbbo.",
  ".obblllllllbbbo.",
  ".obllobbbbollbo.",
  "..oooo....oooo..",
];

const gear = { g: L.goggleFrame, w: L.goggleLens, k: L.goggleStrap, s: L.scarf, p: L.catPink, e: L.catEye };

const cat = (body, light, outline) => ({
  pixels: CAT_PIXELS,
  palette: { ...gear, o: outline, b: body, l: light },
});

export const CHARACTERS = [
  { id: "orange-cat", name: "치즈", sprite: null, pixelArt: cat(L.catOrange, L.catCream, L.catOutline) },
  { id: "gray-cat", name: "회색이", sprite: null, pixelArt: cat(L.catGray, L.catGrayLight, L.catOutline) },
  { id: "black-cat", name: "까망이", sprite: null, pixelArt: cat(L.catBlack, L.catBlackLight, L.catBlackOutline) },
];

export const DEFAULT_CHARACTER_ID = CHARACTERS[0].id;

// 저장된 값 → 있는 캐릭터 id (없거나 모르는 id면 기본 캐릭터)
export function normalizeCharacterId(raw) {
  return CHARACTERS.some((c) => c.id === raw) ? raw : DEFAULT_CHARACTER_ID;
}

export function findCharacter(id) {
  return CHARACTERS.find((c) => c.id === id) ?? CHARACTERS[0];
}
