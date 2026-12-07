// src/features/lobby/components/LobbyPage.jsx
// 메인 로비: 앱을 켜면 처음 보이는 화면
// - 1672×941 고정 캔버스에 배경·UI를 좌표(domain/layout.js)대로 놓고, 캔버스 전체를 화면에 맞게 비율 유지 스케일
// - 남는 영역(레터박스)은 어두운 갈색
// - 여기서는 배치와 모달 열고 닫기만 한다. 데이터·이동은 state/useLobby.js 훅에서 가져온다
import { useEffect, useState } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import { useLobbyMaxDepth, useLobbyNavigation, useRemainingTodos, useSelectedCharacter } from "@/src/state/useLobby";
import { formatShortDateLabel, toDateKey } from "@/src/shared/utils/date";
import { lobbyColors as L } from "@/src/shared/utils/Color";
import { CANVAS_HEIGHT, CANVAS_WIDTH, isStageReady, stageScale } from "../domain/layout";
import { CHARACTERS } from "../domain/characters";
import { COLLECTIBLES_COMING_SOON, SHELF_ITEMS } from "../domain/collectibles";
import CollectibleShelf from "./CollectibleShelf";
import CharacterDisplay from "./CharacterDisplay";
import CharacterSelectModal from "./CharacterSelectModal";
import LobbyActions from "./LobbyActions";
import LobbyBackground from "./LobbyBackground";
import LobbySidebar, { SidebarItem } from "./LobbySidebar";
import LobbyStatusBar from "./LobbyStatusBar";
import LobbyToast, { useLobbyToast } from "./LobbyToast";
import ModeSelectModal from "./ModeSelectModal";

export default function LobbyPage() {
	const { width, height } = useWindowDimensions();
	const stage = stageScale(width, height);
	const { openTodo, startUnlimitMode, openSettings } = useLobbyNavigation();
	const maxDepth = useLobbyMaxDepth();
	const remainingTodos = useRemainingTodos();
	const [ toast, showToast ] = useLobbyToast();
	const [ modeOpen, setModeOpen ] = useState(false);
	const [ characterOpen, setCharacterOpen ] = useState(false);
	const [ character, setCharacterId ] = useSelectedCharacter();
	const [ mounted, setMounted ] = useState(false);
	useEffect(() => setMounted(true), []);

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

	// 마운트 전(정적 렌더·하이드레이션 첫 렌더)이나 창 크기를 모를 때는 레터박스 배경만 그린다
	// (서버는 창 크기 0으로 배율 1을 계산해서, 그대로 그리면 클라이언트와 어긋나 하이드레이션 오류가 난다)
	if (!isStageReady(mounted, width, height)) {
		return <View style={s.screen} />;
	}

	// 캔버스는 원래 크기(1672×941)로 두고 가운데 기준 scale → 화면 가운데에 stage 크기로 보인다
	const canvasStyle = {
		left: stage.left + (stage.width - CANVAS_WIDTH) / 2,
		top: stage.top + (stage.height - CANVAS_HEIGHT) / 2,
		transform: [{ scale: stage.scale }],
	};

	return (
		<View style={s.screen}>
			<View style={[s.canvas, canvasStyle]}>
				<LobbyBackground />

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
			</View>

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
		</View>
	);
}

const s = StyleSheet.create({
	screen: { flex: 1, width: "100%", height: "100%", overflow: "hidden", backgroundColor: L.letterbox },
	canvas: { position: "absolute", width: CANVAS_WIDTH, height: CANVAS_HEIGHT, overflow: "hidden" },
});
