import { atom, useAtom, useAtomValue, useSetAtom } from "jotai";

export const MenuStateType = {
	MENU: 'menu',
	OPTIONS: 'options',
	HIGH_SCORES: 'highscores',
	TODO: 'todo',
	RECORD: 'record',
};

export const GameModeType = {
	Classic: 'classic',
	Chaos: 'chaos',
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