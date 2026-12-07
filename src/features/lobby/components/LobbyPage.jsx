// src/features/lobby/components/LobbyPage.jsx
// 메인 로비: 앱을 켜면 처음 보이는 화면. 하위 컴포넌트 배치만 담당한다
// - 넓은 화면(PC 가로): 상단 상태바 / 왼쪽 사이드바 / 가운데 캐릭터 / 아래 버튼
// - 좁은 화면(900px 미만): 위에서 아래로 쌓는다 (사이드바는 가로줄, 버튼은 세로)
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useLobbyMaxDepth, useLobbyNavigation, useRemainingTodos } from "@/src/state/useLobby";
import { formatShortDateLabel, toDateKey } from "@/src/shared/utils/date";
import { pixelColors as C } from "@/src/shared/utils/Color";
import { useLobbyLayout } from "../useLobbyLayout";
import LobbyBackground from "./LobbyBackground";
import LobbySidebar, { SidebarItem } from "./LobbySidebar";
import LobbyStatusBar from "./LobbyStatusBar";
import LobbyToast, { useLobbyToast } from "./LobbyToast";

export default function LobbyPage() {
	const { compact } = useLobbyLayout();
	const { openTodo, startUnlimitMode, openSettings } = useLobbyNavigation();
	const maxDepth = useLobbyMaxDepth();
	const remainingTodos = useRemainingTodos();
	const [ toast, showToast ] = useLobbyToast();

	const handleSidebar = (key) => {
		if (key === SidebarItem.TODO) openTodo();
		else if (key === SidebarItem.COLLECTIBLES) showToast("수집품은 준비 중이에요");
		else if (key === SidebarItem.SETTINGS) openSettings();
		// 로비: 이미 로비라서 아무것도 하지 않음
	};

	return (
		<View style={s.screen}>
			<LobbyBackground />

			<View style={s.ui} pointerEvents="box-none">
				<LobbyStatusBar
					maxDepth={maxDepth}
					dateLabel={formatShortDateLabel(toDateKey(Date.now()))}
					remainingTodos={remainingTodos}
					compact={compact}
				/>

				<View style={[s.body, compact && s.bodyCompact]} pointerEvents="box-none">
					<LobbySidebar
						active={SidebarItem.LOBBY}
						badges={{ [SidebarItem.TODO]: remainingTodos }}
						onSelect={handleSidebar}
						compact={compact}
					/>
				</View>

				<View style={[s.actions, compact && s.actionsCompact]} pointerEvents="box-none">
					<Pressable style={s.button} onPress={startUnlimitMode} accessibilityRole="button">
						<Text style={s.buttonText}>게임 플레이</Text>
					</Pressable>
					<Pressable style={s.button} onPress={openTodo} accessibilityRole="button">
						<Text style={s.buttonText}>To-do</Text>
					</Pressable>
				</View>
			</View>

			<LobbyToast toast={toast} />
		</View>
	);
}

const s = StyleSheet.create({
	screen: { flex: 1, width: "100%", height: "100%", overflow: "hidden", backgroundColor: C.bg },
	ui: { ...StyleSheet.absoluteFillObject, padding: 14, gap: 12 },
	body: { flex: 1, flexDirection: "row", gap: 16 },
	bodyCompact: { flexDirection: "column", gap: 10 },
	actions: { flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 20, paddingBottom: "2%" },
	actionsCompact: { flexDirection: "column", alignItems: "stretch", gap: 10, paddingBottom: 0 },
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
