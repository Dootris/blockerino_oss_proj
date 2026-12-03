// src/features/todo/components/TodoScreen.jsx
// 투두 화면 UI (모바일 세로 레이아웃)
// - 투두 목록은 화면 안 useState, 완료 기록은 게임과 공유하는 completionLogAtom
// - 로직은 domain/todo.js, domain/streak.js
// - 처음 열릴 때 todoStorage에서 불러오고, 바뀔 때마다 저장
import React, { useEffect, useState } from "react";
import { View, Text, TextInput, Pressable, ScrollView, Image, StyleSheet } from "react-native";
import {
  addTodo,
  toggleTodo,
  removeTodo,
  countDone,
  normalizeTodos,
  updateCompletionLog,
  todosForDate,
} from "../domain/todo";
import { loadTodos, saveTodos, saveCompletionLog } from "../../../infrastructure/todoStorage";
import { useAtom } from "jotai";
import { completionLogAtom, useGameLink } from "../../../state/useGameLink";
import { addDays, formatDateLabel, toDateKey } from "../../../shared/utils/date";

const TILE = {
  grass: require("../../../../assets/images/tiles/grass.png"),
  stone: require("../../../../assets/images/tiles/stone.png"),
  gold: require("../../../../assets/images/tiles/gold.png"),
};

const C = {
  bg: "#1F1726",
  panel: "#2A2030",
  inset: "#1A1420",
  wood: "#7A4A26",
  woodDark: "#1A0F08",
  stud: "#E8BE73",
  line: "#4A3654",
  text: "#F2E6C8",
  sub: "#B8A9BF",
  gold: "#F2B93B",
  green: "#5BB83A",
  orange: "#F59E5B",
};

const REWARD_SLOTS = 3;

