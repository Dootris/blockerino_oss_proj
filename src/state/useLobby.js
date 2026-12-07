// src/state/useLobby.js
// 메인 로비의 공유 상태와 화면 이동
// - 최상위 화면(LOBBY / PAGES) atom은 quitGame과 같이 쓰므로 useAppState.js에 있다
// - 여기서는 로비 버튼이 부르는 이동 함수만 묶는다
import {
	GameModeType,
	MenuStateType,
	PageType,
	useAppState,
	usePages,
	useRootScreen,
} from "@/src/features/state/useAppState";

export function useLobbyNavigation() {
	const { goPages } = useRootScreen();
	const { setPage, startGame } = usePages();
	const [ appState, , appendAppState ] = useAppState();

	// 로비 → To-do 화면
	const openTodo = () => {
		setPage(PageType.TODO);
		goPages();
	};

	// 로비 → 무한 모드(Unlimit Mode) = 기존 Classic 게임
	const startUnlimitMode = () => {
		startGame(GameModeType.Classic);
		goPages();
	};

	// 로비 → 설정 (기존 설정 오버레이)
	const openSettings = () => {
		if (!appState.containsState(MenuStateType.OPTIONS)) appendAppState(MenuStateType.OPTIONS);
	};

	return { openTodo, startUnlimitMode, openSettings };
}
