import { StyleSheet, Text, View } from "react-native";
import { GRID_BLOCK_SIZE } from "@/src/features/game/domain/Board";
import { shortDate } from "@/src/features/game/domain/dayLog";
import { pixelColors as C } from "@/src/shared/utils/Color";

const RULER_HEIGHT = GRID_BLOCK_SIZE * 14 + 6;
const MAX_FLAGS = 6;

export default function DepthRuler({ dayLog, todayKey }) {
	const currentDepth = dayLog[todayKey]?.end ?? 0;
	const maxDepth = Math.max(10, currentDepth);

	const toY = (depth) => {
		return 30 + (depth / maxDepth) * (RULER_HEIGHT - 70);
	};

	const flags = [];
	for (const key of Object.keys(dayLog).sort()) {
		const start = dayLog[key].start;
		const last = flags[flags.length - 1];
		if (last == null || last.start != start) {
			flags.push({ key: key, start: start });
		}
	}
	const shownFlags = flags.slice(-MAX_FLAGS).filter((flag) => Math.abs(toY(flag.start) - toY(currentDepth)) >= 16);

	return (
		<View style={styles.panel}>
			<Text style={styles.title}>DEPTH</Text>
			<View style={styles.line}></View>
			{shownFlags.map((flag) => (
				<View key={flag.key} style={[styles.flag, { top: toY(flag.start) }]}>
					<View style={styles.flagTick}></View>
					<Text style={styles.flagText}>{shortDate(flag.key)}</Text>
				</View>
			))}
			<View style={[styles.current, { top: toY(currentDepth) - 8 }]}>
				<Text style={styles.currentText}>▶{currentDepth}m</Text>
			</View>
		</View>
	);
}

const styles = StyleSheet.create({
	panel: {
		width: 72,
		height: RULER_HEIGHT,
		marginLeft: 6,
		backgroundColor: C.panel,
		borderWidth: 3,
		borderColor: "white",
		borderRadius: 5,
	},
	title: {
		color: C.gold,
		fontFamily: "Silkscreen",
		fontSize: 12,
		textAlign: "center",
		marginTop: 6,
	},
	line: {
		position: "absolute",
		top: 30,
		bottom: 30,
		left: 14,
		width: 3,
		backgroundColor: C.woodMid,
	},
	flag: {
		position: "absolute",
		left: 10,
		flexDirection: "row",
		alignItems: "center",
	},
	flagTick: {
		width: 11,
		height: 3,
		backgroundColor: C.text,
	},
	flagText: {
		color: C.text,
		fontSize: 11,
		fontWeight: "800",
		marginLeft: 4,
	},
	current: {
		position: "absolute",
		left: 4,
	},
	currentText: {
		color: C.gold,
		fontSize: 13,
		fontWeight: "900",
	},
});