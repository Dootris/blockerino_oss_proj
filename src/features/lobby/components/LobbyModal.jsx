// src/features/lobby/components/LobbyModal.jsx
// 로비 모달 공통 틀: 어두운 배경 + 나무 패널(PixelFrame) + 제목 + 닫기
// 배경을 눌러도 닫힌다
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn, FadeOut, ZoomIn } from "react-native-reanimated";
import PixelFrame from "@/src/shared/components/PixelFrame";
import { lobbyColors as L, pixelColors as C } from "@/src/shared/utils/Color";

export default function LobbyModal({ visible, title, onClose, children }) {
	if (!visible) return null;
	return (
		<Animated.View entering={FadeIn.duration(150)} exiting={FadeOut.duration(150)} style={s.backdrop}>
			<Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="닫기" />
			<Animated.View entering={ZoomIn.duration(200)} style={s.wrap} accessibilityViewIsModal aria-modal>
				<PixelFrame style={s.panel}>
					<Text style={s.title} accessibilityRole="header">{title}</Text>
					<View style={s.body}>{children}</View>
					<Pressable
						onPress={onClose}
						accessibilityRole="button"
						style={({ pressed }) => [s.close, pressed && s.pressed]}
					>
						<Text style={s.closeText}>닫기</Text>
					</Pressable>
				</PixelFrame>
			</Animated.View>
		</Animated.View>
	);
}

const s = StyleSheet.create({
	backdrop: {
		...StyleSheet.absoluteFillObject,
		zIndex: 200,
		alignItems: "center",
		justifyContent: "center",
		backgroundColor: L.backdrop,
		padding: 16,
	},
	wrap: { width: "100%", maxWidth: 640 },
	panel: { gap: 16, alignItems: "stretch" },
	title: { fontSize: 24, fontWeight: "900", color: C.text, textAlign: "center" },
	body: { gap: 12 },
	close: {
		alignSelf: "center",
		minWidth: 140,
		height: 44,
		alignItems: "center",
		justifyContent: "center",
		backgroundColor: C.woodMid,
		borderWidth: 3,
		borderColor: C.woodDark,
	},
	closeText: { fontSize: 16, fontWeight: "900", color: C.text },
	pressed: { transform: [{ translateY: 2 }] },
});
