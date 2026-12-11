import AsyncStorage from "@react-native-async-storage/async-storage";

const MINE_KEY = "INFINITE_MINE";

export async function loadInfiniteMine() {
	const value = await AsyncStorage.getItem(MINE_KEY);
	if (value == null) return null;
	try {
		return JSON.parse(value);
	} catch {
		return null;
	}
}

export async function saveInfiniteMine(mine) {
	await AsyncStorage.setItem(MINE_KEY, JSON.stringify(mine));
}