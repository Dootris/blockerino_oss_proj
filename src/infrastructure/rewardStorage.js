import AsyncStorage from "@react-native-async-storage/async-storage";

const REWARD_KEY = "TODO_REWARDS";

export async function loadRewards() {
	const value = await AsyncStorage.getItem(REWARD_KEY);
	if (value == null) return null;
	try {
		return JSON.parse(value);
	} catch {
		return null;
	}
}

export async function saveRewards(rewards) {
	await AsyncStorage.setItem(REWARD_KEY, JSON.stringify(rewards));
}