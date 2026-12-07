// src/features/lobby/components/LobbyModal.jsx
// 로비 모달 공통 틀: 화면 전체 반투명 딤 + modal_frame(640×420) + 위쪽 제목 판의 제목 + 닫기 버튼
// - 창은 로비 캔버스와 같은 배율(scale)로 키우거나 줄인다. children은 640×420 좌표로 놓는다
// - 바깥(딤)을 누르거나 닫기 버튼을 누르면 onClose
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn, FadeOut, ZoomIn } from "react-native-reanimated";
import { lobbyColors as L, pixelColors as C } from "@/src/shared/utils/Color";
import { LOBBY_ASSETS } from "../assets";
import { LOBBY_LAYOUT } from "../domain/layout";
import PixelImage from "./PixelImage";
import PixelImageButton from "./PixelImageButton";

const { width: W, height: H } = LOBBY_LAYOUT.modal;
// modal_frame.png 위쪽 가운데 제목 판 (대략 x 212~444, y 6~74)
const TITLE_PLATE = { x: 212, y: 6, width: 232, height: 68 };
// 닫기: btn_mode(240×80)를 같은 비율로 줄여서 쓴다
const CLOSE_BOX = { x: (W - 165) / 2, y: 330, width: 165, height: 55 };

export default function LobbyModal({ visible, title, scale = 1, onClose, children }) {
	if (!visible) return null;
	return (
		<Animated.View entering={FadeIn.duration(150)} exiting={FadeOut.duration(150)} style={s.backdrop}>
			<Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="닫기" />
			<Animated.View entering={ZoomIn.duration(180)} style={{ width: W * scale, height: H * scale }}>
				<View
					style={[s.window, { left: (W * scale - W) / 2, top: (H * scale - H) / 2, transform: [{ scale }] }]}
					accessibilityViewIsModal
					aria-modal
				>
					<PixelImage source={LOBBY_ASSETS.modalFrame} width={W} height={H} style={StyleSheet.absoluteFill} />
					<View style={[s.titleBox, { left: TITLE_PLATE.x, top: TITLE_PLATE.y, width: TITLE_PLATE.width, height: TITLE_PLATE.height }]}>
						<Text style={s.title} numberOfLines={1} accessibilityRole="header">
							{title}
						</Text>
					</View>
					{children}
					<PixelImageButton
						source={LOBBY_ASSETS.modeButton}
						box={CLOSE_BOX}
						label="닫기"
						tone="dark"
						inner={{ fontSize: 22 }}
						onPress={onClose}
					/>
				</View>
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
	},
	window: { position: "absolute", width: W, height: H },
	titleBox: { position: "absolute", alignItems: "center", justifyContent: "center" },
	title: {
		fontSize: 26,
		fontWeight: "900",
		color: C.text,
		textShadowColor: C.woodDark,
		textShadowOffset: { width: 2, height: 2 },
		textShadowRadius: 0,
	},
});
