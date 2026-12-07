// src/features/lobby/components/LobbyStatusBar.jsx
// 상단 상태바: 로고 + 누적 채굴 깊이 + 오늘 날짜 + 남은 할 일
// 값은 모두 props로 받는다 (계산·불러오기는 LobbyPage가 state 훅에서 가져옴)
import { StyleSheet, Text, View } from "react-native";
import { lobbyColors as L, pixelColors as C } from "@/src/shared/utils/Color";
import { formatCount, formatDepth } from "../domain/lobbyStatus";
import LobbyIcon from "./LobbyIcon";

export default function LobbyStatusBar({ maxDepth, dateLabel, remainingTodos, compact }) {
	return (
		<View style={[s.bar, compact && s.barCompact]}>
			<View style={[s.logo, compact && s.logoCompact]} accessibilityRole="header">
				<LobbyIcon name="logo" size={compact ? 28 : 36} />
				<Text style={[s.logoText, compact && s.logoTextCompact]}>DOOTRIS</Text>
			</View>
			<View style={[s.stats, compact && s.statsCompact]}>
				<StatusPill icon="depth" label="누적 채굴 깊이" value={formatDepth(maxDepth)} compact={compact} />
				<StatusPill icon="date" label="오늘" value={dateLabel} compact={compact} />
				<StatusPill
					icon="todo"
					label="남은 할 일"
					value={`남은 할 일 ${formatCount(remainingTodos)}`}
					compact={compact}
				/>
			</View>
		</View>
	);
}

function StatusPill({ icon, label, value, compact }) {
	return (
		<View style={[s.pill, compact && s.pillCompact]} accessibilityLabel={`${label} ${value}`}>
			<LobbyIcon name={icon} size={compact ? 20 : 26} />
			<Text style={[s.pillText, !compact && s.pillTextWide, compact && s.pillTextCompact]} numberOfLines={1}>
				{value}
			</Text>
		</View>
	);
}

const panel = {
	backgroundColor: L.statusBg,
	borderWidth: 3,
	borderColor: C.woodDark,
	borderTopColor: C.wood,
	borderLeftColor: C.wood,
};

const s = StyleSheet.create({
	bar: { flexDirection: "row", alignItems: "center", gap: 16 },
	barCompact: { flexDirection: "column", alignItems: "stretch", gap: 8 },
	logo: { ...panel, flexDirection: "row", alignItems: "center", gap: 10, height: 60, paddingHorizontal: 16 },
	logoCompact: { height: 46, alignSelf: "flex-start" },
	logoText: { fontFamily: "SilkscreenBold", fontSize: 34, color: C.text, letterSpacing: 2 },
	logoTextCompact: { fontSize: 24 },
	stats: { flex: 1, flexDirection: "row", justifyContent: "center", gap: 16 },
	statsCompact: { flexWrap: "wrap", justifyContent: "flex-start", gap: 8 },
	pill: { ...panel, flexDirection: "row", alignItems: "center", gap: 12, height: 52, minWidth: 190, paddingHorizontal: 18 },
	pillCompact: { height: 40, minWidth: 0, paddingHorizontal: 10, gap: 8 },
	pillText: { textAlign: "center", fontSize: 20, fontWeight: "900", color: C.text },
	pillTextWide: { flex: 1 },
	pillTextCompact: { fontSize: 15 },
});