export default function TodoScreen({ onNavigate }) {
  const [todos, setTodos] = useState([]);
  const [draft, setDraft] = useState("");
  // 날짜별 완료 개수 기록 (투두를 지워도 유지). 게임과 공유하는 atom이고, 불러오기 전에는 null
  const [completionLog, setCompletionLog] = useAtom(completionLogAtom);
  const { currentStreak: streak } = useGameLink();
  // 불러오기가 끝나기 전에는 저장하지 않기 위한 표시
  const [todosLoaded, setTodosLoaded] = useState(false);
  const loaded = todosLoaded && completionLog !== null;

  // 처음 열릴 때 한 번 불러오기 (완료 기록은 completionLogAtom이 구독될 때 불러옴)
  useEffect(() => {
    let cancelled = false;
    loadTodos()
      .then((stored) => {
        if (cancelled) return;
        // 불러오는 동안 추가한 항목이 있으면 뒤에 이어 붙임
        setTodos((prev) => [...normalizeTodos(stored), ...prev]);
        setTodosLoaded(true);
      })
      .catch((e) => console.warn("투두 불러오기 실패", e));
    return () => {
      cancelled = true;
    };
  }, []);

  // todos가 바뀔 때마다 저장 (불러오기 완료 후에만)
  useEffect(() => {
    if (!loaded) return;
    saveTodos(todos).catch((e) => console.warn("투두 저장 실패", e));
  }, [todos, loaded]);

  // 완료 기록도 바뀔 때마다 저장 (불러오기 완료 후에만)
  useEffect(() => {
    if (!loaded) return;
    saveCompletionLog(completionLog).catch((e) => console.warn("완료 기록 저장 실패", e));
  }, [completionLog, loaded]);

  // 보고 있는 날짜. 오늘만 수정 가능하고 지난 날짜는 보기 전용 (연속일 조작 방지)
  const todayKey = toDateKey(Date.now());
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const isToday = selectedDate === todayKey;
  const canGoNext = selectedDate < todayKey;
  const goPrevDate = () => setSelectedDate((d) => addDays(d, -1));
  const goNextDate = () => {
    if (canGoNext) setSelectedDate((d) => addDays(d, 1));
  };

  const visibleTodos = todosForDate(todos, selectedDate);
  const doneCount = countDone(visibleTodos);

  // 체크/해제: 투두의 completedAt과 날짜별 완료 기록을 같이 갱신
  const handleToggle = (id) => {
    if (!loaded || !isToday) return;
    const target = todos.find((t) => t.id === id);
    if (!target) return;
    const now = Date.now();
    setTodos(toggleTodo(todos, id, now));
    setCompletionLog(updateCompletionLog(completionLog, target, now));
  };

  const handleRemove = (id) => {
    if (!isToday) return;
    setTodos((prev) => removeTodo(prev, id));
  };

  const handleAdd = () => {
    if (!isToday || !draft.trim()) return;
    const id = String(Date.now());
    setTodos((prev) => addTodo(prev, draft, id));
    setDraft("");
  };

  return (
    <View style={s.screen}>
      <Header maxDepth={245} />
      <SurfaceStrip />

      <ScrollView contentContainerStyle={s.content}>
        {/* 오늘의 할 일 */}
        <Frame>
          <View style={s.titleRow}>
            <Text style={s.title}>{isToday ? "오늘의 할 일" : "지난 할 일"}</Text>
            <View style={s.dateBox}>
              <Pressable style={s.dateArrow} onPress={goPrevDate} accessibilityLabel="이전 날짜">
                <Text style={s.dateArrowText}>‹</Text>
              </Pressable>
              <Text style={s.dateText}>{formatDateLabel(selectedDate)}</Text>
              <Pressable
                style={s.dateArrow}
                onPress={goNextDate}
                disabled={!canGoNext}
                accessibilityLabel="다음 날짜"
                accessibilityState={{ disabled: !canGoNext }}
              >
                <Text style={[s.dateArrowText, !canGoNext && s.dateArrowDisabled]}>›</Text>
              </Pressable>
            </View>
          </View>

          <View style={s.list}>
            {visibleTodos.map((todo) => (
              <TodoRow
                key={todo.id}
                todo={todo}
                readOnly={!isToday}
                onToggle={() => handleToggle(todo.id)}
                onRemove={() => handleRemove(todo.id)}
              />
            ))}
          </View>

          {isToday ? (
            <View style={s.inputRow}>
              <Text style={s.plus}>+</Text>
              <TextInput
                style={s.input}
                value={draft}
                onChangeText={setDraft}
                onSubmitEditing={handleAdd}
                placeholder="할 일을 추가하세요..."
                placeholderTextColor={C.sub}
                returnKeyType="done"
              />
              <Pressable style={s.addButton} onPress={handleAdd} accessibilityLabel="할 일 추가">
                <Text style={s.addButtonText}>등록</Text>
              </Pressable>
            </View>
          ) : (
            <Text style={s.readOnlyNote}>지난 날짜는 보기만 할 수 있어요</Text>
          )}
        </Frame>

        {/* 진행도 + 보상 대기 */}
        <View style={s.twoCol}>
          <Frame style={s.flex1}>
            <View style={s.cardHead}>
              <Text style={s.cardTitle}>{isToday ? "오늘의 진행도" : "그 날의 진행도"}</Text>
              <Text style={s.cardTitle}>
                {doneCount} / {visibleTodos.length}
              </Text>
            </View>
            <View style={s.progressTrack}>
              {visibleTodos.map((t) => (
                <View key={t.id} style={[s.progressSeg, t.done && s.progressSegDone]} />
              ))}
            </View>
          </Frame>

          <Frame style={s.flex1}>
            <Text style={s.cardTitle}>보상 대기 블럭</Text>
            <View style={s.slotRow}>
              {Array.from({ length: REWARD_SLOTS }).map((_, i) => (
                <View key={i} style={s.slot}>
                  {i < doneCount ? (
                    <Image source={TILE.gold} style={s.slotImg} />
                  ) : (
                    <Text style={s.slotPlus}>+</Text>
                  )}
                </View>
              ))}
            </View>
          </Frame>
        </View>

        {/* 누적 기록 */}
        <Frame>
          <Text style={[s.cardTitle, { marginBottom: 12 }]}>누적 기록</Text>
          <View style={s.statsRow}>
            <Stat label="최대 깊이" value="245" unit="m" />
            <View style={s.statDivider} />
            <Stat label="연속 달성" value={String(streak)} unit="일" valueColor={C.orange} />
            <View style={s.statDivider} />
            <Stat label="업적" value="1 / 10" />
          </View>
        </Frame>
      </ScrollView>

      <TabBar active="todo" onNavigate={onNavigate} />
    </View>
  );
}

/* ---------- 작은 컴포넌트들 ---------- */

function Header({ maxDepth }) {
  return (
    <View style={s.header}>
      <View style={s.logoRow}>
        <Image source={TILE.gold} style={s.logoIcon} />
        <Text style={s.logo}>DOOTRIS</Text>
      </View>
      <View style={s.headerRight}>
        <View style={s.depthBadge}>
          <Text style={s.depthLabel}>최대 깊이</Text>
          <Text style={s.depthValue}>↓ {maxDepth} m</Text>
        </View>
        <Pressable style={s.iconButton} accessibilityLabel="설정">
          <Text style={s.iconButtonText}>⚙</Text>
        </Pressable>
      </View>
    </View>
  );
}

