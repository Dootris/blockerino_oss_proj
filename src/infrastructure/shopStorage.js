// src/infrastructure/shopStorage.js
// 상점 기록 저장소 (AsyncStorage)
// - SHOP_EARN_LOG:  { "YYYY-MM-DD": 번 골드 }   (투두 화면이 씀)
// - SHOP_SPEND_LOG: [{ itemId, price, at }]    (상점이 씀)
// - SHOP_INVENTORY: 보유 아이템 (domain/items.js의 normalizeInventory 형식)
// 값이 없거나 깨져 있으면 기본값을 돌려준다 (정리는 domain의 normalize 함수가 맡음)
import AsyncStorage from "@react-native-async-storage/async-storage";

const EARN_LOG_KEY = "SHOP_EARN_LOG";
const SPEND_LOG_KEY = "SHOP_SPEND_LOG";
const INVENTORY_KEY = "SHOP_INVENTORY";

async function loadJson(key, fallback) {
  const value = await AsyncStorage.getItem(key);
  if (value == null) return fallback;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

async function saveJson(key, value) {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export const loadEarnLog = () => loadJson(EARN_LOG_KEY, {});
export const saveEarnLog = (log) => saveJson(EARN_LOG_KEY, log);

export const loadSpendLog = () => loadJson(SPEND_LOG_KEY, []);
export const saveSpendLog = (log) => saveJson(SPEND_LOG_KEY, log);

export const loadInventory = () => loadJson(INVENTORY_KEY, null);
export const saveInventory = (inventory) => saveJson(INVENTORY_KEY, inventory);
