// src/features/lobby/components/CharacterDisplay.jsx
// 방 가운데 캐릭터 + 말풍선(곡괭이, 장식). 누르면 onPress (캐릭터 선택 모달)
import { useEffect } from "react";
import { Image, Pressable, StyleSheet, View } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import { lobbyColors as L, pixelColors as C } from "@/src/shared/utils/Color";
import { LOBBY_ASSETS } from "../assets";
import { PIXELATED } from "./AssetSlot";
import CharacterSprite from "./CharacterSprite";
import LobbyIcon from "./LobbyIcon";

export default function CharacterDisplay({ character, pixel, onPress }) {
	// 숨 쉬듯 살짝 위아래로 (픽셀 단위로 움직이게 1칸만)
	const bob = useSharedValue(0);
	useEffect(() => {
		bob.value = withRepeat(withTiming(1, { duration: 900, easing: Easing.linear }), -1, true);
	}, [bob]);
	const bobStyle = useAnimatedStyle(() => ({ transform: [{ translateY: -Math.round(bob.value) * pixel }] }));

	if (!character) return null;
	const size = character.pixelArt.pixels[0].length * pixel;

	return (
		<Pressable
			onPress={onPress}
			accessibilityRole="button"
			accessibilityLabel={`캐릭터 ${character.name} — 눌러서 캐릭터 바꾸기`}
			style={({ pressed }) => [s.wrap, pressed && s.pressed]}
		>
			<View style={[s.bubble, { left: size * 0.9, top: -size * 0.35 }]} pointerEvents="none">
				{LOBBY_ASSETS.speechBubble ? (
					<Image source={LOBBY_ASSETS.speechBubble} style={[s.bubbleImage, PIXELATED]} />
				) : (
					<>
						<View style={s.bubbleBody}>
							<LobbyIcon name="logo" size={30} />
						</View>
						<View style={s.bubbleTail} />
					</>
				)}
			</View>
			<Animated.View style={bobStyle}>
				<CharacterSprite character={character} pixel={pixel} />
			</Animated.View>
			<View style={[s.shadow, { width: size * 0.8, height: pixel * 2 }]} />
		</Pressable>
	);
}

const s = StyleSheet.create({
	wrap: { alignItems: "center" },
	pressed: { transform: [{ translateY: 2 }] },
	shadow: { marginTop: -2, backgroundColor: L.shadow },
	bubble: { position: "absolute", zIndex: 1 },
	bubbleBody: {
		width: 52,
		height: 48,
		alignItems: "center",
		justifyContent: "center",
		backgroundColor: C.white,
		borderWidth: 3,
		borderColor: C.woodDark,
	},
	bubbleTail: { width: 10, height: 10, marginLeft: 6, marginTop: -3, backgroundColor: C.white, borderWidth: 3, borderTopWidth: 0, borderColor: C.woodDark },
	bubbleImage: { width: 64, height: 64 },
});
