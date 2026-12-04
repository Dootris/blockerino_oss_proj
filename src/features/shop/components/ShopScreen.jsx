// src/features/shop/components/ShopScreen.jsx
// 상점 화면: 골드 잔액, 상품 목록(보호권·지표면 스킨), 구매·장착
// - 투두 화면과 같은 픽셀 톤 (PixelFrame, PixelLayout, Color.js)
// - 규칙은 domain/items.js, domain/wallet.js. 기록은 useWallet.js의 atom (쓰면 바로 저장)
// - 헤더·지표면·탭바는 페이지 공통 레이아웃이 그린다
import React, { useEffect, useRef, useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown, FadeOut } from "react-native-reanimated";
import { useAtom, useAtomValue } from "jotai";
import { ITEMS, buyItem, purchaseBlockText, purchaseCheck, toggleEquipSkin, ItemId } from "../domain/items";
import { DAILY_GOLD_CAP, GOLD_PER_TODO, earnedOn } from "../domain/wallet";
import { balanceAtom, earnLogAtom, inventoryAtom, spendLogAtom } from "@/src/state/useWallet";
import { toDateKey } from "@/src/shared/utils/date";
import { pixelColors as C } from "@/src/shared/utils/Color";
import Frame from "@/src/shared/components/PixelFrame";
import { TILE } from "@/src/shared/components/PixelLayout";

export default function ShopScreen() {
  const earnLog = useAtomValue(earnLogAtom);
  const [spendLog, setSpendLog] = useAtom(spendLogAtom);
  const [inventory, setInventory] = useAtom(inventoryAtom);
  const balance = useAtomValue(balanceAtom);
  const loaded = balance !== null && inventory !== null;

  // 구매·장착 후 잠깐 뜨는 피드백
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);
  const showToast = (text) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ text, key: Date.now() });
    toastTimer.current = setTimeout(() => setToast(null), 1600);
  };
  useEffect(() => () => toastTimer.current && clearTimeout(toastTimer.current), []);

  const handleBuy = (item) => {
    if (!loaded) return;
    const result = buyItem({ inventory, spendLog, earnLog }, item.id, Date.now());
    if (!result.check.ok) {
      showToast(purchaseBlockText(result.check, item) ?? "살 수 없어요");
      return;
    }
    setSpendLog(result.spendLog);
    setInventory(result.inventory);
    showToast(`${item.name} 구매! -${item.price}G`);
  };

  const handleEquip = (item) => {
    if (!loaded) return;
    const next = toggleEquipSkin(inventory, item.skin);
    setInventory(next);
    showToast(next.equippedSkin === item.skin ? `${item.name} 장착` : "기본 잔디로 되돌렸어요");
  };

  const todayKey = toDateKey(Date.now());
  const earnedToday = earnLog ? earnedOn(earnLog, todayKey) : 0;

  return (
    <View style={s.screen}>
      <ScrollView contentContainerStyle={s.content}>
        <Frame>
          <View style={s.cardHead}>
            <Text style={s.title}>상점</Text>
            <View style={s.balanceBox}>
              <Image source={TILE.gold} style={s.balanceIcon} />
              <Text style={s.balanceText}>{balance == null ? "-" : `${balance}G`}</Text>
            </View>
          </View>
          <Text style={s.help}>
            할 일을 오늘 완료하면 +{GOLD_PER_TODO}G (하루 최대 {DAILY_GOLD_CAP}G){"\n"}
            오늘 번 골드: {earnedToday} / {DAILY_GOLD_CAP}G
          </Text>
        </Frame>

        <Frame>
          <Text style={[s.cardTitle, s.cardTitleGap]}>상품</Text>
          <View style={s.list}>
            {ITEMS.map((item) => (
              <ItemRow
                key={item.id}
                item={item}
                balance={balance ?? 0}
                inventory={inventory}
                disabled={!loaded}
                onBuy={() => handleBuy(item)}
                onEquip={() => handleEquip(item)}
              />
            ))}
          </View>
        </Frame>
      </ScrollView>

      {toast && (
        <Animated.View
          key={toast.key}
          entering={FadeInDown.duration(180)}
          exiting={FadeOut.duration(200)}
          style={s.toast}
          pointerEvents="none"
        >
          <Text style={s.toastText}>{toast.text}</Text>
        </Animated.View>
      )}
    </View>
  );
}

