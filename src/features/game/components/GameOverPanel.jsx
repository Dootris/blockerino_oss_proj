import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn, ZoomIn } from "react-native-reanimated";
import { GameModeType, usePages } from "@/src/features/state/useAppState";
import { useRewards } from "@/src/state/useRewards";
import { pixelColors as C } from "@/src/shared/utils/Color";

export default function GameOverPanel({ result, gameMode }) {
	const { startGame, quitGame } = usePages();

	const { tickets, spendTicket } = useRewards();
	const needTicket = gameMode === GameModeType.Stage;
	const canRetry = !needTicket || tickets > 0;

	const handleRetry = () => {
		if (needTicket && !spendTicket()) {
			return;
		}
		startGame(gameMode);
	};

	return (
		<Animated.View entering={FadeIn.duration(300)} style={styles.overlay}>
			<Animated.View entering={ZoomIn.duration(350)} style={styles.panel}>
				<Text style={styles.title}>GAME OVER</Text>
				<Text style={styles.reason}>{result.reason}</Text>
				<Text style={styles.info}>깊이 {result.depth}m · 점수 {result.score}</Text>
				<View style={styles.buttons}>
					<Pressable style={[styles.button, canRetry && styles.retryButton]} onPress={handleRetry} disabled={!canRetry}>
						<Text style={styles.buttonText}>{needTicket ? (canRetry ? `다시 하기 (입장권 ${tickets})` : "입장권 없음") : "다시 하기"}</Text>
					</Pressable>
					<Pressable style={styles.button} onPress={quitGame}>
						<Text style={styles.buttonText}>그만하기</Text>
					</Pressable>
				</View>
			</Animated.View>
		</Animated.View>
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
		backgroundColor: "rgba(0, 0, 0, 0.6)",
		zIndex: 200,
	},
	panel: {
		paddingVertical: 24,
		paddingHorizontal: 28,
		alignItems: "center",
		backgroundColor: C.panel,
		borderWidth: 4,
		borderColor: C.gold,
	},
	title: {
		color: C.gold,
		fontFamily: "Silkscreen",
		fontSize: 40,
	},
	reason: {
		color: C.sub,
		fontSize: 14,
		marginTop: 4,
	},
	info: {
		color: C.text,
		fontSize: 16,
		fontWeight: "900",
		marginTop: 6,
	},
	buttons: {
		flexDirection: "row",
		gap: 12,
		marginTop: 20,
	},
	button: {
		paddingVertical: 10,
		paddingHorizontal: 18,
		backgroundColor: C.buttonDark,
		borderWidth: 3,
		borderColor: C.woodDark,
	},
	retryButton: {
		backgroundColor: C.greenDark,
	},
	buttonText: {
		color: C.text,
		fontSize: 16,
		fontWeight: "900",
	},
});