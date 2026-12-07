// src/features/lobby/components/CollectibleShelf.jsx
// 수집품 진열장: 배경에 그려진 책장 위에 겹치는 투명 클릭 영역. 누르면 onPress ("준비 중" 안내)
// - items(domain/collectibles.js SHELF_ITEMS)가 생기면 책장 위에 그린다. 지금은 빈 배열
// - 획득·잠금 규칙은 없다
import { Pressable } from "react-native";
import { LOBBY_LAYOUT } from "../domain/layout";
import { absoluteBox } from "./PixelImage";

export default function CollectibleShelf({ items = [], onPress }) {
	return (
		<Pressable
			onPress={onPress}
			accessibilityRole="button"
			accessibilityLabel={`수집품 진열장${items.length ? ` (${items.length}개)` : ""}`}
			style={absoluteBox(LOBBY_LAYOUT.shelf)}
		/>
	);
}
