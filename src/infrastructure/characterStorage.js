import AsyncStorage from "@react-native-async-storage/async-storage";

const OWNED_KEY = "OWNED_CHARACTERS";

export async function loadOwnedCharacters() {
	const value = await AsyncStorage.getItem(OWNED_KEY);
	if (value == null) return null;
	try {
		return JSON.parse(value);
	} catch {
		return null;
	}
}

export async function saveOwnedCharacters(ids) {
	await AsyncStorage.setItem(OWNED_KEY, JSON.stringify(ids));
}