import { StyleSheet, Text, View } from "react-native";
import Animated, { FadeOut, ZoomIn } from "react-native-reanimated";
import { findLastDay, shortDate } from "@/src/features/game/domain/dayLog";
import { pixelColors as C } from "@/src/shared/utils/Color";

export const SUMMARY_TIME = 2500;

export default function InfiniteSummary({ dayLog, todayKey, todayBlocks, blocks }) {
	const today = dayLog[todayKey];
	const lastDay = findLastDay(dayLog, todayKey);
	const dayCount = Object.keys(dayLog).length;

	let message = "첫 광산 탐험을 시작해요!";
	if (today != null && today.end > today.start) {
		message = `오늘 벌써 +${today.end - today.start}m 내려갔어요`;
	} else if (lastDay != null) {
		const gained = dayLog[lastDay].end - dayLog[lastDay].start;
		message = `지난번(${shortDate(lastDay)})에 +${gained}m 내려갔어요`;
	}

	return (
		<View style={styles.overlay} pointerEvents="none">
			<Animated.View entering={ZoomIn.duration(350)} exiting={FadeOut.duration(300)} style={styles.card}>
				<Text style={styles.title}>DAY {dayCount}</Text>
				<Text style={styles.depth}>지금 깊이 {today?.end ?? 0}m</Text>
				<Text style={styles.text}>{message}</Text>
				<Text style={styles.text}>오늘 받은 블록 {todayBlocks}개 · 남은 블록 {blocks}개</Text>
			</Animated.View>
		</View>
	);
}

const styles = StyleSheet.create({
	overlay: {
		position: "absolute",
		top: 0,
		left: 0,
		right: 0,
		bottom: 0,
		alignItems: "center",
		justifyContent: "center",
		zIndex: 100,
	},
	card: {
		paddingVertical: 18,
		paddingHorizontal: 28,
		alignItems: "center",
		backgroundColor: C.panel,
		borderWidth: 4,
		borderColor: C.gold,
	},
	title: {
		color: C.gold,
		fontFamily: "Silkscreen",
		fontSize: 36,
	},
	depth: {
		color: C.text,
		fontSize: 20,
		fontWeight: "900",
		marginTop: 4,
	},
	text: {
		color: C.text,
		fontSize: 15,
		fontWeight: "800",
		marginTop: 6,
	},
});