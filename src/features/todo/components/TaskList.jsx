// src/features/todo/components/TaskList.jsx
// 할 일 목록 (패널 안에서 스크롤)
// - 위에서부터: 안내(top) → 밀린 할 일 묶음(기본 접힘, 오늘 화면만) → 할 일 줄들
// - 밀린 할 일을 펼치면 각각 "오늘로" + 전체 "모두 오늘로"
// - 권한: access(todo) → { viewDate, perms } (오늘 필터는 보고 있는 날짜, 그 밖은 할 일이 속한 날짜 기준)
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { todoColors as T } from "@/src/shared/utils/Color";
import { PANEL_FONT as FONT, px } from "../domain/layout";
import { TaskRow } from "./TaskRow";
import { Btn, EmptyText } from "./TodoUi";

export default function TaskList({
  todos,
  overdue = [],
  todayKey,
  access,
  compact = false,
  showDate = false,
  emptyText,
  top,
  onToggle,
  onMore,
  onMoveToToday,
  onMoveAllToToday,
}) {
  const [ overdueOpen, setOverdueOpen ] = useState(false);
  const isEmpty = todos.length === 0 && overdue.length === 0;

  const renderRow = (todo, extra) => {
    const { viewDate, perms } = access(todo);
    return (
      <TaskRow
        key={todo.id}
        todo={todo}
        todayKey={todayKey}
        perms={perms}
        compact={compact}
        showDate={showDate}
        onToggle={() => onToggle(todo, viewDate)}
        onMore={() => onMore(todo, { viewDate, perms })}
        right={extra}
      />
    );
  };

  return (
    <ScrollView style={s.scroll} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
      {top}
      {overdue.length > 0 && (
        <View style={s.overdueBox}>
          {/* 접기 버튼과 "모두 오늘로"는 형제로 둔다 (버튼 안에 버튼을 넣으면 웹에서 DOM 경고) */}
          <View style={s.foldHeader}>
            <Pressable
              style={s.foldToggle}
              onPress={() => setOverdueOpen((v) => !v)}
              accessibilityRole="button"
              accessibilityState={{ expanded: overdueOpen }}
              accessibilityLabel={`밀린 할 일 ${overdue.length}개`}
            >
              <Text style={s.foldText}>
                밀린 할 일 {overdue.length}개 {overdueOpen ? "▾" : "▸"}
              </Text>
            </Pressable>
            {overdueOpen && onMoveAllToToday && (
              <Btn label="모두 오늘로" onPress={onMoveAllToToday} style={s.smallBtn} />
            )}
          </View>
          {overdueOpen &&
            overdue.map((todo) =>
              renderRow(todo, onMoveToToday && <Btn label="오늘로" onPress={() => onMoveToToday(todo)} style={s.smallBtn} />)
            )}
        </View>
      )}
      {todos.map((todo) => renderRow(todo))}
      {isEmpty && emptyText && <EmptyText style={s.empty}>{emptyText}</EmptyText>}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  scroll: { flex: 1 },
  content: { gap: px(10), paddingBottom: px(8), paddingRight: px(6) },
  overdueBox: { gap: px(8), padding: px(8), borderWidth: 3, borderColor: T.frame, borderStyle: "dashed", backgroundColor: T.parchmentDark },
  foldHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: px(48), paddingHorizontal: px(6) },
  foldToggle: { flex: 1, minHeight: px(48), justifyContent: "center" },
  foldText: { fontSize: FONT.body, fontWeight: "900", color: T.danger },
  smallBtn: { minHeight: px(40), paddingHorizontal: px(10) },
  empty: { marginTop: px(60) },
});
