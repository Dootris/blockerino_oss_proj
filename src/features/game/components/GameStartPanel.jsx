// src/features/game/components/GameStartPanel.jsx
// 게임 페이지의 시작 패널: 클래식 / 카오스 중 골라 새 판을 시작한다
// - 게임을 그만두면(설정 → 게임 그만두기) 다시 이 패널이 보인다
// - 게임 엔진(Game.jsx, domain/*)은 건드리지 않고, 고른 모드를 onStart로 넘기기만 한다
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { GameModeType } from "@/src/features/state/useAppState";
import { useGameLink } from "@/src/state/useGameLink";
import { pixelColors as C } from "@/src/shared/utils/Color";
import Frame from "@/src/shared/components/PixelFrame";
import { TILE } from "@/src/shared/components/PixelLayout";

const MODES = [
	{
		mode: GameModeType.Classic,
		title: "클래식 ∞",
		desc: "줄을 채워 깨는 기본 모드",
		icon: TILE.gold,
		primary: true,
	},
	{
		mode: GameModeType.Chaos,
		title: "카오스 !?",
		desc: "10x10 판, 손패 5개!?",
		icon: TILE.stone,
		primary: false,
	},
];

export default function GameStartPanel({ onStart }) {
	const { currentStreak, themeLevel } = useGameLink();

	return (
		<View style={s.screen}>
			<Frame style={s.frame}>
				<Text style={s.title}>시작하기</Text>
				<Text style={s.sub}>
					연속 달성 {currentStreak}일 · 지층 {themeLevel}단계
				</Text>
				<View style={s.buttons}>
					{MODES.map((m) => (
						<Pressable
							key={m.mode}
							style={[s.button, m.primary ? s.buttonPrimary : s.buttonSecondary]}
							onPress={() => onStart(m.mode)}
							accessibilityRole="button"
							accessibilityLabel={`${m.title} 시작`}
						>
							<Image source={m.icon} style={s.icon} />
							<View style={s.flex1}>
								<Text style={[s.buttonTitle, m.primary && s.textDark]}>{m.title}</Text>
								<Text style={[s.buttonDesc, m.primary && s.textDark]}>{m.desc}</Text>
							</View>
						</Pressable>
					))}
				</View>
			</Frame>
		</View>
	);
}

const s = StyleSheet.create({
	screen: {
		flex: 1,
		width: "100%",
		maxWidth: 480,
		alignSelf: "center",
		justifyContent: "center",
		padding: 16,
	},
	frame: { gap: 4 },
	flex1: { flex: 1 },
	title: { fontSize: 26, fontWeight: "900", color: C.text, textAlign: "center" },
	sub: { fontSize: 13, color: C.sub, textAlign: "center", marginBottom: 12 },
	buttons: { gap: 12 },
	button: {
		height: 72,
		flexDirection: "row",
		alignItems: "center",
		gap: 12,
		paddingHorizontal: 14,
		borderWidth: 3,
	},
	buttonPrimary: { backgroundColor: C.gold, borderColor: C.woodDark },
	buttonSecondary: { backgroundColor: C.inset, borderColor: C.line },
	icon: { width: 36, height: 36 },
	buttonTitle: { fontSize: 20, fontWeight: "900", color: C.text },
	buttonDesc: { fontSize: 12, fontWeight: "700", color: C.sub },
	textDark: { color: C.textDark },
});
