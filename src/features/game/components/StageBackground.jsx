import { Image, StyleSheet, View } from "react-native";
import Animated, { useAnimatedReaction, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { FALL_ANIMATION_TIME } from "@/src/features/game/domain/Board";

const STAGE_IMAGES = [
	require("@/assets/images/stages/stage1.png"),
	require("@/assets/images/stages/stage2.png"),
	require("@/assets/images/stages/stage3.png"),
	require("@/assets/images/stages/stage4.png"),
	require("@/assets/images/stages/stage5.png"),
];
const BG_TILE = 256;
const SCROLL_PER_METER = 12;

function StageLayer({ index, image, stageColor, scroll }) {
	const layerStyle = useAnimatedStyle(() => {
		return {
			opacity: Math.max(0, 1 - Math.abs(stageColor.value - index)),
			transform: [{ translateY: -(scroll.value % BG_TILE) }]
		};
	});

	return (
		<Animated.View style={[styles.layer, layerStyle]}>
			<Image source={image} resizeMode="repeat" style={styles.image}></Image>
		</Animated.View>
	);
}

export default function StageBackground({ stageColor, depth }) {
	const scroll = useSharedValue(0);

	useAnimatedReaction(() => {
		return depth.value;
	}, (now) => {
		scroll.value = withTiming(now * SCROLL_PER_METER, { duration: FALL_ANIMATION_TIME });
	});

	return (
		<View style={styles.container} pointerEvents="none">
			{STAGE_IMAGES.map((image, index) => (
				<StageLayer key={index} index={index} image={image} stageColor={stageColor} scroll={scroll}></StageLayer>
			))}
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		position: "absolute",
		top: 0,
		left: 0,
		right: 0,
		bottom: 0,
		overflow: "hidden",
	},
	layer: {
		position: "absolute",
		top: 0,
		left: 0,
		right: 0,
		bottom: -BG_TILE,
	},
	image: {
		width: "100%",
		height: "100%",
	},
});