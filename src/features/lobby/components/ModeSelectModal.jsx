// src/features/lobby/components/ModeSelectModal.jsx
// 게임 모드 선택: 무한 모드(Unlimit = 기존 Classic) / 스테이지 모드(StageMode, 준비 중)
// - 여기의 "스테이지 모드"는 게임 안 깊이별 지층(StageBanner/getStage)과 다른 별도 모드다
// - 티켓·블록 수량은 아직 규칙이 없어서 표시하지 않는다. 카오스 모드는 로비에 노출하지 않는다
import { StyleSheet, Text, View } from "react-native";
import { pixelColors as C } from "@/src/shared/utils/Color";
import { LOBBY_ASSETS } from "../assets";
import LobbyModal from "./LobbyModal";
import PixelImageButton from "./PixelImageButton";

// 640×420 모달 안 좌표. btn_mode(240×80)를 1.1배
const BUTTON = { width: 264, height: 88 };
const UNLIMIT_BOX = { x: 44, y: 130, ...BUTTON };
const STAGE_MODE_BOX = { x: 332, y: 130, ...BUTTON };
const INNER = { iconX: 26, iconSize: 44, textCenterX: 152, fontSize: 26 };

export default function ModeSelectModal({ visible, scale, tickets, onClose, onSelectUnlimit, onSelectStageMode }) {
	return (
		<LobbyModal visible={visible} title="모드 선택" scale={scale} onClose={onClose}>
			<PixelImageButton
				source={LOBBY_ASSETS.modeButton}
				box={UNLIMIT_BOX}
				icon={LOBBY_ASSETS.icons.infinity}
				inner={INNER}
				label="무한 모드"
				tone="dark"
				onPress={onSelectUnlimit}
			/>
			<Description box={UNLIMIT_BOX} text={"블록을 놓으며\n끝없이 아래로 채굴해요"} />

			<PixelImageButton
				source={LOBBY_ASSETS.modeButton}
				box={STAGE_MODE_BOX}
				icon={LOBBY_ASSETS.icons.ticket}
				inner={INNER}
				label="스테이지 모드"
				tone="dark"
				dimmed={tickets <= 0}
				onPress={onSelectStageMode}
				accessibilityLabel={`스테이지 모드 (입장권 ${tickets}장)`}
			>
				<View style={s.soon} pointerEvents="none">
					<Text style={s.soonText}>입장권 {tickets}장</Text>
				</View>
			</PixelImageButton>
			<Description box={STAGE_MODE_BOX} text={"티켓으로 스테이지에\n도전해요"} />
		</LobbyModal>
	);
}

function Description({ box, text }) {
	return (
		<View style={[s.desc, { left: box.x, width: box.width, top: box.y + box.height + 14 }]} pointerEvents="none">
			<Text style={s.descText}>{text}</Text>
		</View>
	);
}

const s = StyleSheet.create({
	desc: { position: "absolute", alignItems: "center" },
	descText: { fontSize: 17, lineHeight: 24, fontWeight: "800", color: C.textDark, textAlign: "center" },
	soon: {
		position: "absolute",
		top: -14,
		right: -6,
		paddingHorizontal: 8,
		paddingVertical: 2,
		backgroundColor: C.woodDark,
		borderWidth: 2,
		borderColor: C.gold,
	},
	soonText: { fontSize: 14, fontWeight: "900", color: C.gold },
});
