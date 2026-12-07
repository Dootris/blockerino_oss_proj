// src/features/todo/components/TaskSideCards.jsx
// 할 일 탭 왼쪽 카드 3장 (panel_card 320×180 비율 그대로 300×168)
// - 날짜 카드: ‹ 날짜 › + 오늘 버튼
// - 진행도: 그 날 완료 / 전체 + 진행 바 (progress_* 에셋)
// - 완료 보상: 블록·티켓 아이콘 + "보상 규칙 준비 중" + 오늘 완료한 S/M/L 개수 (블록·티켓 수량은 표시하지 않음)
import { StyleSheet, Text, View } from "react-native";
import { todoColors as T } from "@/src/shared/utils/Color";
import { formatShortDateLabel } from "@/src/shared/utils/date";
import PixelImage from "@/src/features/lobby/components/PixelImage";
import { LOBBY_ASSETS } from "@/src/features/lobby/assets";
import { TODO_ASSETS } from "../assets";
import { SIZES } from "../domain/fields";
import { FONT } from "../domain/layout";
import { Btn, Card, PeriodNav, ui } from "./TodoUi";

export const SIDE_CARD = { width: 300, height: 168, gap: 14 };

const DAY_TITLES = { today: "오늘", future: "예정된 날", yesterday: "어제", past: "지난 날" };

export function DateCard({ dateKey, viewMode, onPrev, onNext, onToday, nextDisabled }) {
  return (
    <Card width={SIDE_CARD.width} height={SIDE_CARD.height}>
      <View style={s.center}>
        <Text style={ui.small}>{DAY_TITLES[viewMode]}</Text>
        <PeriodNav
          label={formatShortDateLabel(dateKey)}
          onPrev={onPrev}
          onNext={onNext}
          nextDisabled={nextDisabled}
          prevLabel="이전 날짜"
          nextLabel="다음 날짜"
          width={150}
        />
        <Btn label="오늘" onPress={onToday} disabled={viewMode === "today"} style={s.todayBtn} />
      </View>
    </Card>
  );
}

const BAR_W = 252;
const BAR_H = 27;

export function ProgressCard({ done, total, isToday }) {
  const ratio = total > 0 ? done / total : 0;
  const innerW = BAR_W - 20;
  return (
    <Card width={SIDE_CARD.width} height={SIDE_CARD.height}>
      <View style={s.headRow}>
        <PixelImage source={LOBBY_ASSETS.icons.pickaxe} width={36} height={36} />
        <Text style={ui.text}>{isToday ? "오늘의 진행도" : "그 날의 진행도"}</Text>
      </View>
      <Text style={s.big} accessibilityLabel={`${total}개 중 ${done}개 완료`}>
        {done} / {total}
      </Text>
      <View style={{ width: BAR_W, height: BAR_H }}>
        {/* progress_frame은 안쪽이 불투명해서 맨 아래에 깔고, 바탕·채움을 그 위에 얹는다 */}
        <PixelImage source={TODO_ASSETS.progressFrame} width={BAR_W} height={BAR_H} style={StyleSheet.absoluteFill} />
        <PixelImage source={TODO_ASSETS.progressBg} width={innerW} height={BAR_H - 8} style={s.barInner} />
        {ratio > 0 && (
          <PixelImage source={TODO_ASSETS.progressFill} width={innerW * ratio} height={BAR_H - 8} style={s.barInner} />
        )}
      </View>
    </Card>
  );
}

export function RewardCard({ sizes }) {
  const total = SIZES.reduce((sum, k) => sum + sizes[k], 0);
  return (
    <Card width={SIDE_CARD.width} height={SIDE_CARD.height}>
      <View style={s.headRow}>
        <PixelImage source={TODO_ASSETS.icons.block} width={36} height={36} />
        <Text style={ui.text}>+</Text>
        <PixelImage source={LOBBY_ASSETS.icons.ticket} width={36} height={36} />
        <Text style={ui.text}>완료 보상</Text>
      </View>
      <Text style={s.pending}>보상 규칙 준비 중</Text>
      <View style={s.sizeRow} accessibilityLabel={`오늘 완료 S ${sizes.S}개, M ${sizes.M}개, L ${sizes.L}개`}>
        <Text style={ui.small}>오늘 완료</Text>
        {total === 0 ? (
          <Text style={ui.small}>없음</Text>
        ) : (
          SIZES.map((k) => (
            <View key={k} style={s.sizeItem}>
              <PixelImage source={TODO_ASSETS.sizeTags[k]} width={30} height={22} />
              <Text style={ui.text}>{sizes[k]}</Text>
            </View>
          ))
        )}
      </View>
    </Card>
  );
}

const s = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "space-between" },
  todayBtn: { minHeight: 40, minWidth: 90 },
  headRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  big: { fontSize: 34, fontWeight: "900", color: T.ink, textAlign: "right", marginVertical: 4 },
  barInner: { position: "absolute", left: 10, top: 4 },
  pending: { fontSize: FONT.body, fontWeight: "900", color: T.accent, marginTop: 8 },
  sizeRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 10 },
  sizeItem: { flexDirection: "row", alignItems: "center", gap: 2 },
});
