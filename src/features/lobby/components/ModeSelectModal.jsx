// src/features/lobby/components/ModeSelectModal.jsx
// 게임 모드 선택: 무한 모드(Unlimit = 기존 Classic) / 스테이지 모드(StageMode, 준비 중)
// - 여기의 "스테이지 모드"는 게임 안 깊이별 지층(StageBanner/getStage)과 다른 별도 모드다
// - 티켓·블록 수량은 아직 규칙이 없어서 표시하지 않는다
import { Pressable, StyleSheet, Text, View } from "react-native";
import { lobbyColors as L, pixelColors as C } from "@/src/shared/utils/Color";
import LobbyIcon from "./LobbyIcon";
import LobbyModal from "./LobbyModal";

export default function ModeSelectModal({ visible, onClose, onSelectUnlimit, onSelectStageMode }) {
	return (
		<LobbyModal visible={visible} title="게임 모드 선택" onClose={onClose}>
			<View style={s.cards}>
				<ModeCard
					icon="unlimitMode"
					name="무한 모드"
					description={"블록을 놓으며 끝없이 아래로 채굴해요"}
					color={L.purple}
					onPress={onSelectUnlimit}
				/>
				<ModeCard
					icon="stageMode"
					name="스테이지 모드"
					description={"티켓으로 스테이지에 도전해요"}
					color={L.disabled}
					disabled
					onPress={onSelectStageMode}
				/>
			</View>
		</LobbyModal>
	);
}

// disabled여도 눌리게 둔다 (누르면 "준비 중" 안내)
function ModeCard({ icon, name, description, color, disabled, onPress }) {
	return (
		<Pressable
			onPress={onPress}
			accessibilityRole="button"
			accessibilityLabel={disabled ? `${name} (준비 중)` : name}
			accessibilityState={{ disabled: !!disabled }}
			style={({ pressed }) => [s.card, { backgroundColor: color }, disabled && s.cardDisabled, pressed && s.pressed]}
		>
			<LobbyIcon name={icon} size={44} />
			<Text style={s.name}>{name}</Text>
			<Text style={s.desc}>{description}</Text>
			{disabled && (
				<View style={s.soon}>
					<Text style={s.soonText}>준비 중</Text>
				</View>
			)}
		</Pressable>
	);
}

const s = StyleSheet.create({
	cards: { flexDirection: "row", flexWrap: "wrap", gap: 14 },
	card: {
		flex: 1,
		minWidth: 220,
		minHeight: 170,
		alignItems: "center",
		justifyContent: "center",
		gap: 10,
		padding: 16,
		borderWidth: 4,
		borderColor: C.woodDark,
		borderTopColor: L.purpleLight,
	},
	cardDisabled: { borderTopColor: C.sub, opacity: 0.75 },
	pressed: { transform: [{ translateY: 2 }] },
	name: { fontSize: 22, fontWeight: "900", color: C.white },
	desc: { fontSize: 14, fontWeight: "700", color: C.text, textAlign: "center" },
	soon: {
		position: "absolute",
		top: 8,
		right: 8,
		paddingHorizontal: 8,
		paddingVertical: 3,
		backgroundColor: C.gold,
		borderWidth: 2,
		borderColor: C.woodDark,
	},
	soonText: { fontSize: 12, fontWeight: "900", color: C.textDark },
});
