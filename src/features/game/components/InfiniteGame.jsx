import { StyleSheet, Text, View } from "react-native";
import Game from "@/src/features/game/components/Game";
import { GameModeType } from "@/src/features/state/useAppState";
import { useInfiniteMine } from "@/src/state/useInfiniteMine";
import { useRewards } from "@/src/state/useRewards";
import { pixelColors as C } from "@/src/shared/utils/Color";

export default function InfiniteGame() {
	const { mine } = useInfiniteMine();
	const { loaded } = useRewards();

	if (mine == null || !loaded) {
		return (
			<View style={styles.loading}>
				<Text style={styles.text}>광산을 불러오는 중...</Text>
			</View>
		);
	}
	return <Game gameMode={GameModeType.Infinite} saved={mine}></Game>;
}

const styles = StyleSheet.create({
	loading: {
		flex: 1,
		alignItems: "center",
		justifyContent: "center",
	},
	text: {
		color: C.text,
		fontSize: 18,
		fontWeight: "900",
	},
});