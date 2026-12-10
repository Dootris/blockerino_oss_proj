import { useEffect } from "react";
import { StyleSheet } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withTiming } from "react-native-reanimated";
import { GRID_BLOCK_SIZE } from "@/src/features/game/domain/Board";
import { pixelColors as C } from "@/src/shared/utils/Color";

export const GOLD_POPUP_TIME = 1000;

export default function GoldPopup({ x, y, amount }) {
	const rise = useSharedValue(0);
	const opacity = useSharedValue(1);

	useEffect(() => {
		rise.value = withTiming(-40, { duration: GOLD_POPUP_TIME });
		opacity.value = withDelay(GOLD_POPUP_TIME / 2, withTiming(0, { duration: GOLD_POPUP_TIME / 2 }));
	}, []);

	const popupStyle = useAnimatedStyle(() => {
		return {
			opacity: opacity.value,
			transform: [{ translateY: rise.value }]
		};
	});

	return (
		<Animated.Text
			style={[styles.text, { left: 3 + x * GRID_BLOCK_SIZE - 12, top: 3 + y * GRID_BLOCK_SIZE + 6 }, popupStyle]}
			pointerEvents="none"
		>
			+{amount}G
		</Animated.Text>
	);
}

const styles = StyleSheet.create({
	text: {
		position: "absolute",
		width: GRID_BLOCK_SIZE + 24,
		textAlign: "center",
		color: C.gold,
		fontFamily: "Silkscreen",
		fontSize: 16,
		textShadowColor: "black",
		textShadowOffset: { width: 2, height: 2 },
		textShadowRadius: 0,
		zIndex: 50,
	},
});