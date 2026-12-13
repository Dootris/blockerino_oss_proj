// src/features/todo/components/TaskSideCards.jsx
// 할 일 탭 왼쪽 카드 3장 (panel_card 320×180 비율 그대로 375×210, 패널 배율 1.25)
// - 날짜 카드: ‹ 날짜 › + 오늘 버튼
// - 진행도: 그 날 완료 / 전체 + 진행 바 (progress_* 에셋)
// - 완료 보상: 블록·티켓 아이콘 + 보상 규칙 안내("할 일 1개 완료 = 블록 + 티켓 1장", 카드 폭에 맞춰 두 줄) + 오늘 완료한 S/M/L 개수
import { StyleSheet, Text, View } from "react-native";
import { todoColors as T } from "@/src/shared/utils/Color";
import { formatShortDateLabel } from "@/src/shared/utils/date";
import PixelImage from "@/src/features/lobby/components/PixelImage";
import { LOBBY_ASSETS } from "@/src/features/lobby/assets";
import { TODO_ASSETS } from "../assets";
import { SIZES } from "../domain/fields";
import { PANEL_FONT as FONT, px } from "../domain/layout";
import { Btn, Card, PeriodNav, panelUi as ui } from "./TodoUi";

export const SIDE_CARD = { width: px(300), height: px(168), gap: px(14) };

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
          width={px(150)}
        />
        <Btn label="오늘" onPress={onToday} disabled={viewMode === "today"} style={s.todayBtn} />
      </View>
    </Card>
  );
}

const BAR_W = px(252);
const BAR_H = px(27);
// 진행 바 프레임 안쪽 여백 (가로·세로)
const BAR_PAD = px(10);
const BAR_PAD_Y = px(4);
const ICON = px(36);

export function ProgressCard({ done, total, isToday }) {
  const ratio = total > 0 ? done / total : 0;
  const innerW = BAR_W - BAR_PAD * 2;
  return (
    <Card width={SIDE_CARD.width} height={SIDE_CARD.height}>
      <View style={s.headRow}>
        <PixelImage source={LOBBY_ASSETS.icons.pickaxe} width={ICON} height={ICON} />
        <Text style={ui.text}>{isToday ? "오늘의 진행도" : "그 날의 진행도"}</Text>
      </View>
      <Text style={s.big} accessibilityLabel={`${total}개 중 ${done}개 완료`}>
        {done} / {total}
      </Text>
      <View style={{ width: BAR_W, height: BAR_H }}>
        {/* progress_frame은 안쪽이 불투명해서 맨 아래에 깔고, 바탕·채움을 그 위에 얹는다 */}
        <PixelImage source={TODO_ASSETS.progressFrame} width={BAR_W} height={BAR_H} style={StyleSheet.absoluteFill} />
        <PixelImage source={TODO_ASSETS.progressBg} width={innerW} height={BAR_H - BAR_PAD_Y * 2} style={s.barInner} />
        {ratio > 0 && (
          <PixelImage source={TODO_ASSETS.progressFill} width={innerW * ratio} height={BAR_H - BAR_PAD_Y * 2} style={s.barInner} />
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
        <PixelImage source={TODO_ASSETS.icons.block} width={ICON} height={ICON} />
        <Text style={ui.text}>+</Text>
        <PixelImage source={LOBBY_ASSETS.icons.ticket} width={ICON} height={ICON} />
        <Text style={ui.text}>완료 보상</Text>
      </View>
      {/* 한 줄로는 카드 폭을 넘어서 "=" 뒤에서 나눈다 */}
      <Text style={s.rule} accessibilityLabel="할 일 1개 완료하면 블록과 티켓 1장">
        {"할 일 1개 완료 =\n블록 + 티켓 1장"}
      </Text>
      <View style={s.sizeRow} accessibilityLabel={`오늘 완료 S ${sizes.S}개, M ${sizes.M}개, L ${sizes.L}개`}>
        <Text style={ui.small}>오늘 완료</Text>
        {total === 0 ? (
          <Text style={ui.small}>없음</Text>
        ) : (
          SIZES.map((k) => (
            <View key={k} style={s.sizeItem}>
              <PixelImage source={TODO_ASSETS.sizeTags[k]} width={px(30)} height={px(22)} />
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
  todayBtn: { minHeight: px(40), minWidth: px(90) },
  headRow: { flexDirection: "row", alignItems: "center", gap: px(8) },
  big: { fontSize: px(34), fontWeight: "900", color: T.ink, textAlign: "right", marginVertical: px(4) },
  barInner: { position: "absolute", left: BAR_PAD, top: BAR_PAD_Y },
  rule: { fontSize: FONT.body, lineHeight: Math.round(FONT.body * 1.2), fontWeight: "900", color: T.accent, marginTop: px(6) },
  sizeRow: { flexDirection: "row", alignItems: "center", gap: px(6), marginTop: px(10) },
  sizeItem: { flexDirection: "row", alignItems: "center", gap: 2 },
});
