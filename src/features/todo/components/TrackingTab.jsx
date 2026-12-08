// src/features/todo/components/TrackingTab.jsx
// 트래킹 탭: 기간(일간·주간·월간) 통계. 계산은 domain/stats.js periodSummary, 여기서는 그리기만
// - 카드 4장 (panel_card): 완료한 할 일 / 달성률(예정일 기준) / 연속 달성 / 규모별 완료(보상 계산 대기)
//   레퍼런스의 "집중 시간" 카드는 범위 밖이라 규모별 완료로 대체
// - 일별 완료 막대, 카테고리별 완료 막대. 데이터가 없으면 빈 상태 문구 (가짜 숫자 없음)
// - 이벤트 기록 시작일 이전 기간이면 "카테고리·규모 기록은 M월 D일부터 있어요" 안내
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { todoColors as T } from "@/src/shared/utils/Color";
import { formatMonthDay } from "@/src/shared/utils/date";
import PixelImage from "@/src/features/lobby/components/PixelImage";
import { TODO_ASSETS } from "../assets";
import { SIZES } from "../domain/fields";
import { PANEL_FONT as FONT, px } from "../domain/layout";
import { PERIODS, Period, periodLabel, periodSummary, shiftPeriod } from "../domain/stats";
import { CategoryBars, DailyBars } from "./BarChart";
import { Btn, Card, EmptyText, PeriodNav, Section, Segment, panelUi as ui } from "./TodoUi";

const CARD_W = px(276);
const CARD_H = px(172);
// 아래 칸(약 364)에 제목·값·요일·날짜 글자와 함께 들어가는 막대 높이
const CHART_H = 165;

const PERIOD_NAMES = { [Period.DAY]: "이 날", [Period.WEEK]: "이 주", [Period.MONTH]: "이 달" };

// streak: { currentStreak, bestStreak } (useGameLink 그대로)
export default function TrackingTab({ todos, eventLog, completionLog, streak, todayKey }) {
  const [ mode, setMode ] = useState(Period.WEEK);
  const [ anchor, setAnchor ] = useState(todayKey);
  const ready = eventLog != null && completionLog != null;
  const summary = periodSummary(
    { todos, events: eventLog?.events ?? [], since: eventLog?.since ?? null, completionLog: completionLog ?? {} },
    mode,
    anchor
  );
  const isEmpty = summary.completed === 0 && summary.planned === 0;
  const nextDisabled = summary.end >= todayKey;
  const ratePercent = summary.rate == null ? "-" : `${Math.round(summary.rate * 100)}%`;
  const hasEvents = summary.categories.length > 0;

  return (
    <View style={s.root}>
      <View style={s.header}>
        <Segment options={PERIODS} value={mode} onChange={setMode} />
        <PeriodNav
          label={periodLabel(mode, anchor)}
          onPrev={() => setAnchor(shiftPeriod(mode, anchor, -1))}
          onNext={() => setAnchor(shiftPeriod(mode, anchor, 1))}
          nextDisabled={nextDisabled}
          prevLabel="이전 기간"
          nextLabel="다음 기간"
          width={px(260)}
        />
        <Btn label="오늘" onPress={() => setAnchor(todayKey)} disabled={anchor === todayKey} />
      </View>

      <View style={s.notes}>
        <Text style={ui.small}>달성률은 예정일 기준이에요 (날짜를 옮기거나 지우면 달라질 수 있어요)</Text>
        {summary.partialHistory && (
          <Text style={[ui.small, s.partial]}>카테고리·규모 기록은 {formatMonthDay(summary.since)}부터 있어요</Text>
        )}
      </View>

      <View style={s.cards}>
        <StatCard icon={TODO_ASSETS.icons.chart} title="완료한 할 일" value={ready ? `${summary.completed}개` : "-"} sub={PERIOD_NAMES[mode]} />
        <StatCard
          icon={TODO_ASSETS.icons.target}
          title="달성률"
          value={ratePercent}
          sub={summary.planned > 0 ? `${summary.planned}개 중 ${summary.plannedDone}개` : "예정된 할 일 없음"}
        />
        <StatCard icon={TODO_ASSETS.icons.growth} title="연속 달성" value={`${streak.currentStreak}일`} sub={`최고 ${streak.bestStreak}일`} />
        <Card width={CARD_W} height={CARD_H}>
          <CardHead icon={TODO_ASSETS.icons.reward} title="규모별 완료" />
          <View style={s.sizeRow} accessibilityLabel={`S ${summary.sizes.S}개, M ${summary.sizes.M}개, L ${summary.sizes.L}개`}>
            {SIZES.map((k) => (
              <View key={k} style={s.sizeItem}>
                <PixelImage source={TODO_ASSETS.sizeTags[k]} width={px(36)} height={px(27)} />
                <Text style={s.sizeValue}>{summary.sizes[k]}</Text>
              </View>
            ))}
          </View>
          <Text style={[ui.small, s.pending]}>보상 계산 대기</Text>
        </Card>
      </View>

      <View style={s.bottom}>
        <Section style={s.chartBox}>
          <Text style={ui.text}>일별 완료한 할 일{mode === Period.DAY ? " (최근 7일)" : ""}</Text>
          {summary.daily.every((d) => d.count === 0) ? (
            <View style={s.emptyBox}>
              <EmptyText>이 기간에는 완료한 할 일이 없어요</EmptyText>
            </View>
          ) : (
            <DailyBars data={summary.daily} height={CHART_H} todayKey={todayKey} />
          )}
        </Section>
        <Section style={s.catBox}>
          <Text style={ui.text}>카테고리별 완료</Text>
          {hasEvents ? (
            <CategoryBars data={summary.categories} />
          ) : (
            <View style={s.emptyBox}>
              <EmptyText>{isEmpty ? "아직 기록이 없어요" : "카테고리 기록이 없어요"}</EmptyText>
            </View>
          )}
        </Section>
      </View>
    </View>
  );
}

function CardHead({ icon, title }) {
  return (
    <View style={s.cardHead}>
      <PixelImage source={icon} width={px(32)} height={px(32)} />
      <Text style={ui.text}>{title}</Text>
    </View>
  );
}

function StatCard({ icon, title, value, sub }) {
  return (
    <Card width={CARD_W} height={CARD_H}>
      <CardHead icon={icon} title={title} />
      <Text style={s.value} accessibilityLabel={`${title} ${value}`}>
        {value}
      </Text>
      <Text style={ui.small} numberOfLines={1}>
        {sub}
      </Text>
    </Card>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, gap: px(10) },
  header: { height: px(52), flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  notes: { flexDirection: "row", justifyContent: "space-between", gap: px(12) },
  partial: { color: T.accent },
  cards: { flexDirection: "row", justifyContent: "space-between" },
  cardHead: { flexDirection: "row", alignItems: "center", gap: px(8) },
  value: { fontSize: px(40), fontWeight: "900", color: T.ink, marginTop: 2 },
  sizeRow: { flexDirection: "row", alignItems: "center", gap: px(14), marginTop: px(14) },
  sizeItem: { flexDirection: "row", alignItems: "center", gap: px(4) },
  sizeValue: { fontSize: FONT.title, fontWeight: "900", color: T.ink },
  pending: { marginTop: px(10), color: T.accent },
  bottom: { flex: 1, flexDirection: "row", gap: px(18) },
  chartBox: { flex: 1.6, padding: px(14), gap: px(8), justifyContent: "space-between" },
  catBox: { flex: 1, padding: px(14), gap: 14 },
  emptyBox: { flex: 1, justifyContent: "center" },
});