// 지표면 느낌의 잔디 블럭 띠
function SurfaceStrip() {
  return (
    <View style={s.surface}>
      {Array.from({ length: 24 }).map((_, i) => (
        <Image key={i} source={TILE.grass} style={s.surfaceTile} />
      ))}
    </View>
  );
}

// 나무 테두리 + 모서리 못 패널
function Frame({ children, style }) {
  return (
    <View style={[s.frame, style]}>
      <View style={[s.stud, { top: -5, left: -5 }]} />
      <View style={[s.stud, { top: -5, right: -5 }]} />
      <View style={[s.stud, { bottom: -5, left: -5 }]} />
      <View style={[s.stud, { bottom: -5, right: -5 }]} />
      {children}
    </View>
  );
}

function TodoRow({ todo, readOnly, onToggle, onRemove }) {
  return (
    <View style={s.row}>
      <Pressable
        onPress={onToggle}
        disabled={readOnly}
        style={[s.check, todo.done && s.checkDone]}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: todo.done, disabled: readOnly }}
        accessibilityLabel={todo.text}
        hitSlop={8}
      >
        {todo.done && <Text style={s.checkMark}>✓</Text>}
      </Pressable>
      <View style={s.flex1}>
        <Text style={[s.rowText, todo.done && s.rowTextDone]} numberOfLines={1}>
          {todo.text}
        </Text>
        <Text style={s.rowMeta}>· {todo.meta}</Text>
      </View>
      {todo.done && <Image source={TILE.gold} style={s.rowReward} />}
      {!readOnly && (
        <Pressable
          onPress={onRemove}
          style={s.removeButton}
          accessibilityRole="button"
          accessibilityLabel={`${todo.text} 삭제`}
          hitSlop={8}
        >
          <Text style={s.removeButtonText}>✕</Text>
        </Pressable>
      )}
    </View>
  );
}

function Stat({ label, value, unit, valueColor }) {
  return (
    <View style={s.stat}>
      <Text style={s.statLabel}>{label}</Text>
      <Text style={[s.statValue, valueColor && { color: valueColor }]}>
        {value}
        {unit ? <Text style={s.statUnit}> {unit}</Text> : null}
      </Text>
    </View>
  );
}

