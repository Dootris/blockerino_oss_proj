import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { runOnJS, useAnimatedReaction } from "react-native-reanimated";
import { PieceView } from "@/src/features/game/components/PieceView";
import { pixelColors as C } from "@/src/shared/utils/Color";

const NEXT_BLOCK_SIZE = 12;

export default function NextPiece({ nextPiece }) {
	const [piece, setPiece] = useState(nextPiece.value);

	useAnimatedReaction(() => {
		return nextPiece.value;
	}, (now) => {
		runOnJS(setPiece)(now);
	});

	return (
		<View style={styles.panel}>
			<Text style={styles.label}>NEXT</Text>
			<View style={styles.slot}>
				{piece != null && <PieceView piece={piece} blockSize={NEXT_BLOCK_SIZE}></PieceView>}
			</View>
		</View>
	);
}

const styles = StyleSheet.create({
	panel: {
		width: 72,
		marginLeft: 6,
		paddingVertical: 6,
		alignItems: "center",
		alignSelf: "flex-start",
		backgroundColor: C.panel,
		borderWidth: 3,
		borderColor: "white",
		borderRadius: 5,
	},
	label: {
		color: C.gold,
		fontFamily: "Silkscreen",
		fontSize: 12,
		marginBottom: 4,
	},
	slot: {
		width: NEXT_BLOCK_SIZE * 5,
		height: NEXT_BLOCK_SIZE * 5,
		justifyContent: "center",
		alignItems: "center",
	},
});