import { GameModeType } from "@/src/features/state/useAppState";

const NORMAL_RULES = {
	limitedBlocks: false,
	gameOver: true,
	pushUp: true,
	saveBoard: false,
	recordScore: true,
	showNext: true,
	handSize: 1,
};

const INFINITE_RULES = {
	limitedBlocks: true,
	gameOver: false,
	pushUp: false,
	saveBoard: true,
	recordScore: false,
	showNext: false,
	handSize: 3,
};

export function getModeRules(gameMode) {
	if (gameMode === GameModeType.Infinite) {
		return INFINITE_RULES;
	}
	return NORMAL_RULES;
}