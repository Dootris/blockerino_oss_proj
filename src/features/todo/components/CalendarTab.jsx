// src/features/todo/components/CalendarTab.jsx
// 캘린더 탭: 왼쪽 월간/주간 달력 + 오른쪽 고른 날짜의 할 일 목록
// - 데이터는 할 일 탭과 같은 todos (한쪽에서 바꾸면 다른 쪽에도 바로 보인다)
// - 날짜 칸과 오른쪽 목록은 같은 기준(todosForDate): 미완료는 예정일, 완료한 할 일은 완료한 날
// - 예정일 변경은 할 일 줄의 ⋯ → 날짜 변경 (모달). 드래그 이동은 하지 않는다
// - 날짜 칸·주간 막대는 View로 그린다 (calendar_panel은 고정 크기 카드라 늘리지 않음)
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { categoryColors, todoColors as T } from "@/src/shared/utils/Color";
import { addDays, formatDateLabel, formatShortDateLabel } from "@/src/shared/utils/date";
import {
  WEEKDAY_LABELS,
  daySummary,
  monthGrid,
  monthLabel,
  monthOf,
  rangeLabel,
  shiftMonth,
  weekDays,
} from "../domain/calendar";
import { dayTodos, sortTodos } from "../domain/list";
import { dateViewMode, viewPermissions } from "../domain/todo";
import { PANEL_FONT as FONT, px } from "../domain/layout";
import QuickAdd from "./QuickAdd";
import TaskList from "./TaskList";
import { Btn, PeriodNav, Section, Segment, panelUi as ui } from "./TodoUi";

const CalendarMode = { MONTH: "month", WEEK: "week" };
const MODES = [
  { key: CalendarMode.MONTH, label: "월간" },
  { key: CalendarMode.WEEK, label: "주간" },
];

// 칸 높이는 패널 안 높이(약 714)를 꽉 채우게: 헤더 + 요일 줄 + 6주 칸 / 7일 줄
const CAL_W = px(700);
const HEADER_H = px(52);
const WEEKDAY_H = px(34);
const CELL_W = CAL_W / 7;
const CELL_H = 96;
const WEEK_ROW_H = 88;
const WEEK_CHIPS = 3;

export default function CalendarTab({ todos, todayKey, ready, onToggle, onMore, onAdd, onOpenAdd, onMoveToToday, onMoveAllToToday }) {
  const [ mode, setMode ] = useState(CalendarMode.MONTH);
  const [ selected, setSelected ] = useState(todayKey);
  const [ month, setMonth ] = useState(() => monthOf(todayKey));

  const select = (key) => {
    setSelected(key);
    setMonth(monthOf(key));
  };
  const goToday = () => select(todayKey);
  const week = weekDays(selected);

  const goPrev = () => (mode === CalendarMode.MONTH ? setMonth(shiftMonth(month, -1)) : select(addDays(selected, -7)));
  const goNext = () => (mode === CalendarMode.MONTH ? setMonth(shiftMonth(month, 1)) : select(addDays(selected, 7)));
  const periodLabel = mode === CalendarMode.MONTH ? monthLabel(month) : rangeLabel(week[0], week[6]);

  const viewMode = dateViewMode(selected, todayKey);
  const perms = viewPermissions(viewMode);
  const canAdd = ready && perms.canAdd;
  const day = dayTodos(todos, selected, todayKey);

  return (
    <View style={s.root}>
      <View style={s.left}>
        <View style={s.header}>
          <Segment options={MODES} value={mode} onChange={setMode} />
          <PeriodNav label={periodLabel} onPrev={goPrev} onNext={goNext} prevLabel="이전" nextLabel="다음" width={px(230)} />
          <Btn label="오늘" onPress={goToday} disabled={selected === todayKey && monthOf(todayKey).month === month.month && monthOf(todayKey).year === month.year} />
        </View>
        <Section style={s.calendar}>
          {mode === CalendarMode.MONTH ? (
            <MonthView month={month} todos={todos} todayKey={todayKey} selected={selected} onSelect={select} />
          ) : (
            <WeekView days={week} todos={todos} todayKey={todayKey} selected={selected} onSelect={select} />
          )}
        </Section>
      </View>

      <View style={s.right}>
        <View style={s.dayHeader}>
          <Text style={ui.title} numberOfLines={1}>
            {formatDateLabel(selected)}
          </Text>
          {canAdd && <Btn label="+ 추가" tone="primary" onPress={() => onOpenAdd(selected)} />}
        </View>
        {canAdd ? (
          <QuickAdd dateKey={selected} onAdd={onAdd} placeholder="할 일 입력 후 Enter" />
        ) : (
          <Text style={[ui.small, s.note]}>
            {viewMode === "yesterday" ? "어제 할 일은 체크만 할 수 있어요" : "지난 날짜는 보기만 할 수 있어요"}
          </Text>
        )}
        <TaskList
          todos={day.list}
          overdue={day.overdue}
          todayKey={todayKey}
          access={() => ({ viewDate: selected, perms })}
          compact
          emptyText="이 날은 할 일이 없어요."
          onToggle={onToggle}
          onMore={onMore}
          onMoveToToday={onMoveToToday}
          onMoveAllToToday={onMoveAllToToday}
        />
      </View>
    </View>
  );
}

function WeekdayHeader() {
  return (
    <View style={s.weekdays}>
      {WEEKDAY_LABELS.map((w, i) => (
        <Text key={w} style={[s.weekday, i === 6 && s.sunday]}>
          {w}
        </Text>
      ))}
    </View>
  );
}

