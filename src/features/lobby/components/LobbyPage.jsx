// src/features/lobby/components/LobbyPage.jsx
// 메인 로비: 앱을 켜면 처음 보이는 화면
// - 1672×941 고정 캔버스에 배경·UI를 좌표(domain/layout.js)대로 놓고, 캔버스 전체를 화면에 맞게 비율 유지 스케일 (LobbyStage)
// - 남는 영역(레터박스)은 어두운 갈색
// - 여기서는 배치와 모달 열고 닫기만 한다. 데이터·이동은 state/useLobby.js 훅에서 가져온다
// - 배경은 실제 날씨(state/useWeather.js)를 따르고, 오른쪽 아래에 날씨 데이터 출처(Open-Meteo, CC BY 4.0)를 작게 적는다
import { useState } from "react";
import { StyleSheet, Text } from "react-native";
import { useLobbyMaxDepth, useLobbyNavigation, useRemainingTodos, useSelectedCharacter } from "@/src/state/useLobby";
import { useWeather } from "@/src/state/useWeather";
import { formatShortDateLabel, toDateKey } from "@/src/shared/utils/date";
import { pixelColors as C } from "@/src/shared/utils/Color";
import { CHARACTERS } from "../domain/characters";
import { COLLECTIBLES_COMING_SOON, SHELF_ITEMS } from "../domain/collectibles";
import CollectibleShelf from "./CollectibleShelf";
import CharacterDisplay from "./CharacterDisplay";
import CharacterSelectModal from "./CharacterSelectModal";
import LobbyActions from "./LobbyActions";
import LobbyBackground from "./LobbyBackground";
import LobbySidebar, { SidebarItem } from "./LobbySidebar";
import LobbyStage from "./LobbyStage";
import LobbyStatusBar from "./LobbyStatusBar";
import LobbyToast, { useLobbyToast } from "./LobbyToast";
import ModeSelectModal from "./ModeSelectModal";

export default function LobbyPage() {
	const { openTodo, startUnlimitMode, openSettings } = useLobbyNavigation();
	const maxDepth = useLobbyMaxDepth();
	const remainingTodos = useRemainingTodos();
	const [ toast, showToast ] = useLobbyToast();
	const [ modeOpen, setModeOpen ] = useState(false);
	const [ characterOpen, setCharacterOpen ] = useState(false);
	const [ character, setCharacterId ] = useSelectedCharacter();
	const weatherType = useWeather();

	const handleSelectCharacter = (id) => {
		setCharacterId(id);
		setCharacterOpen(false);
	};

	const handleUnlimit = () => {
		setModeOpen(false);
		startUnlimitMode();
	};

	const handleSidebar = (key) => {
		if (key === SidebarItem.TODO) openTodo();
		else if (key === SidebarItem.COLLECTIBLES) showToast(COLLECTIBLES_COMING_SOON);
		else if (key === SidebarItem.SETTINGS) openSettings();
		// 로비: 이미 로비라서 아무것도 하지 않음
	};

	const overlay = (stage) => (
		<>
			<ModeSelectModal
				visible={modeOpen}
				scale={stage.scale}
				onClose={() => setModeOpen(false)}
				onSelectUnlimit={handleUnlimit}
				onSelectStageMode={() => showToast("스테이지 모드는 준비 중이에요")}
			/>

			<CharacterSelectModal
				visible={characterOpen}
				scale={stage.scale}
				characters={CHARACTERS}
				selectedId={character?.id}
				onSelect={handleSelectCharacter}
				onClose={() => setCharacterOpen(false)}
			/>

			{/* 안내는 모달 위에도 보이도록 맨 위에 */}
			<LobbyToast toast={toast} />
		</>
	);

	return (
		<LobbyStage overlay={overlay}>
			<LobbyBackground weatherType={weatherType} />

			<CollectibleShelf items={SHELF_ITEMS} onPress={() => showToast(COLLECTIBLES_COMING_SOON)} />

			<CharacterDisplay character={character} onPress={() => setCharacterOpen(true)} />

			<LobbyStatusBar
				maxDepth={maxDepth}
				dateLabel={formatShortDateLabel(toDateKey(Date.now()))}
				remainingTodos={remainingTodos}
				onOpenSettings={openSettings}
			/>

			<LobbySidebar
				active={SidebarItem.LOBBY}
				badges={{ [SidebarItem.TODO]: remainingTodos }}
				onSelect={handleSidebar}
			/>

			<LobbyActions onGamePlay={() => setModeOpen(true)} onTodo={openTodo} />

			<Text style={s.credit} pointerEvents="none">
				날씨: Open-Meteo
			</Text>
		</LobbyStage>
	);
}

const s = StyleSheet.create({
	// 캔버스 오른쪽 아래 구석 (캔버스 기준 px)
	credit: {
		position: "absolute",
		right: 14,
		bottom: 8,
		fontSize: 16,
		fontWeight: "700",
		color: C.text,
		opacity: 0.75,
		textShadowColor: C.woodDark,
		textShadowOffset: { width: 1, height: 1 },
		textShadowRadius: 0,
	},
});
