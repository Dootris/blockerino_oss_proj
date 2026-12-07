// src/features/lobby/components/LobbySidebar.jsx
// 좌측 사이드바: 로비(현재) / To-do / 수집품 / 설정
// - 선택된 메뉴는 sidebar_btn_active(밝은 색) + 진한 갈색 글자
// - To-do 오른쪽 위에 남은 할 일 배지 (0이거나 모르면 숨김)
// - 캔버스 좌표로 직접 놓는다
import { StyleSheet, Text, View } from "react-native";
import { pixelColors as C } from "@/src/shared/utils/Color";
import { LOBBY_ASSETS } from "../assets";
import { LOBBY_LAYOUT } from "../domain/layout";
import { badgeLabel } from "../domain/lobbyStatus";
import PixelImage, { absoluteBox } from "./PixelImage";
import PixelImageButton from "./PixelImageButton";

export const SidebarItem = {
	LOBBY: "lobby",
	TODO: "todo",
	COLLECTIBLES: "collectibles",
	SETTINGS: "settings",
};

const ITEMS = [
	{ key: SidebarItem.LOBBY, label: "로비", icon: "home" },
	{ key: SidebarItem.TODO, label: "To-do", icon: "check" },
	{ key: SidebarItem.COLLECTIBLES, label: "수집품", icon: "trophy" },
	{ key: SidebarItem.SETTINGS, label: "설정", icon: "slider" },
];

// 배지를 달 메뉴 → 좌표
const BADGE_BOX = { [SidebarItem.TODO]: LOBBY_LAYOUT.todoBadge };

// active: 강조할 메뉴, badges: { [key]: number }, onSelect(key)
export default function LobbySidebar({ active = SidebarItem.LOBBY, badges = {}, onSelect }) {
	return (
		<>
			{ITEMS.map((item, i) => {
				const isActive = item.key === active;
				const badge = badgeLabel(badges[item.key]);
				return (
					<PixelImageButton
						key={item.key}
						source={isActive ? LOBBY_ASSETS.sidebarButtonActive : LOBBY_ASSETS.sidebarButton}
						box={LOBBY_LAYOUT.sidebar[i]}
						icon={LOBBY_ASSETS.icons[item.icon]}
						inner={LOBBY_LAYOUT.sidebarInner}
						label={item.label}
						tone={isActive ? "dark" : "light"}
						onPress={() => onSelect?.(item.key)}
						accessibilityRole="menuitem"
						accessibilityState={{ selected: isActive }}
						accessibilityLabel={badge ? `${item.label} (남은 할 일 ${badge})` : item.label}
					/>
				);
			})}
			{ITEMS.map((item) => {
				const badge = badgeLabel(badges[item.key]);
				const box = BADGE_BOX[item.key];
				if (!badge || !box) return null;
				return <Badge key={`badge-${item.key}`} box={box} text={badge} />;
			})}
		</>
	);
}

function Badge({ box, text }) {
	return (
		<View style={absoluteBox(box)} pointerEvents="none">
			<PixelImage source={LOBBY_ASSETS.badge} width={box.width} height={box.height} />
			<View style={s.badgeTextBox}>
				<Text style={[s.badgeText, text.length > 2 && s.badgeTextSmall]} numberOfLines={1}>
					{text}
				</Text>
			</View>
		</View>
	);
}

const s = StyleSheet.create({
	badgeTextBox: { ...StyleSheet.absoluteFillObject, alignItems: "center", justifyContent: "center" },
	badgeText: { fontSize: 18, fontWeight: "900", color: C.white, marginTop: -1 },
	badgeTextSmall: { fontSize: 12 },
});
