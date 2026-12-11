import { useAtom } from "jotai";
import { loadOwnedCharacters, saveOwnedCharacters } from "@/src/infrastructure/characterStorage";
import { CHARACTERS, DEFAULT_CHARACTER_ID } from "@/src/features/lobby/domain/characters";
import { goldAtom } from "./useGold";
import { persistedAtom } from "./persistedAtom";

function normalizeOwned(raw) {
	const owned = [DEFAULT_CHARACTER_ID];
	if (Array.isArray(raw)) {
		for (const id of raw) {
			const exists = CHARACTERS.some((c) => c.id === id);
			if (exists && !owned.includes(id)) {
				owned.push(id);
			}
		}
	}
	return owned;
}

export const ownedCharactersAtom = persistedAtom(loadOwnedCharacters, normalizeOwned, saveOwnedCharacters, "보유 캐릭터");

export function useOwnedCharacters() {
	const [owned, setOwned] = useAtom(ownedCharactersAtom);
	const [gold, setGold] = useAtom(goldAtom);

	const isOwned = (id) => {
		return owned != null && owned.includes(id);
	};

	const buyCharacter = (character) => {
		if (owned == null || gold == null) {
			return "loading";
		}
		if (isOwned(character.id)) {
			return "owned";
		}
		if (gold < character.price) {
			return "noGold";
		}
		setGold(gold - character.price);
		setOwned([...owned, character.id]);
		return "bought";
	};

	return { owned, gold, isOwned, buyCharacter };
}