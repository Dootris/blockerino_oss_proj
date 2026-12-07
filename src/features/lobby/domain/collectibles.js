// src/features/lobby/domain/collectibles.js
// 로비 수집품 진열장 데이터 (순수 데이터)
// - 책장·트로피·광물은 배경(room_bg.png)에 이미 그려져 있다. 지금은 진열할 실제 수집품이 없다
// - 획득·잠금 규칙이 정해지면 보유 수집품을 이 형태로 넘겨서 책장 위에 얹는다
//   { id, name, asset }  asset: LOBBY_ASSETS 키 (이미지 require는 assets.js에서만)
export const SHELF_ITEMS = [];

export const COLLECTIBLES_COMING_SOON = "수집품은 준비 중이에요";
