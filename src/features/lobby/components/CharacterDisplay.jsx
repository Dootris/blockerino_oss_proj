// src/features/lobby/components/CharacterDisplay.jsx
// 방 가운데 러그 위 고양이 + 말풍선(곡괭이, 장식). 고양이를 누르면 onPress (캐릭터 선택 모달)
// - 대기 애니메이션: 위아래 2px 숨쉬기 (캔버스 px 기준)
import { useEffect } from "react";
import { Pressable } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import { LOBBY_ASSETS } from "../assets";
import { LOBBY_LAYOUT } from "../domain/layout";
import PixelImage, { absoluteBox } from "./PixelImage";

const BREATH_PX = 2;

export default function CharacterDisplay({ character, onPress }) {
	const breath = useSharedValue(0);
	useEffect(() => {
		breath.value = withRepeat(withTiming(1, { duration: 900, easing: Easing.inOut(Easing.quad) }), -1, true);
	}, [breath]);
	// 픽셀 느낌을 위해 0 / -2px 두 단계로만 움직인다
	const breathStyle = useAnimatedStyle(() => ({ transform: [{ translateY: -Math.round(breath.value) * BREATH_PX }] }));

	if (!character) return null;
	const { width, height } = LOBBY_LAYOUT.character;

	return (
		<>
			<Pressable
				onPress={onPress}
				accessibilityRole="button"
				accessibilityLabel={`캐릭터 ${character.name}. 눌러서 캐릭터 바꾸기`}
				style={absoluteBox(LOBBY_LAYOUT.character)}
			>
				{({ pressed }) => (
					<Animated.View style={[breathStyle, pressed && { marginTop: 2 }]}>
						<PixelImage source={LOBBY_ASSETS.cats[character.sprite]} width={width} height={height} resizeMode="contain" />
					</Animated.View>
				)}
			</Pressable>
			<PixelImage source={LOBBY_ASSETS.speechBubble} box={LOBBY_LAYOUT.speechBubble} />
		</>
	);
}
