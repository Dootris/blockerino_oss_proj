// src/features/lobby/components/LobbyActions.jsx
// 하단 주요 버튼: 게임 플레이(보라) / To-do(초록)
// 레퍼런스의 작은 "스테이지 모드 / 무한 모드" 버튼은 모드 선택 모달과 겹쳐서 넣지 않았다
import { Pressable, StyleSheet, Text, View } from "react-native";
import { lobbyColors as L, pixelColors as C } from "@/src/shared/utils/Color";
import LobbyIcon from "./LobbyIcon";

export default function LobbyActions({ onGamePlay, onTodo, compact }) {
	return (
		<View style={[s.row, compact && s.rowCompact]} pointerEvents="box-none">
			<BigButton
				label="게임 플레이"
				icon="logo"
				color={L.purple}
				light={L.purpleLight}
				onPress={onGamePlay}
				compact={compact}
			/>
			<BigButton
				label="To-do"
				icon="list"
				color={C.green}
				light={C.stud}
				onPress={onTodo}
				compact={compact}
			/>
		</View>
	);
}

function BigButton({ label, icon, color, light, onPress, compact }) {
	return (
		<Pressable
			onPress={onPress}
			accessibilityRole="button"
			accessibilityLabel={label}
			style={({ pressed }) => [
				s.button,
				compact && s.buttonCompact,
				{ backgroundColor: color, borderTopColor: light, borderLeftColor: light },
				pressed && s.pressed,
			]}
		>
			<LobbyIcon name={icon} size={compact ? 28 : 38} />
			<Text style={[s.label, compact && s.labelCompact]}>{label}</Text>
		</Pressable>
	);
}

const s = StyleSheet.create({
	row: { flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 40 },
	rowCompact: { flexDirection: "column", alignItems: "stretch", gap: 10 },
	button: {
		minWidth: 300,
		height: 84,
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
		gap: 16,
		paddingHorizontal: 28,
		borderWidth: 5,
		borderColor: C.woodDark,
		// 픽셀 그림자 (blur 없이 오프셋만)
		shadowColor: L.shadow,
		shadowOffset: { width: 6, height: 6 },
		shadowOpacity: 1,
		shadowRadius: 0,
	},
	buttonCompact: { minWidth: 0, height: 56, borderWidth: 4 },
	pressed: { transform: [{ translateY: 3 }], shadowOffset: { width: 3, height: 3 } },
	label: { fontSize: 32, fontWeight: "900", color: C.white, textShadowColor: C.woodDark, textShadowOffset: { width: 2, height: 2 }, textShadowRadius: 0 },
	labelCompact: { fontSize: 22 },
});
