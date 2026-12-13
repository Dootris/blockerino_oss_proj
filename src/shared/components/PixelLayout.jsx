// 페이지 공용 레이아웃 조각: 타일 이미지, 헤더, 지표면 띠
import { Image, StyleSheet, Text, View } from "react-native";
import { pixelColors as C } from "@/src/shared/utils/Color";
import PixelImage from "@/src/features/lobby/components/PixelImage";
import { LOBBY_ASSETS } from "@/src/features/lobby/assets";

export const TILE = {
	grass: require("../../../assets/images/tiles/grass.png"),
	stone: require("../../../assets/images/tiles/stone.png"),
	gold: require("../../../assets/images/tiles/gold.png"),
};

// 로비 로고(logo.png 525×131)를 헤더 높이에 맞춰 비율 그대로 줄인다
const LOGO_HEIGHT = 40;
const LOGO_WIDTH = Math.round((LOGO_HEIGHT * 525) / 131);

// 왼쪽 로고 + 오른쪽(right: 홈 버튼 등)
export function AppHeader({ right }) {
	return (
		<View style={s.header}>
			<View accessibilityRole="header" accessibilityLabel="DOOTRIS">
				<PixelImage source={LOBBY_ASSETS.logo} width={LOGO_WIDTH} height={LOGO_HEIGHT} />
			</View>
			<View style={s.headerRight}>{right}</View>
		</View>
	);
}

// 지표면 느낌의 블럭 띠. skin: "grass"(기본) | "stone" | "gold" (상점 스킨)
export function SurfaceStrip({ skin = "grass" }) {
	const tile = TILE[skin] ?? TILE.grass;
	return (
		<View style={s.surface}>
			{Array.from({ length: 24 }).map((_, i) => (
				<Image key={i} source={tile} style={s.surfaceTile} />
			))}
		</View>
	);
}

// 라벨 + 큰 숫자 (누적 기록 카드 등)
export function Stat({ label, value, unit, valueColor }) {
	return (
		<View style={s.stat}>
			<Text style={s.statLabel}>{label}</Text>
			<Text style={[s.statValue, valueColor && { color: valueColor }]}>
				{value}
				{unit ? <Text style={s.statUnit}> {unit}</Text> : null}
			</Text>
		</View>
	);
}

const s = StyleSheet.create({
	header: {
		height: 64,
		paddingHorizontal: 16,
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		backgroundColor: C.headerBg,
		borderBottomWidth: 3,
		borderColor: C.woodDark,
	},
	headerRight: { flexDirection: "row", alignItems: "center", gap: 6 },

	surface: {
		height: 24,
		flexDirection: "row",
		overflow: "hidden",
		borderBottomWidth: 3,
		borderColor: C.woodDark,
	},
	surfaceTile: { width: 24, height: 24 },

	stat: { flex: 1, alignItems: "center", gap: 4 },
	statLabel: { fontSize: 12, color: C.sub },
	statValue: { fontSize: 22, fontWeight: "900", color: C.text },
	statUnit: { fontSize: 14, fontWeight: "700" },
});
