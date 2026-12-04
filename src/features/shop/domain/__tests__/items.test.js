import {
  DEFAULT_SKIN,
  ITEMS,
  ItemId,
  MAX_SHIELDS,
  applyShield,
  buyItem,
  canUseShield,
  emptyInventory,
  findItem,
  normalizeInventory,
  normalizeProtectedDays,
  purchaseBlockText,
  purchaseCheck,
  toggleEquipSkin,
} from "../items";
import { balanceOf } from "../wallet";
import { bestStreak, currentStreak, isAchieved, last7Days, themeLevel } from "../../../todo/domain/streak";
import { addDays } from "../../../../shared/utils/date";

const today = "2026-12-05";
const yesterday = "2026-12-04";
const now = new Date(2026, 11, 5, 12).getTime();

describe("상품 목록", () => {
  test("보호권 30G, 돌 스킨 50G, 금 스킨 100G", () => {
    expect(ITEMS.map((i) => [i.id, i.price])).toEqual([
      [ItemId.STREAK_SHIELD, 30],
      [ItemId.SKIN_STONE, 50],
      [ItemId.SKIN_GOLD, 100],
    ]);
    expect(findItem(ItemId.STREAK_SHIELD).maxStack).toBe(3);
  });
});

describe("구매", () => {
  const shield = findItem(ItemId.STREAK_SHIELD);
  const stone = findItem(ItemId.SKIN_STONE);

  test("잔액 부족이면 n골드 부족", () => {
    const check = purchaseCheck(stone, 35, emptyInventory());
    expect(check).toEqual({ ok: false, reason: "insufficient", shortBy: 15 });
    expect(purchaseBlockText(check, stone)).toBe("15골드 부족");
  });

  test("구매하면 spendLog 추가, 인벤토리 갱신, 잔액 감소 (earnLog는 그대로)", () => {
    const earnLog = { [today]: 50, [yesterday]: 50 };
    const before = { inventory: emptyInventory(), spendLog: [], earnLog };
    const r = buyItem(before, ItemId.SKIN_STONE, now);
    expect(r.check.ok).toBe(true);
    expect(r.spendLog).toEqual([{ itemId: ItemId.SKIN_STONE, price: 50, at: now }]);
    expect(r.inventory.skins).toEqual(["stone"]);
    expect(balanceOf(earnLog, r.spendLog)).toBe(50);
    expect(earnLog).toEqual({ [today]: 50, [yesterday]: 50 });
  });

  test("못 사면 원본 그대로", () => {
    const before = { inventory: emptyInventory(), spendLog: [], earnLog: { [today]: 20 } };
    const r = buyItem(before, ItemId.SKIN_GOLD, now);
    expect(r.check.ok).toBe(false);
    expect(r.spendLog).toBe(before.spendLog);
    expect(r.inventory).toBe(before.inventory);
  });

  test("보호권은 최대 3개, 스킨은 한 번만", () => {
    const full = { ...emptyInventory(), shields: MAX_SHIELDS, skins: ["stone"] };
    expect(purchaseCheck(shield, 999, full)).toEqual({ ok: false, reason: "max_stack" });
    expect(purchaseCheck(stone, 999, full)).toEqual({ ok: false, reason: "owned" });

    let state = { inventory: emptyInventory(), spendLog: [], earnLog: { a: 1000 } };
    for (let i = 0; i < 5; i++) state = { ...state, ...buyItem(state, ItemId.STREAK_SHIELD, now) };
    expect(state.inventory.shields).toBe(3);
    expect(state.spendLog).toHaveLength(3);
  });
});

describe("스킨 장착", () => {
  test("산 스킨만 장착, 다시 누르면 기본 잔디", () => {
    const inv = { ...emptyInventory(), skins: ["stone"] };
    expect(toggleEquipSkin(inv, "gold")).toBe(inv);
    const on = toggleEquipSkin(inv, "stone");
    expect(on.equippedSkin).toBe("stone");
    expect(toggleEquipSkin(on, "stone").equippedSkin).toBe(DEFAULT_SKIN);
  });

  test("깨진 인벤토리 정리", () => {
    expect(normalizeInventory(null)).toEqual(emptyInventory());
    expect(normalizeInventory({ shields: 9, skins: ["stone", "x", "stone"], equippedSkin: "gold" })).toEqual({
      shields: 3,
      skins: ["stone"],
      equippedSkin: DEFAULT_SKIN,
    });
    expect(normalizeProtectedDays(["2026-12-04", "bad", "2026-12-01", "2026-12-04"])).toEqual([
      "2026-12-01",
      "2026-12-04",
    ]);
  });
});

describe("연속 달성 보호권", () => {
  // 그저께까지 3일 연속, 어제 미달성
  const log = { "2026-12-01": 1, "2026-12-02": 1, "2026-12-03": 1 };
  const inv = { ...emptyInventory(), shields: 1 };

  test("어제 미달성 + 보호권 있으면 사용 가능", () => {
    expect(canUseShield(log, [], inv, today)).toBe(true);
    expect(canUseShield(log, [], emptyInventory(), today)).toBe(false);
    expect(canUseShield({ ...log, [yesterday]: 1 }, [], inv, today)).toBe(false);
    expect(canUseShield(log, [yesterday], inv, today)).toBe(false);
  });

  test("사용하면 어제가 protectedDays에 들어가고 연속이 이어짐", () => {
    expect(currentStreak(log, today)).toBe(0);
    const r = applyShield({ inventory: inv, protectedDays: [], completionLog: log }, today);
    expect(r.used).toBe(true);
    expect(r.inventory.shields).toBe(0);
    expect(r.protectedDays).toEqual([yesterday]);
    expect(currentStreak(log, today, r.protectedDays)).toBe(4);
    expect(bestStreak(log, r.protectedDays)).toBe(4);
    expect(last7Days(log, today, r.protectedDays).at(-2)).toEqual({ date: yesterday, achieved: true });
    // completionLog는 건드리지 않음
    expect(log[yesterday]).toBeUndefined();
  });

  test("쓸 수 없으면 원본 그대로", () => {
    const r = applyShield({ inventory: emptyInventory(), protectedDays: [], completionLog: log }, today);
    expect(r.used).toBe(false);
  });
});

describe("streak + protectedDays", () => {
  test("isAchieved는 보호된 날도 달성", () => {
    expect(isAchieved({}, yesterday)).toBe(false);
    expect(isAchieved({}, yesterday, [yesterday])).toBe(true);
  });

  test("themeLevel: 보호된 날도 7일 연속에 포함", () => {
    const log = {};
    for (let i = 0; i < 7; i++) if (i !== 3) log[addDays(today, -i)] = 1;
    expect(themeLevel(log)).toBe(0);
    expect(themeLevel(log, [addDays(today, -3)])).toBe(1);
  });

  test("기록에 없는 날짜만 보호돼 있어도 구간에 들어감", () => {
    expect(bestStreak({}, ["2026-12-01", "2026-12-02"])).toBe(2);
  });
});
