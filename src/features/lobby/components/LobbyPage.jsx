// src/features/lobby/components/LobbyPage.jsx
// 메인 로비: 앱을 켜면 처음 보이는 화면
// - 1672×941 고정 캔버스에 배경·UI를 좌표(domain/layout.js)대로 놓고, 캔버스 전체를 화면에 맞게 비율 유지 스케일
// - 남는 영역(레터박스)은 어두운 갈색
// - 여기서는 배치와 모달 열고 닫기만 한다. 데이터·이동은 state/useLobby.js 훅에서 가져온다
import { useState } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import { useLobbyMaxDepth, useLobbyNavigation, useRemainingTodos, useSelectedCharacter } from "@/src/state/useLobby";
import { formatShortDateLabel, toDateKey } from "@/src/shared/utils/date";
import { lobbyColors as L } from "@/src/shared/utils/Color";
import { CANVAS_HEIGHT, CANVAS_WIDTH, LOBBY_LAYOUT, stageScale } from "../domain/layout";
import { CHARACTERS } from "../domain/characters";
import { SHELF_ROWS } from "../domain/collectibles";
import CollectibleShelf from "./CollectibleShelf";
import CharacterDisplay from "./CharacterDisplay";
import CharacterSelectModal from "./CharacterSelectModal";
import LobbyActions from "./LobbyActions";
import LobbyBackground from "./LobbyBackground";
import LobbySidebar, { SidebarItem } from "./LobbySidebar";
import LobbyStatusBar from "./LobbyStatusBar";
import LobbyToast, { useLobbyToast } from "./LobbyToast";
import ModeSelectModal from "./ModeSelectModal";
import { absoluteBox } from "./PixelImage";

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
		else if (key === SidebarItem.COLLECTIBLES) showToast("수집품은 준비 중이에요");
		else if (key === SidebarItem.SETTINGS) openSettings();
		// 로비: 이미 로비라서 아무것도 하지 않음
	};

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

				<View style={absoluteBox(LOBBY_LAYOUT.shelf)}>
					<CollectibleShelf rows={SHELF_ROWS} itemSize={44} style={StyleSheet.absoluteFill} />
				</View>

				<View style={[absoluteBox(LOBBY_LAYOUT.character), s.center]} pointerEvents="box-none">
					<CharacterDisplay character={character} pixel={10} onPress={() => setCharacterOpen(true)} />
				</View>

				<View style={s.statusArea} pointerEvents="box-none">
					<LobbyStatusBar
						maxDepth={maxDepth}
						dateLabel={formatShortDateLabel(toDateKey(Date.now()))}
						remainingTodos={remainingTodos}
					/>
				</View>

				<View style={s.sidebarArea} pointerEvents="box-none">
					<LobbySidebar
						active={SidebarItem.LOBBY}
						badges={{ [SidebarItem.TODO]: remainingTodos }}
						onSelect={handleSidebar}
					/>
				</View>

				<View style={s.actionsArea} pointerEvents="box-none">
					<LobbyActions onGamePlay={() => setModeOpen(true)} onTodo={openTodo} />
				</View>

				<LobbyToast toast={toast} />
			</View>

			<ModeSelectModal
				visible={modeOpen}
				onClose={() => setModeOpen(false)}
				onSelectUnlimit={handleUnlimit}
				onSelectStageMode={() => showToast("스테이지 모드는 준비 중이에요")}
			/>

			<CharacterSelectModal
				visible={characterOpen}
				characters={CHARACTERS}
				selectedId={character?.id}
				onSelect={handleSelectCharacter}
				onClose={() => setCharacterOpen(false)}
			/>
		</View>
	);
}

const s = StyleSheet.create({
	screen: { flex: 1, width: "100%", height: "100%", overflow: "hidden", backgroundColor: L.letterbox },
	canvas: { position: "absolute", width: CANVAS_WIDTH, height: CANVAS_HEIGHT, overflow: "hidden" },
	center: { alignItems: "center", justifyContent: "flex-end" },
	statusArea: { position: "absolute", left: 16, right: 16, top: 12 },
	sidebarArea: { position: "absolute", left: 22, top: 250 },
	actionsArea: { position: "absolute", left: 447, right: 337, top: 690 },
});
