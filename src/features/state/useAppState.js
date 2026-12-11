import { atom, useAtom, useAtomValue, useSetAtom } from "jotai";

export const MenuStateType = {
	MENU: 'menu', // 스택 맨 아래 = 기본 페이지(게임/TODO/상점)
	OPTIONS: 'options',
	HIGH_SCORES: 'highscores',
	TODO: 'todo',
	RECORD: 'record',
};

export const GameModeType = {
	Classic: 'classic',
	Chaos: 'chaos',
	Stage: 'stage',
	Infinite: 'infinite',
};

export class AppState {
	current;
	prev;

	constructor(current, prev) {
		this.current = current;
		this.prev = prev;
	}

	containsGameMode() {
		return this.containsStateComparator((type) => {
			return Object.values(GameModeType).includes(type);
		});
	}

	containsState(type) {
		return this.containsStateComparator((val) => { return val == type; })
	}

	containsStateComparator(comparator) {
		if (comparator(this.current))
			return this;
		if (!this.prev)
			return undefined;
		let s = this.prev;
		while (s) {
			if (comparator(s.current)) {
				return s;
			}
			s = s.prev;
		}
		return undefined;
	}
}

const appStateAtom = atom(new AppState(MenuStateType.MENU));

function createAppStateFunctions(setAppStateAtom) {
	const setAppState = (value) => {
		setAppStateAtom(typeof value == typeof AppState ? value : new AppState(value));
	}
	const appendAppState = (value) => {
		setAppStateAtom((current) => {
			if (value == current.current) {
				console.warn("Bug? - appending the same state type onto itself.");
			}
			return new AppState(value, current);
		});
	}
	const popAppState = () => {
		setAppStateAtom((current) => {
			if (current.prev) {
				return current.prev;
			} else {
				console.warn("Tried to pop app state with no previous state!");
				return current;
			}
		});
	}
	return [ setAppState, appendAppState, popAppState ];
}

export function useAppState() {
	const [ appState, setAppStateAtom ] = useAtom(appStateAtom);

	return [ appState, ...createAppStateFunctions(setAppStateAtom) ];
}

export function useAppStateValue() {
	return useAtomValue(appStateAtom);
}

export function useSetAppState() {
	const setState = useSetAtom(appStateAtom);
	return createAppStateFunctions(setState);
}

// ── 페이지 전환 (게임 / 상점) ─────────────────────────────
// 두 페이지를 가로로 나열해 스와이프·하단 탭바로 오간다.
// TODO는 페이지가 아니라 최상위 화면(RootScreenType.TODO)이다. PageType.TODO는 탭바 버튼 키로만 쓴다.
// 위의 AppState 스택은 기록·설정·최고 기록처럼 페이지 위에 겹치는 화면에만 쓴다 (맨 아래는 MENU = 페이지).

export const PageType = {
	GAME: 'game',
	TODO: 'todo',
	SHOP: 'shop',
};

// 가로 배치 순서
export const PAGES = [PageType.GAME, PageType.SHOP];

// ── 최상위 화면 (메인 로비 / Todo / 페이지) ───────────────────────────
// 앱은 메인 로비로 시작한다. TODO면 Todo 화면(할 일·캘린더·트래킹), PAGES면 위의 게임·상점 페이지가 보인다.
// 오버레이(AppState 스택)는 어느 쪽이든 그 위에 그린다.
export const RootScreenType = {
	LOBBY: 'lobby',
	TODO: 'todo',
	PAGES: 'pages',
};

const rootScreenAtom = atom(RootScreenType.LOBBY);

export function useRootScreen() {
	const [ rootScreen, setRootScreen ] = useAtom(rootScreenAtom);
	const goLobby = () => setRootScreen(RootScreenType.LOBBY);
	const goPages = () => setRootScreen(RootScreenType.PAGES);
	const goTodo = () => setRootScreen(RootScreenType.TODO);
	return { rootScreen, goLobby, goPages, goTodo };
}

const pageAtom = atom(PageType.GAME);
// 진행 중인 게임 모드. null이면 게임 페이지에 시작 패널이 보인다
const activeGameAtom = atom(null);
// 새 판을 시작할 때마다 +1 (Game을 새로 마운트하는 key)
const gameSessionAtom = atom(0);

export function usePages() {
	const [ page, setPage ] = useAtom(pageAtom);
	const [ gameMode, setGameMode ] = useAtom(activeGameAtom);
	const [ gameSession, setGameSession ] = useAtom(gameSessionAtom);
	const setAppStateAtom = useSetAtom(appStateAtom);
	const setRootScreen = useSetAtom(rootScreenAtom);

	// 겹친 화면(설정·기록 등)을 모두 닫고 페이지만 남김
	const closeOverlays = () => setAppStateAtom(new AppState(MenuStateType.MENU));

	// 새 판 시작: 게임 페이지로 이동
	const startGame = (mode) => {
		setGameMode(mode);
		setGameSession((n) => n + 1);
		closeOverlays();
		setPage(PageType.GAME);
	};

	// 게임 그만두기: 판을 끝내고(다음엔 시작 패널) 메인 로비로 돌아감
	// 페이지는 게임으로 맞춰 둔다 (다음에 페이지로 들어오면 시작 패널이 보인다)
	const quitGame = () => {
		setGameMode(null);
		closeOverlays();
		setPage(PageType.GAME);
		setRootScreen(RootScreenType.LOBBY);
	};

	return { page, setPage, gameMode, gameSession, startGame, quitGame };
}
