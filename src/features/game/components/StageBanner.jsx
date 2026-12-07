import { StyleSheet, Text, View } from "react-native";
import Animated, { FadeOut, ZoomIn } from "react-native-reanimated";
import { STAGE_DEPTH } from "@/src/features/game/domain/Board";
import { pixelColors as C } from "@/src/shared/utils/Color";

export default function StageBanner({ stage }) {
	return (
		<View style={styles.overlay} pointerEvents="none">
			<Animated.View
				entering={ZoomIn.duration(350)}
				exiting={FadeOut.duration(300)}
				style={styles.banner}
			>
				<Text style={styles.stageText}>STAGE {stage}</Text>
				<Text style={styles.depthText}>{(stage - 1) * STAGE_DEPTH}m 돌파!</Text>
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
	banner: {
		paddingVertical: 20,
		paddingHorizontal: 40,
		backgroundColor: C.panel,
		borderWidth: 4,
		borderColor: C.gold,
		alignItems: "center",
	},
	stageText: {
		color: C.gold,
		fontFamily: "Silkscreen",
		fontSize: 44,
	},
	depthText: {
		color: C.text,
		fontSize: 18,
		fontWeight: "900",
		marginTop: 4,
	},
});