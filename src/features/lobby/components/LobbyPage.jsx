// src/features/lobby/components/LobbyPage.jsx
// 메인 로비: 앱을 켜면 처음 보이는 화면. 하위 컴포넌트 배치만 담당한다
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useLobbyNavigation } from "@/src/state/useLobby";
import { pixelColors as C } from "@/src/shared/utils/Color";

export default function LobbyPage() {
	const { openTodo, startUnlimitMode } = useLobbyNavigation();

	return (
		<View style={s.screen}>
			<Text style={s.title}>DOOTRIS</Text>
			<Pressable style={s.button} onPress={startUnlimitMode} accessibilityRole="button">
				<Text style={s.buttonText}>게임 플레이</Text>
			</Pressable>
			<Pressable style={s.button} onPress={openTodo} accessibilityRole="button">
				<Text style={s.buttonText}>To-do</Text>
			</Pressable>
		</View>
	);
}

const s = StyleSheet.create({
	screen: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12, backgroundColor: C.bg },
	title: { fontFamily: "SilkscreenBold", fontSize: 40, color: C.text },
	button: {
		minWidth: 200,
		height: 48,
		alignItems: "center",
		justifyContent: "center",
		backgroundColor: C.woodMid,
		borderWidth: 3,
		borderColor: C.woodDark,
	},
	buttonText: { fontSize: 18, fontWeight: "900", color: C.text },
});
