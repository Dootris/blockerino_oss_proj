// src/state/useLobby.js
// 메인 로비의 공유 상태와 화면 이동
// - 최상위 화면(LOBBY / TODO / PAGES) atom은 quitGame과 같이 쓰므로 useAppState.js에 있다
// - 여기서는 로비 버튼이 부르는 이동 함수, 상태바 값, 선택 캐릭터를 둔다
import { useEffect, useState } from "react";
import { atom, useAtom, useAtomValue } from "jotai";
import { loadTodos } from "@/src/infrastructure/todoStorage";
import { loadLobbyCharacter, saveLobbyCharacter } from "@/src/infrastructure/lobbyStorage";
import { countRemainingTodos } from "@/src/features/lobby/domain/lobbyStatus";
import { findCharacter, normalizeCharacterId } from "@/src/features/lobby/domain/characters";
import { persistedAtom } from "./persistedAtom";
import { infiniteMineAtom } from "./useInfiniteMine";
import { toDateKey } from "@/src/shared/utils/date";
import {
	GameModeType,
	MenuStateType,
	useAppState,
	usePages,
	useRootScreen,
} from "@/src/features/state/useAppState";

export function useLobbyNavigation() {
	const { goPages, goTodo } = useRootScreen();
	const { startGame } = usePages();
	const [ appState, , appendAppState ] = useAppState();

	// 로비 → To-do 화면 (최상위 TODO 화면)
	const openTodo = () => {
		goTodo();
	};

	// 로비 → 무한 모드(Unlimit Mode) = 기존 Classic 게임
	const startUnlimitMode = () => {
		startGame(GameModeType.Infinite);
		goPages();
	};

	// 로비 → 설정 (기존 설정 오버레이)
	const openSettings = () => {
		if (!appState.containsState(MenuStateType.OPTIONS)) appendAppState(MenuStateType.OPTIONS);
	};

	const startStageMode = () => {
		startGame(GameModeType.Stage);
		goPages();
	};

	return { openTodo, startUnlimitMode, startStageMode, openSettings };
}

// ── 상태바 값 ───────────────────────────────────────────────

export function useLobbyMaxDepth() {
	const mine = useAtomValue(infiniteMineAtom);
	if (mine == null) {
		return null;
	}
	if (mine.board == null) {
		return 0;
	}
	return mine.depth;
}

// 오늘 남은 할 일 개수. 불러오기 전에는 null
// 로비는 보일 때마다 새로 마운트되므로, 마운트할 때 저장소에서 다시 읽으면 To-do 화면의 변경이 반영된다
export function useRemainingTodos() {
	const [ count, setCount ] = useState(null);
	useEffect(() => {
		let cancelled = false;
		loadTodos()
			.then((todos) => {
				if (!cancelled) setCount(countRemainingTodos(todos, toDateKey(Date.now())));
			})
			.catch((e) => console.warn("로비: 투두 불러오기 실패", e));
		return () => {
			cancelled = true;
		};
	}, []);
	return count;
}

// ── 선택 캐릭터 ─────────────────────────────────────────────

// 선택한 캐릭터 id. 불러오기 전에는 null, 쓰면 LOBBY_CHARACTER에 저장된다
export const selectedCharacterIdAtom = persistedAtom(
	loadLobbyCharacter,
	normalizeCharacterId,
	saveLobbyCharacter,
	"로비 캐릭터"
);

// [ 선택한 캐릭터(불러오기 전엔 null), 캐릭터 id로 바꾸기 ]
export function useSelectedCharacter() {
	const [ id, setId ] = useAtom(selectedCharacterIdAtom);
	return [ id == null ? null : findCharacter(id), setId ];
}
