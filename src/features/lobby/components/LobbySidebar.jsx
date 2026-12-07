// src/features/lobby/components/LobbySidebar.jsx
// 좌측 사이드바: 로비(현재) / To-do / 수집품 / 설정
// 넓은 화면에서는 세로 나무 표지판, 좁은 화면에서는 상단 가로줄
import { Pressable, StyleSheet, Text, View } from "react-native";
import { lobbyColors as L, pixelColors as C } from "@/src/shared/utils/Color";
import { badgeLabel } from "../domain/lobbyStatus";
import LobbyIcon from "./LobbyIcon";

export const SidebarItem = {
	LOBBY: "lobby",
	TODO: "todo",
	COLLECTIBLES: "collectibles",
	SETTINGS: "settings",
};

const ITEMS = [
	{ key: SidebarItem.LOBBY, label: "로비", icon: "home" },
	{ key: SidebarItem.TODO, label: "To-do", icon: "list" },
	{ key: SidebarItem.COLLECTIBLES, label: "수집품", icon: "collectibles" },
	{ key: SidebarItem.SETTINGS, label: "설정", icon: "settings" },
];

// active: 강조할 메뉴, badges: { [key]: number }, onSelect(key)
export default function LobbySidebar({ active = SidebarItem.LOBBY, badges = {}, onSelect, compact }) {
	return (
		<View style={[s.list, compact && s.listCompact]} accessibilityRole="menu">
			{ITEMS.map((item) => {
				const isActive = item.key === active;
				const badge = badgeLabel(badges[item.key]);
				return (
					<Pressable
						key={item.key}
						onPress={() => onSelect?.(item.key)}
						accessibilityRole="menuitem"
						accessibilityState={{ selected: isActive }}
						accessibilityLabel={badge ? `${item.label} (${badge})` : item.label}
						style={({ pressed }) => [
							s.item,
							compact && s.itemCompact,
							isActive && s.itemActive,
							pressed && s.itemPressed,
						]}
					>
						<LobbyIcon name={item.icon} size={compact ? 20 : 28} />
						<Text style={[s.label, compact && s.labelCompact, isActive && s.labelActive]}>{item.label}</Text>
						{badge && (
							<View style={s.badge}>
								<Text style={s.badgeText}>{badge}</Text>
							</View>
						)}
					</Pressable>
				);
			})}
		</View>
	);
}

const s = StyleSheet.create({
	list: { width: 220, gap: 14, marginTop: "6%" },
	listCompact: { width: "100%", flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 0 },
	item: {
		height: 64,
		flexDirection: "row",
		alignItems: "center",
		gap: 14,
		paddingHorizontal: 18,
		backgroundColor: C.woodMid,
		borderWidth: 4,
		borderColor: C.woodDark,
		borderTopColor: C.wood,
		// 픽셀 그림자: 오프셋만 있는 단색 블록
		shadowColor: L.shadow,
		shadowOffset: { width: 4, height: 4 },
		shadowOpacity: 1,
		shadowRadius: 0,
	},
	itemCompact: { flex: 1, minWidth: 120, height: 44, gap: 8, paddingHorizontal: 10, borderWidth: 3 },
	itemActive: { backgroundColor: L.paper, borderTopColor: C.stud },
	itemPressed: { transform: [{ translateY: 2 }] },
	label: { fontSize: 22, fontWeight: "900", color: C.text },
	labelCompact: { fontSize: 15 },
	labelActive: { color: C.textDark },
	badge: {
		position: "absolute",
		top: -10,
		right: -10,
		minWidth: 28,
		height: 28,
		paddingHorizontal: 4,
		alignItems: "center",
		justifyContent: "center",
		backgroundColor: L.badgeRed,
		borderWidth: 3,
		borderColor: C.white,
	},
	badgeText: { fontSize: 14, fontWeight: "900", color: C.white },
});
