import AsyncStorage from "@react-native-async-storage/async-storage";

const GOLD_KEY = "GAME_GOLD";

export async function loadGold() {
	const value = await AsyncStorage.getItem(GOLD_KEY);
	if (value == null) return null;
	try {
		return JSON.parse(value);
	} catch {
		return null;
	}
}

export async function saveGold(gold) {
	await AsyncStorage.setItem(GOLD_KEY, JSON.stringify(gold));
}