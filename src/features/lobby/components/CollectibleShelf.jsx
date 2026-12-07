// src/features/lobby/components/CollectibleShelf.jsx
// 수집품 진열장 (장식용). 칸 내용은 domain/collectibles.js의 SHELF_ROWS
// 획득·잠금 규칙은 없다. 선반 그림은 LOBBY_ASSETS.shelf에 png를 넣으면 바뀐다
import { Image, StyleSheet, View } from "react-native";
import { TILE } from "@/src/shared/components/PixelLayout";
import { lobbyColors as L, pixelColors as C } from "@/src/shared/utils/Color";
import { LOBBY_ASSETS } from "../assets";
import { tileNameOf } from "../domain/collectibles";
import AssetSlot, { PIXELATED } from "./AssetSlot";
import LobbyIcon from "./LobbyIcon";

export default function CollectibleShelf({ rows, itemSize = 40, style }) {
	return (
		<View style={style} pointerEvents="none" accessibilityLabel="수집품 진열장 (장식)">
			<AssetSlot source={LOBBY_ASSETS.shelf} style={s.frame}>
				<View style={s.back} />
			</AssetSlot>
			<View style={s.rows}>
				{rows.map((row, i) => (
					<View key={i} style={s.row}>
						{row.map((item) => (
							<ShelfItem key={item.id} item={item} size={itemSize} />
						))}
					</View>
				))}
			</View>
		</View>
	);
}

function ShelfItem({ item, size }) {
	const tile = tileNameOf(item.icon);
	if (tile && TILE[tile]) {
		return <Image source={TILE[tile]} accessibilityLabel={item.name} style={[{ width: size * 0.8, height: size * 0.8 }, PIXELATED]} />;
	}
	return <LobbyIcon name={item.icon} size={size} />;
}

const s = StyleSheet.create({
	frame: { ...StyleSheet.absoluteFillObject, backgroundColor: L.beam, borderWidth: 4, borderColor: L.beamDark, padding: 8 },
	back: { flex: 1, backgroundColor: L.beamDark },
	rows: { ...StyleSheet.absoluteFillObject, padding: 12 },
	row: {
		flex: 1,
		flexDirection: "row",
		alignItems: "flex-end",
		justifyContent: "space-evenly",
		paddingBottom: 4,
		// 선반 판
		borderBottomWidth: 8,
		borderColor: C.wood,
	},
});
