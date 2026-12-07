// src/infrastructure/lobbyStorage.js
// 로비 저장소 (AsyncStorage)
// - LOBBY_CHARACTER: 선택한 캐릭터 id (문자열)
// 값이 없거나 깨져 있으면 null을 돌려준다 (정리는 domain/characters.js의 normalizeCharacterId)
import AsyncStorage from "@react-native-async-storage/async-storage";

const CHARACTER_KEY = "LOBBY_CHARACTER";

export async function loadLobbyCharacter() {
  const value = await AsyncStorage.getItem(CHARACTER_KEY);
  if (value == null) return null;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

export async function saveLobbyCharacter(id) {
  await AsyncStorage.setItem(CHARACTER_KEY, JSON.stringify(id));
}
