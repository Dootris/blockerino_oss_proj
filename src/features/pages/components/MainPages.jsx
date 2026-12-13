// src/features/pages/components/MainPages.jsx
// 게임 화면: 헤더 아래를 게임 페이지가 끝까지 채운다
// - 이번 버전에서는 상점 페이지와 하단 탭바(게임 / TODO / 상점)를 뺐다. 가로 스와이프도 없다
//   ShopScreen·RecordScreen 파일은 나중에 다시 붙일 수 있게 남겨 둔다
// - 로비·Todo가 떠 있어도 Game은 언마운트하지 않는다 (진행 중인 판 유지, app/index.jsx)
// - 공통 헤더(로비 로고 + 홈 버튼)는 여기서 한 번만 그린다
//   홈 버튼은 로비로 바로 돌아간다. 게임 내 설정은 게임판 옆 톱니바퀴(GameHud)로 연다
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Game from "@/src/features/game/components/Game";
import GameStartPanel from "@/src/features/game/components/GameStartPanel";
import InfiniteGame from "@/src/features/game/components/InfiniteGame";
import { GameModeType, usePages, useRootScreen } from "@/src/features/state/useAppState";
import PixelImage from "@/src/features/lobby/components/PixelImage";
import { LOBBY_ASSETS } from "@/src/features/lobby/assets";
import { AppHeader } from "@/src/shared/components/PixelLayout";
import { pixelColors as C } from "@/src/shared/utils/Color";

export default function MainPages() {
	const { gameMode, gameSession, startGame } = usePages();
	const { goLobby } = useRootScreen();

	return (
		<View style={s.screen}>
			<AppHeader right={<HeaderButton label="홈" icon={LOBBY_ASSETS.icons.home} onPress={goLobby} />} />

			<View style={s.gamePage}>
				{gameMode ? (
					gameMode === GameModeType.Infinite ? (
						<InfiniteGame key={gameSession} />
					) : (
						<Game key={gameSession} gameMode={gameMode} />
					)
				) : (
					<GameStartPanel onStart={startGame} />
				)}
			</View>
		</View>
	);
}

function HeaderButton({ label, icon, onPress }) {
	return (
		<Pressable style={s.headerButton} onPress={onPress} accessibilityRole="button" accessibilityLabel={label}>
			{icon && <PixelImage source={icon} width={24} height={24} />}
			<Text style={s.headerButtonText}>{label}</Text>
		</Pressable>
	);
}

const s = StyleSheet.create({
	headerButton: {
		height: 40,
		paddingHorizontal: 10,
		backgroundColor: C.woodMid,
		borderWidth: 3,
		borderColor: C.woodDark,
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
		gap: 6,
	},
	headerButtonText: { fontSize: 14, fontWeight: "900", color: C.text },
	screen: { flex: 1, width: "100%", height: "100%", backgroundColor: C.bg },
	gamePage: { flex: 1, overflow: "hidden", backgroundColor: "rgba(0, 0, 0, 0.4)" },
});
