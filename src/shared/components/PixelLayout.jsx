// 페이지 공용 레이아웃 조각: 타일 이미지, 헤더, 지표면 띠, 하단 탭바
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { pixelColors as C } from "@/src/shared/utils/Color";

export const TILE = {
	grass: require("../../../assets/images/tiles/grass.png"),
	stone: require("../../../assets/images/tiles/stone.png"),
	gold: require("../../../assets/images/tiles/gold.png"),
};

// 로고 + 오른쪽 배지 (+ right: 배지 옆에 붙는 버튼 등)
export function AppHeader({ badgeLabel, badgeValue, right }) {
	return (
		<View style={s.header}>
			<View style={s.logoRow}>
				<Image source={TILE.gold} style={s.logoIcon} />
				<Text style={s.logo}>DOOTRIS</Text>
			</View>
			<View style={s.headerRight}>
				{badgeLabel != null && (
					<View style={s.badge}>
						<Text style={s.badgeLabel}>{badgeLabel}</Text>
						<Text style={s.badgeValue}>{badgeValue}</Text>
					</View>
				)}
				{right}
			</View>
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

// 하단 탭 (세 페이지 공통): game / todo / shop
export function TabBar({ active, onNavigate }) {
	const tabs = [
		{ key: "game", label: "게임", icon: TILE.stone },
		{ key: "todo", label: "TODO", icon: TILE.gold },
		{ key: "shop", label: "상점", icon: TILE.grass },
	];
	return (
		<View style={s.tabBar}>
			{tabs.map((tab) => {
				const isActive = tab.key === active;
				return (
					<Pressable
						key={tab.key}
						style={[s.tab, isActive && s.tabActive]}
						onPress={() => onNavigate?.(tab.key)}
						accessibilityRole="tab"
						accessibilityState={{ selected: isActive }}
					>
						<Image source={tab.icon} style={s.tabIcon} />
						<Text style={[s.tabText, isActive && s.tabTextActive]}>{tab.label}</Text>
					</Pressable>
				);
			})}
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
	logoRow: { flexDirection: "row", alignItems: "center", gap: 8 },
	headerRight: { flexDirection: "row", alignItems: "center", gap: 6 },
	logoIcon: { width: 30, height: 30 },
	logo: { fontSize: 26, fontWeight: "900", color: C.text, letterSpacing: 1 },
	badge: {
		paddingHorizontal: 10,
		paddingVertical: 2,
		backgroundColor: C.bg,
		borderWidth: 3,
		borderColor: C.woodMid,
		alignItems: "center",
	},
	badgeLabel: { fontSize: 10, color: C.sub },
	badgeValue: { fontSize: 16, fontWeight: "800", color: C.gold },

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

	tabBar: {
		flexDirection: "row",
		gap: 10,
		paddingHorizontal: 12,
		paddingVertical: 8,
		backgroundColor: C.headerBg,
		borderTopWidth: 3,
		borderColor: C.woodDark,
	},
	tab: {
		flex: 1,
		height: 48,
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
		gap: 8,
		backgroundColor: C.woodMid,
		borderWidth: 3,
		borderColor: C.woodDark,
	},
	tabActive: { backgroundColor: C.gold },
	tabIcon: { width: 26, height: 26 },
	tabText: { fontSize: 17, fontWeight: "900", color: C.text },
	tabTextActive: { color: C.textDark },
});