function ItemRow({ item, balance, inventory, disabled, onBuy, onEquip }) {
  const inv = inventory ?? { shields: 0, skins: [], equippedSkin: "grass" };
  const check = purchaseCheck(item, balance, inv);
  const blockText = purchaseBlockText(check, item);
  const isSkin = item.kind === "skin";
  const owned = isSkin && inv.skins.includes(item.skin);
  const equipped = isSkin && inv.equippedSkin === item.skin;

  let status = null;
  if (item.id === ItemId.STREAK_SHIELD) status = `보유 ${inv.shields} / ${item.maxStack}`;
  else if (equipped) status = "장착 중";
  else if (owned) status = "보유 중";

  return (
    <View style={[s.row, equipped && s.rowEquipped]}>
      <View style={s.iconBox}>
        <Image source={TILE[item.icon]} style={s.icon} />
      </View>
      <View style={s.flex1}>
        <Text style={s.itemName}>{item.name}</Text>
        <Text style={s.itemDesc}>{item.desc}</Text>
        {status && <Text style={s.itemStatus}>{status}</Text>}
      </View>
      <View style={s.actions}>
        {owned ? (
          <Pressable
            style={[s.button, equipped ? s.buttonOff : s.buttonEquip]}
            onPress={onEquip}
            disabled={disabled}
            accessibilityRole="button"
            accessibilityLabel={`${item.name} ${equipped ? "해제" : "장착"}`}
          >
            <Text style={[s.buttonText, !equipped && s.buttonTextDark]}>{equipped ? "해제" : "장착"}</Text>
          </Pressable>
        ) : (
          <>
            <Pressable
              style={[s.button, check.ok ? s.buttonBuy : s.buttonDisabled]}
              onPress={onBuy}
              disabled={disabled || !check.ok}
              accessibilityRole="button"
              accessibilityState={{ disabled: disabled || !check.ok }}
              accessibilityLabel={`${item.name} ${item.price}골드에 구매`}
            >
              <Text style={[s.buttonText, check.ok && s.buttonTextDark]}>{item.price}G</Text>
            </Pressable>
            {blockText && <Text style={s.blockText}>{blockText}</Text>}
          </>
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, width: "100%", maxWidth: 480, alignSelf: "center", backgroundColor: C.bg },
  content: { padding: 16, gap: 18, paddingBottom: 24 },
  flex1: { flex: 1 },
  cardHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  title: { fontSize: 22, fontWeight: "900", color: C.text },
  cardTitle: { fontSize: 16, fontWeight: "900", color: C.text },
  cardTitleGap: { marginBottom: 12 },
  balanceBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: C.inset,
    borderWidth: 3,
    borderColor: C.woodMid,
  },
  balanceIcon: { width: 22, height: 22 },
  balanceText: { fontSize: 20, fontWeight: "900", color: C.gold },
  help: { marginTop: 10, fontSize: 12, color: C.sub, lineHeight: 18 },

  list: { gap: 8 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: C.inset,
    borderWidth: 2,
    borderColor: C.woodMid,
  },
  rowEquipped: { borderColor: C.gold },
  iconBox: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: C.panel,
    borderWidth: 3,
    borderColor: C.line,
  },
  icon: { width: 32, height: 32 },
  itemName: { fontSize: 15, fontWeight: "900", color: C.text },
  itemDesc: { marginTop: 2, fontSize: 12, color: C.sub, lineHeight: 16 },
  itemStatus: { marginTop: 4, fontSize: 12, fontWeight: "700", color: C.green },
  actions: { alignItems: "center", gap: 4, minWidth: 72 },
  button: {
    minWidth: 64,
    height: 36,
    paddingHorizontal: 10,
    borderWidth: 3,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonBuy: { backgroundColor: C.gold, borderColor: C.woodDark },
  buttonEquip: { backgroundColor: C.green, borderColor: C.greenDark },
  buttonOff: { backgroundColor: C.woodMid, borderColor: C.woodDark },
  buttonDisabled: { backgroundColor: C.panel, borderColor: C.line, opacity: 0.6 },
  buttonText: { fontSize: 14, fontWeight: "900", color: C.text },
  buttonTextDark: { color: C.textDark },
  blockText: { fontSize: 11, fontWeight: "700", color: C.orange },

  toast: {
    position: "absolute",
    top: 16,
    alignSelf: "center",
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: C.headerBg,
    borderWidth: 3,
    borderColor: C.gold,
    zIndex: 10,
  },
  toastText: { fontSize: 14, fontWeight: "900", color: C.gold },
});
