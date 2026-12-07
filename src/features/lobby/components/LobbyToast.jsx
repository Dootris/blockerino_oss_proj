// src/features/lobby/components/LobbyToast.jsx
// 로비 짧은 안내 ("준비 중이에요" 등). useLobbyToast로 띄우고 LobbyToast로 그린다
import { useEffect, useRef, useState } from "react";
import { StyleSheet, Text } from "react-native";
import Animated, { FadeInUp, FadeOut } from "react-native-reanimated";
import { lobbyColors as L, pixelColors as C } from "@/src/shared/utils/Color";

const TOAST_MS = 1800;

export function useLobbyToast() {
	const [ toast, setToast ] = useState(null);
	const timer = useRef(null);
	useEffect(() => () => timer.current && clearTimeout(timer.current), []);
	const showToast = (text) => {
		if (timer.current) clearTimeout(timer.current);
		setToast({ text, key: Date.now() });
		timer.current = setTimeout(() => setToast(null), TOAST_MS);
	};
	return [ toast, showToast ];
}

export default function LobbyToast({ toast }) {
	if (!toast) return null;
	return (
		<Animated.View key={toast.key} entering={FadeInUp.duration(180)} exiting={FadeOut.duration(180)} style={s.toast} pointerEvents="none">
			<Text style={s.text} accessibilityLiveRegion="polite">{toast.text}</Text>
		</Animated.View>
	);
}

const s = StyleSheet.create({
	toast: {
		position: "absolute",
		alignSelf: "center",
		top: "16%",
		zIndex: 300,
		paddingVertical: 12,
		paddingHorizontal: 22,
		backgroundColor: L.statusBg,
		borderWidth: 3,
		borderColor: C.gold,
	},
	text: { fontSize: 17, fontWeight: "900", color: C.text },
});
