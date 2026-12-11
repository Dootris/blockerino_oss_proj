import { useAtom } from "jotai";
import { loadGold, saveGold } from "@/src/infrastructure/goldStorage";
import { persistedAtom } from "./persistedAtom";

function normalizeGold(raw) {
	if (typeof raw === "number" && raw >= 0) {
		return Math.floor(raw);
	}
	return 0;
}

export const goldAtom = persistedAtom(loadGold, normalizeGold, saveGold, "골드");

export function useGold() {
	const [gold, setGold] = useAtom(goldAtom);

	const addGold = (amount) => {
		setGold((prev) => prev + amount);
	};

	return { gold, addGold };
}