// src/features/shop/domain/items.js
// 상점 상품 목록과 구매·인벤토리 순수 함수 (React, AsyncStorage 없음)
//
// inventory: {
//   shields: number,          // 연속 달성 보호권 개수 (최대 3)
//   skins: string[],          // 산 지표면 스킨 ("stone" | "gold")
//   equippedSkin: string,     // 장착한 스킨 ("grass"가 기본)
// }
// protectedDays: ["YYYY-MM-DD"]  // 보호권으로 달성 인정한 날 (completionLog와 따로 저장)
import { addDays } from "../../../shared/utils/date";
import { isAchieved } from "../../todo/domain/streak";
import { balanceOf } from "./wallet";

export const ItemId = {
  STREAK_SHIELD: "streak_shield",
  SKIN_STONE: "skin_stone",
  SKIN_GOLD: "skin_gold",
};

export const DEFAULT_SKIN = "grass";
export const MAX_SHIELDS = 3;

export const ITEMS = [
  {
    id: ItemId.STREAK_SHIELD,
    name: "연속 달성 보호권",
    price: 30,
    kind: "consumable",
    maxStack: MAX_SHIELDS,
    icon: "grass",
    desc: "어제를 놓쳤을 때 투두 화면에서 사용하면 어제를 달성으로 인정해요.",
  },
  {
    id: ItemId.SKIN_STONE,
    name: "지표면 스킨: 돌",
    price: 50,
    kind: "skin",
    skin: "stone",
    icon: "stone",
    desc: "화면 위 지표면 띠를 돌 블럭으로 바꿔요. (영구)",
  },
  {
    id: ItemId.SKIN_GOLD,
    name: "지표면 스킨: 금",
    price: 100,
    kind: "skin",
    skin: "gold",
    icon: "gold",
    desc: "화면 위 지표면 띠를 금 블럭으로 바꿔요. (영구)",
  },
];

export function findItem(itemId) {
  return ITEMS.find((item) => item.id === itemId) ?? null;
}

const SKIN_IDS = ITEMS.filter((i) => i.kind === "skin").map((i) => i.skin);

export function emptyInventory() {
  return { shields: 0, skins: [], equippedSkin: DEFAULT_SKIN };
}

// 저장소에서 읽은 값 정리 (없거나 깨져 있으면 빈 인벤토리)
export function normalizeInventory(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return emptyInventory();
  const shields = Number.isInteger(raw.shields) ? Math.min(Math.max(raw.shields, 0), MAX_SHIELDS) : 0;
  const skins = Array.isArray(raw.skins) ? [...new Set(raw.skins.filter((s) => SKIN_IDS.includes(s)))] : [];
  const equippedSkin = skins.includes(raw.equippedSkin) ? raw.equippedSkin : DEFAULT_SKIN;
  return { shields, skins, equippedSkin };
}

export function normalizeProtectedDays(raw) {
  if (!Array.isArray(raw)) return [];
  return [...new Set(raw.filter((d) => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d)))].sort();
}

// 살 수 있는지
// { ok: true } | { ok: false, reason: "insufficient", shortBy } | { ok: false, reason: "max_stack" | "owned" }
export function purchaseCheck(item, balance, inventory) {
  if (item.kind === "consumable" && item.id === ItemId.STREAK_SHIELD && inventory.shields >= item.maxStack) {
    return { ok: false, reason: "max_stack" };
  }
  if (item.kind === "skin" && inventory.skins.includes(item.skin)) {
    return { ok: false, reason: "owned" };
  }
  if (balance < item.price) {
    return { ok: false, reason: "insufficient", shortBy: item.price - balance };
  }
  return { ok: true };
}

// 구매 불가 이유 문구
export function purchaseBlockText(check, item) {
  if (check.ok) return null;
  if (check.reason === "insufficient") return `${check.shortBy}골드 부족`;
  if (check.reason === "max_stack") return `최대 ${item.maxStack}개까지 보유`;
  if (check.reason === "owned") return "보유 중";
  return null;
}

// 구매: spendLog에 기록 추가 + 인벤토리 갱신. 살 수 없으면 원본 그대로 + check
// earnLog는 잔액 계산에만 쓴다 (상점은 earnLog에 쓰지 않음)
export function buyItem({ inventory, spendLog, earnLog }, itemId, now) {
  const item = findItem(itemId);
  if (!item) return { inventory, spendLog, check: { ok: false, reason: "unknown" } };
  const check = purchaseCheck(item, balanceOf(earnLog, spendLog), inventory);
  if (!check.ok) return { inventory, spendLog, check };
  const nextSpend = [...spendLog, { itemId: item.id, price: item.price, at: now }];
  let nextInventory = inventory;
  if (item.id === ItemId.STREAK_SHIELD) {
    nextInventory = { ...inventory, shields: inventory.shields + 1 };
  } else if (item.kind === "skin") {
    nextInventory = { ...inventory, skins: [...inventory.skins, item.skin] };
  }
  return { inventory: nextInventory, spendLog: nextSpend, check };
}

// 스킨 장착 토글: 장착 중이면 기본(잔디)으로, 아니면 그 스킨으로 (산 스킨만)
export function toggleEquipSkin(inventory, skin) {
  if (inventory.equippedSkin === skin) return { ...inventory, equippedSkin: DEFAULT_SKIN };
  if (!inventory.skins.includes(skin)) return inventory;
  return { ...inventory, equippedSkin: skin };
}

// 보호권을 쓸 수 있는지: 보호권이 있고, 어제가 미달성(보호된 날 포함해서)
export function canUseShield(completionLog, protectedDays, inventory, todayKey) {
  if (inventory.shields <= 0) return false;
  return !isAchieved(completionLog, addDays(todayKey, -1), protectedDays);
}

// 보호권 사용: 보호권 -1, 어제를 protectedDays에 추가. 쓸 수 없으면 원본 그대로
export function applyShield({ inventory, protectedDays, completionLog }, todayKey) {
  if (!canUseShield(completionLog, protectedDays, inventory, todayKey)) {
    return { inventory, protectedDays, used: false };
  }
  return {
    inventory: { ...inventory, shields: inventory.shields - 1 },
    protectedDays: normalizeProtectedDays([...protectedDays, addDays(todayKey, -1)]),
    used: true,
  };
}