function TabBar({ active, onNavigate }) {
  const tabs = [
    { key: "game", label: "게임", icon: TILE.stone },
    { key: "todo", label: "TODO", icon: TILE.gold },
    { key: "record", label: "기록", icon: TILE.grass },
  ];
  return (
    <View style={s.tabBar}>
      {tabs.map((tab) => {
        const isActive = tab.key === active;
        return (
          <Pressable
            key={tab.key}
            style={[s.tab, isActive && s.tabActive]}
            onPress={() => onNavigate?.(tab.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
          >
            <Image source={tab.icon} style={s.tabIcon} />
            <Text style={[s.tabText, isActive && s.tabTextActive]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/* ---------- 스타일 ---------- */

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  flex1: { flex: 1 },

  header: {
    height: 64,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#2A1C14",
    borderBottomWidth: 3,
    borderColor: C.woodDark,
  },
  logoRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  logoIcon: { width: 30, height: 30 },
  logo: { fontSize: 26, fontWeight: "900", color: C.text, letterSpacing: 1 },
  headerRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  depthBadge: {
    paddingHorizontal: 10,
    paddingVertical: 2,
    backgroundColor: C.bg,
    borderWidth: 3,
    borderColor: "#5A3A22",
    alignItems: "center",
  },
  depthLabel: { fontSize: 10, color: C.sub },
  depthValue: { fontSize: 16, fontWeight: "800", color: C.gold },
  iconButton: {
    width: 44,
    height: 44,
    backgroundColor: "#3A2A1E",
    borderWidth: 3,
    borderColor: C.woodDark,
    alignItems: "center",
    justifyContent: "center",
  },
  iconButtonText: { fontSize: 22, color: C.text },

  surface: {
    height: 24,
    flexDirection: "row",
    overflow: "hidden",
    borderBottomWidth: 3,
    borderColor: C.woodDark,
  },
  surfaceTile: { width: 24, height: 24 },

  content: { padding: 16, gap: 18, paddingBottom: 24 },

  frame: {
    backgroundColor: C.panel,
    borderWidth: 6,
    borderColor: C.wood,
    padding: 14,
    // 바깥 어두운 테두리 느낌
    shadowColor: C.woodDark,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 0,
  },
  stud: {
    position: "absolute",
    width: 8,
    height: 8,
    backgroundColor: C.stud,
    borderWidth: 2,
    borderColor: C.woodDark,
    zIndex: 1,
  },

  titleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
  title: { fontSize: 22, fontWeight: "900", color: C.text },
  dateBox: { flexDirection: "row", alignItems: "center", borderWidth: 3, borderColor: C.line, backgroundColor: C.inset },
  dateArrow: { width: 32, height: 36, alignItems: "center", justifyContent: "center" },
  dateArrowText: { fontSize: 20, color: C.sub },
  dateArrowDisabled: { opacity: 0.3 },
  readOnlyNote: { marginTop: 12, fontSize: 13, color: C.sub, textAlign: "center" },
  dateText: { fontSize: 13, fontWeight: "700", color: C.text },

  list: { gap: 8 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: C.inset,
    borderWidth: 2,
    borderColor: "#5A3A22",
  },
  check: {
    width: 30,
    height: 30,
    borderWidth: 3,
    borderColor: C.text,
    alignItems: "center",
    justifyContent: "center",
  },
  checkDone: { backgroundColor: C.green, borderColor: "#2E5E1C" },
  checkMark: { fontSize: 18, fontWeight: "900", color: "#FFFFFF" },
  rowText: { fontSize: 16, fontWeight: "700", color: C.text },
  rowTextDone: { color: C.sub, textDecorationLine: "line-through" },
  rowMeta: { fontSize: 12, color: C.sub, marginTop: 2 },
  rowReward: { width: 26, height: 26 },
  removeButton: {
    width: 30,
    height: 30,
    backgroundColor: C.inset,
    borderWidth: 3,
    borderColor: C.line,
    alignItems: "center",
    justifyContent: "center",
  },
  removeButtonText: { fontSize: 16, fontWeight: "900", color: C.sub },

  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 12,
    paddingLeft: 12,
    paddingRight: 6,
    height: 52,
    backgroundColor: C.inset,
    borderWidth: 3,
    borderColor: C.line,
  },
  plus: { fontSize: 24, color: C.sub },
  input: { flex: 1, height: 44, color: C.text, fontSize: 15 },
  addButton: {
    height: 40,
    paddingHorizontal: 14,
    backgroundColor: C.gold,
    borderWidth: 3,
    borderColor: C.woodDark,
    justifyContent: "center",
  },
  addButtonText: { fontSize: 15, fontWeight: "900", color: "#2A1C14" },

  twoCol: { flexDirection: "row", gap: 14 },
  cardHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  cardTitle: { fontSize: 16, fontWeight: "900", color: C.text },
  progressTrack: {
    flexDirection: "row",
    gap: 3,
    marginTop: 12,
    padding: 3,
    backgroundColor: C.inset,
    borderWidth: 3,
    borderColor: C.line,
  },
  progressSeg: { flex: 1, height: 14, backgroundColor: C.panel },
  progressSegDone: { backgroundColor: C.green },

  slotRow: { flexDirection: "row", gap: 6, marginTop: 10 },
  slot: {
    flex: 1,
    aspectRatio: 1,
    backgroundColor: C.inset,
    borderWidth: 3,
    borderColor: C.line,
    alignItems: "center",
    justifyContent: "center",
  },
  slotImg: { width: "85%", height: "85%" },
  slotPlus: { fontSize: 20, color: C.line, fontWeight: "900" },

  statsRow: { flexDirection: "row", alignItems: "center" },
  stat: { flex: 1, alignItems: "center", gap: 4 },
  statLabel: { fontSize: 12, color: C.sub },
  statValue: { fontSize: 22, fontWeight: "900", color: C.text },
  statUnit: { fontSize: 14, fontWeight: "700" },
  statDivider: { width: 2, height: 40, backgroundColor: C.line },

  tabBar: {
    flexDirection: "row",
    gap: 10,
    padding: 12,
    backgroundColor: "#2A1C14",
    borderTopWidth: 3,
    borderColor: C.woodDark,
  },
  tab: {
    flex: 1,
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#5A3A22",
    borderWidth: 3,
    borderColor: C.woodDark,
  },
  tabActive: { backgroundColor: C.gold },
  tabIcon: { width: 26, height: 26 },
  tabText: { fontSize: 17, fontWeight: "900", color: C.text },
  tabTextActive: { color: "#2A1C14" },
});