function MonthView({ month, todos, todayKey, selected, onSelect }) {
  return (
    <>
      <WeekdayHeader />
      {monthGrid(month.year, month.month).map((week) => (
        <View key={week[0].date} style={s.weekRow}>
          {week.map((d) => {
            const sum = daySummary(todos, d.date, todayKey);
            const isSelected = d.date === selected;
            const isToday = d.date === todayKey;
            return (
              <Pressable
                key={d.date}
                onPress={() => onSelect(d.date)}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                accessibilityLabel={`${formatShortDateLabel(d.date)}, 할 일 ${sum.total}개, 완료 ${sum.done}개`}
                style={[s.cell, !d.inMonth && s.cellOther, isSelected && s.cellSelected]}
              >
                <View style={s.cellTop}>
                  <Text style={[s.cellDay, isToday && s.cellToday, !d.inMonth && s.faint]}>{d.day}</Text>
                  <StateMark state={sum.state} />
                </View>
                {sum.total > 0 && <Text style={[s.cellCount, !d.inMonth && s.faint]}>{sum.total}개</Text>}
              </Pressable>
            );
          })}
        </View>
      ))}
    </>
  );
}

// 전부 완료 ✓, 일부 완료 ●
function StateMark({ state }) {
  if (state === "all") return <Text style={[s.mark, s.markAll]} accessibilityLabel="전부 완료">✓</Text>;
  if (state === "some") return <Text style={[s.mark, s.markSome]} accessibilityLabel="일부 완료">●</Text>;
  return null;
}

// 주간: 요일별 한 줄, 할 일 제목 막대 (최대 3개 + "+n")
function WeekView({ days, todos, todayKey, selected, onSelect }) {
  return (
    <ScrollView>
      {days.map((date, i) => {
        const sum = daySummary(todos, date, todayKey);
        const list = sortTodos(sum.list);
        const isSelected = date === selected;
        return (
          <Pressable
            key={date}
            onPress={() => onSelect(date)}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            accessibilityLabel={`${formatShortDateLabel(date)}, 할 일 ${sum.total}개`}
            style={[s.weekDayRow, isSelected && s.cellSelected]}
          >
            <View style={s.weekLabel}>
              <Text style={[s.weekdayName, i === 6 && s.sunday, date === todayKey && s.cellToday]}>{WEEKDAY_LABELS[i]}</Text>
              <Text style={ui.small}>{date.slice(5).replace("-", ".")}</Text>
            </View>
            <View style={s.chips}>
              {list.length === 0 && <Text style={[ui.small, s.faint]}>-</Text>}
              {list.slice(0, WEEK_CHIPS).map((t) => (
                <View key={t.id} style={[s.chip, { borderLeftColor: categoryColors[t.category] }, t.done && s.chipDone]}>
                  <Text style={[s.chipText, t.done && s.chipTextDone]} numberOfLines={1}>
                    {t.done ? "✓ " : ""}
                    {t.text}
                  </Text>
                </View>
              ))}
              {list.length > WEEK_CHIPS && <Text style={ui.small}>+{list.length - WEEK_CHIPS}</Text>}
            </View>
            <StateMark state={sum.state} />
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, flexDirection: "row", gap: px(22) },
  left: { width: CAL_W + 6, gap: px(10) },
  right: { flex: 1, gap: px(12) },
  header: { height: HEADER_H, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  calendar: { flex: 1, overflow: "hidden" },
  weekdays: { flexDirection: "row", height: WEEKDAY_H, alignItems: "center", backgroundColor: T.wood },
  weekday: { width: CELL_W, textAlign: "center", fontSize: FONT.small, fontWeight: "900", color: "#FFF4DD" },
  sunday: { color: "#FFB4A0" },
  weekRow: { flexDirection: "row" },
  cell: {
    width: CELL_W,
    height: CELL_H,
    padding: px(6),
    justifyContent: "space-between",
    backgroundColor: T.row,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: T.inkFaint,
  },
  cellOther: { backgroundColor: T.parchmentDark },
  cellSelected: { borderWidth: 4, borderColor: T.accent, backgroundColor: T.accentLight },
  cellTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  cellDay: { fontSize: FONT.body, fontWeight: "900", color: T.ink, minWidth: px(34), textAlign: "center" },
  cellToday: { color: "#FFF4DD", backgroundColor: T.today },
  cellCount: { fontSize: FONT.small, fontWeight: "800", color: T.inkSub },
  faint: { color: T.inkFaint },
  mark: { fontSize: FONT.body, fontWeight: "900" },
  markAll: { color: T.good },
  markSome: { color: T.today, fontSize: FONT.small },
  weekDayRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: px(10),
    height: WEEK_ROW_H,
    paddingHorizontal: px(10),
    backgroundColor: T.row,
    borderBottomWidth: 1,
    borderColor: T.inkFaint,
  },
  weekLabel: { width: px(76), alignItems: "center" },
  weekdayName: { fontSize: FONT.body, fontWeight: "900", color: T.ink, paddingHorizontal: px(8) },
  chips: { flex: 1, flexDirection: "row", alignItems: "center", gap: px(8), overflow: "hidden" },
  chip: {
    maxWidth: px(240),
    paddingHorizontal: px(8),
    paddingVertical: px(4),
    backgroundColor: "#FFF6E4",
    borderWidth: 2,
    borderColor: T.frame,
    borderLeftWidth: 8,
  },
  chipDone: { backgroundColor: T.rowDone },
  chipText: { fontSize: FONT.small, fontWeight: "800", color: T.ink },
  chipTextDone: { color: T.inkFaint },
  dayHeader: { height: HEADER_H, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: px(8) },
  note: { minHeight: px(54), paddingTop: px(14), textAlign: "center" },
});
