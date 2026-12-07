// src/features/lobby/components/LobbyPage.jsx
// 메인 로비: 앱을 켜면 처음 보이는 화면. 하위 컴포넌트 배치만 담당한다
// - 넓은 화면(PC 가로): 상단 상태바 / 왼쪽 사이드바 / 가운데 캐릭터 / 아래 버튼
// - 좁은 화면(900px 미만): 위에서 아래로 쌓는다 (사이드바는 가로줄, 버튼은 세로)
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { useLobbyMaxDepth, useLobbyNavigation, useRemainingTodos, useSelectedCharacter } from "@/src/state/useLobby";
import { formatShortDateLabel, toDateKey } from "@/src/shared/utils/date";
import { pixelColors as C } from "@/src/shared/utils/Color";
import { useLobbyLayout } from "../useLobbyLayout";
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

export default function LobbyPage() {
	const { compact, pixel } = useLobbyLayout();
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

	return (
		<View style={s.screen}>
			<LobbyBackground />

			{/* 수집품 진열장 (장식). 좁은 화면에서는 자리가 없어 숨긴다 */}
			{!compact && <CollectibleShelf rows={SHELF_ROWS} itemSize={Math.max(28, pixel * 5)} style={s.shelf} />}

			{/* 러그 위 가운데 캐릭터 (UI 레이어보다 뒤) */}
			<View style={[s.characterLayer, compact && s.characterLayerCompact]} pointerEvents="box-none">
				<CharacterDisplay character={character} pixel={pixel} onPress={() => setCharacterOpen(true)} />
			</View>

			<View style={s.ui} pointerEvents="box-none">
				<LobbyStatusBar
					maxDepth={maxDepth}
					dateLabel={formatShortDateLabel(toDateKey(Date.now()))}
					remainingTodos={remainingTodos}
					compact={compact}
				/>

				<View style={[s.body, compact && s.bodyCompact]} pointerEvents="box-none">
					<LobbySidebar
						active={SidebarItem.LOBBY}
						badges={{ [SidebarItem.TODO]: remainingTodos }}
						onSelect={handleSidebar}
						compact={compact}
					/>
				</View>

				<View style={[s.actions, compact && s.actionsCompact]} pointerEvents="box-none">
					<LobbyActions onGamePlay={() => setModeOpen(true)} onTodo={openTodo} compact={compact} />
				</View>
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

			<LobbyToast toast={toast} />
		</View>
	);
}

const s = StyleSheet.create({
	screen: { flex: 1, width: "100%", height: "100%", overflow: "hidden", backgroundColor: C.bg },
	ui: { ...StyleSheet.absoluteFillObject, padding: 14, gap: 12 },
	body: { flex: 1, flexDirection: "row", gap: 16 },
	bodyCompact: { flexDirection: "column", gap: 10 },
	shelf: { position: "absolute", left: "24%", top: "27%", width: "14%", height: "36%" },
	characterLayer: { position: "absolute", left: 0, right: 0, bottom: "22%", alignItems: "center" },
	characterLayerCompact: { bottom: 160 },
	actions: { paddingBottom: "2%" },
	actionsCompact: { paddingBottom: 0 },
});
