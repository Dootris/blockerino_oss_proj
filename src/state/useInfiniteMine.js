import { useAtom } from "jotai";
import { loadInfiniteMine, saveInfiniteMine } from "@/src/infrastructure/infiniteStorage";
import { persistedAtom } from "./persistedAtom";

function normalizeMine(raw) {
	if (raw == null || typeof raw !== "object" || !Array.isArray(raw.board)) {
		return { board: null };
	}
	return raw;
}

export const infiniteMineAtom = persistedAtom(loadInfiniteMine, normalizeMine, saveInfiniteMine, "무한 모드 광산");

export function useInfiniteMine() {
	const [mine, setMine] = useAtom(infiniteMineAtom);
	return { mine, saveMine: setMine };
}