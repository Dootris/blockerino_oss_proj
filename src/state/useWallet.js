// src/state/useWallet.js
// 골드 기록·인벤토리 공유 상태 (jotai atom, useGameLink.js와 같은 방식)
// - 처음 구독될 때(onMount) 저장소에서 한 번 불러오고, 불러오기 전에는 null
// - 쓰기 atom에 값을 넣으면 상태 갱신 + 저장까지 한다 (persistedAtom.js)
//
// 사용 예
//   const { balance, loaded } = useWallet();
//   const [earnLog, setEarnLog] = useAtom(earnLogAtom);
//   const [inventory, setInventory] = useAtom(inventoryAtom);
import { atom, useAtomValue } from "jotai";
import {
  loadEarnLog,
  loadInventory,
  loadSpendLog,
  saveEarnLog,
  saveInventory,
  saveSpendLog,
} from "@/src/infrastructure/shopStorage";
import { balanceOf, normalizeEarnLog, normalizeSpendLog } from "@/src/features/shop/domain/wallet";
import { DEFAULT_SKIN, normalizeInventory } from "@/src/features/shop/domain/items";
import { persistedAtom } from "./persistedAtom";

// 번 기록 { "YYYY-MM-DD": 골드 } (투두가 씀)
export const earnLogAtom = persistedAtom(loadEarnLog, normalizeEarnLog, saveEarnLog, "골드 적립 기록");

// 쓴 기록 [{ itemId, price, at }] (상점이 씀)
export const spendLogAtom = persistedAtom(loadSpendLog, normalizeSpendLog, saveSpendLog, "골드 사용 기록");

// 보유 아이템 { shields, skins, equippedSkin } (상점·투두 보호권이 씀)
export const inventoryAtom = persistedAtom(loadInventory, normalizeInventory, saveInventory, "인벤토리");

// 잔액. 둘 다 불러오기 전에는 null
export const balanceAtom = atom((get) => {
  const earn = get(earnLogAtom);
  const spend = get(spendLogAtom);
  if (earn == null || spend == null) return null;
  return balanceOf(earn, spend);
});

// 장착한 지표면 스킨 (불러오기 전에는 기본 잔디)
export const equippedSkinAtom = atom((get) => get(inventoryAtom)?.equippedSkin ?? DEFAULT_SKIN);

export function useWallet() {
  const balance = useAtomValue(balanceAtom);
  return { balance, loaded: balance !== null };
}

export function useEquippedSkin() {
  return useAtomValue(equippedSkinAtom);
}
