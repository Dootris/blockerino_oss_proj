// src/features/todo/components/DatePicker.jsx
// 직접 만든 날짜 선택기 (React Native Web에는 <input type="date">가 없다)
// - 빠른 버튼: 오늘 / 내일 / 다음 주 (+ 없음: allowNone일 때, 마감일용)
// - 작은 월 달력: domain/calendar.js monthGrid (캘린더 탭과 같은 계산)
// - min ~ max 밖의 날은 누를 수 없다. 지금 값이 범위 밖(지난 예정일 등)이어도 선택 표시는 한다
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { todoColors as T } from "@/src/shared/utils/Color";
import { addDays } from "@/src/shared/utils/date";
import { WEEKDAY_LABELS, monthGrid, monthKey, monthLabel, monthOf, shiftMonth } from "../domain/calendar";
import { FONT } from "../domain/layout";
import { Btn, PeriodNav } from "./TodoUi";

const CELL_W = 52;
const CELL_H = 42;

export default function DatePicker({ value, onChange, todayKey, min, max, allowNone = false }) {
  const [ month, setMonth ] = useState(() => monthOf(value ?? (min > todayKey ? min : todayKey)));
  const inRange = (key) => key >= min && key <= max;
  const pick = (key) => {
    if (!inRange(key)) return;
    onChange(key);
    setMonth(monthOf(key));
  };

  const quick = [
    { label: "오늘", key: todayKey },
    { label: "내일", key: addDays(todayKey, 1) },
    { label: "다음 주", key: addDays(todayKey, 7) },
  ];

  const prevMonth = shiftMonth(month, -1);
  const nextMonth = shiftMonth(month, 1);
  // 이전·다음 달에 고를 수 있는 날이 하나도 없으면 이동 막기
  const prevDisabled = monthKey(month.year, month.month) <= min;
  const nextDisabled = monthKey(nextMonth.year, nextMonth.month) > max;

  return (
    <View style={s.root}>
      <View style={s.quickRow}>
        {quick.map((q) => (
          <Btn
            key={q.label}
            label={q.label}
            active={value === q.key}
            disabled={!inRange(q.key)}
            onPress={() => pick(q.key)}
            style={s.quickBtn}
          />
        ))}
        {allowNone && <Btn label="없음" active={value == null} onPress={() => onChange(null)} style={s.quickBtn} />}
      </View>

      <PeriodNav
        label={monthLabel(month)}
        onPrev={() => setMonth(prevMonth)}
        onNext={() => setMonth(nextMonth)}
        prevDisabled={prevDisabled}
        nextDisabled={nextDisabled}
        prevLabel="이전 달"
        nextLabel="다음 달"
        width={200}
      />

      <View style={s.grid}>
        <View style={s.week}>
          {WEEKDAY_LABELS.map((w, i) => (
            <Text key={w} style={[s.weekday, i === 6 && s.sunday]}>
              {w}
            </Text>
          ))}
        </View>
        {monthGrid(month.year, month.month).map((week) => (
          <View key={week[0].date} style={s.week}>
            {week.map((d) => {
              const selected = d.date === value;
              const enabled = inRange(d.date);
              return (
                <Pressable
                  key={d.date}
                  onPress={() => pick(d.date)}
                  disabled={!enabled}
                  accessibilityRole="button"
                  accessibilityLabel={d.date}
                  accessibilityState={{ selected, disabled: !enabled }}
                  style={[s.cell, d.date === todayKey && s.today, selected && s.selected]}
                >
                  <Text
                    style={[s.day, !d.inMonth && s.otherMonth, !enabled && s.disabled, selected && s.selectedText]}
                  >
                    {d.day}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { gap: 10, alignItems: "center" },
  quickRow: { flexDirection: "row", gap: 8 },
  quickBtn: { minHeight: 44, minWidth: 82 },
  grid: { borderWidth: 3, borderColor: T.frame, backgroundColor: T.row },
  week: { flexDirection: "row" },
  weekday: { width: CELL_W, textAlign: "center", fontSize: FONT.small, fontWeight: "900", color: T.inkSub, paddingVertical: 2 },
  sunday: { color: T.danger },
  cell: { width: CELL_W, height: CELL_H, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: "transparent" },
  today: { borderColor: T.today },
  selected: { backgroundColor: T.accent, borderColor: T.frame },
  day: { fontSize: FONT.small, fontWeight: "800", color: T.ink },
  otherMonth: { color: T.inkFaint },
  disabled: { opacity: 0.35 },
  selectedText: { color: "#FFF4DD" },
});
