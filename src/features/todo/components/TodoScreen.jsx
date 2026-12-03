// src/features/todo/components/TodoScreen.jsx
// 투두 화면 UI (모바일 세로 레이아웃, 웹에서는 최대 폭 480px 가운데 정렬)
// - 투두 목록은 화면 안 useState, 완료 기록은 게임과 공유하는 completionLogAtom
// - 로직은 domain/todo.js, domain/streak.js
// - 처음 열릴 때 todoStorage에서 불러오고, 바뀔 때마다 저장
import React, { useEffect, useState } from "react";
import { View, Text, TextInput, Pressable, ScrollView, Image, StyleSheet, Platform } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { useAtom } from "jotai";
import {
  addTodo,
  toggleTodo,
  removeTodo,
  countDone,
  normalizeTodos,
  updateCompletionLog,
  todosForDate,
  createdAtOf,
} from "../domain/todo";
import { loadTodos, saveTodos, saveCompletionLog } from "../../../infrastructure/todoStorage";
import { getHighScores } from "../../../infrastructure/Storage";
import { completionLogAtom, useGameLink } from "../../../state/useGameLink";
import { GameModeType } from "../../state/useAppState";
import { addDays, formatDateLabel, toDateKey } from "../../../shared/utils/date";
import { pixelColors as C } from "../../../shared/utils/Color";

const TILE = {
  grass: require("../../../../assets/images/tiles/grass.png"),
  stone: require("../../../../assets/images/tiles/stone.png"),
  gold: require("../../../../assets/images/tiles/gold.png"),
};

const REWARD_SLOTS = 3;

// 게임 모드별 하이스코어 중 최고 점수. 기록이 없으면 null
async function loadBestScore() {
  const lists = await Promise.all(
    Object.values(GameModeType).map((mode) => getHighScores(mode, true, true, 1))
  );
  const best = Math.max(0, ...lists.flat().map((entry) => entry.score));
  return best > 0 ? Math.floor(best) : null;
}

export default function TodoScreen({ onNavigate }) {
  const [todos, setTodos] = useState([]);
  const [draft, setDraft] = useState("");
  const [bestScore, setBestScore] = useState(null);
  const [inventoryOpen, setInventoryOpen] = useState(false);
  // 날짜별 완료 개수 기록 (투두를 지워도 유지). 게임과 공유하는 atom이고, 불러오기 전에는 null
  const [completionLog, setCompletionLog] = useAtom(completionLogAtom);
  const { currentStreak, bestStreak, themeLevel, last7Days } = useGameLink();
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
    loadBestScore()
      .then((score) => {
        if (!cancelled) setBestScore(score);
      })
      .catch((e) => console.warn("최고 점수 불러오기 실패", e));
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

  const bestScoreText = bestScore == null ? "-" : String(bestScore);

  return (
    <View style={s.screen}>
      <Header bestScoreText={bestScoreText} />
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
            {visibleTodos.length === 0 && (
              <View style={s.empty}>
                <Image source={TILE.stone} style={s.emptyIcon} />
                <Text style={s.emptyText}>
                  {isToday ? "아직 할 일이 없어요.\n아래에 추가해서 오늘의 블럭을 모아 보세요!" : "이 날은 할 일이 없었어요."}
                </Text>
              </View>
            )}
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

        {/* 누적 기록 */}
        <Frame>
          <Text style={[s.cardTitle, s.cardTitleGap]}>누적 기록</Text>
          <View style={s.statsRow}>
            <Stat label="연속 달성" value={String(currentStreak)} unit="일" valueColor={C.orange} />
            <View style={s.statDivider} />
            <Stat label="최고 연속" value={String(bestStreak)} unit="일" />
            <View style={s.statDivider} />
            <Stat label="최고 점수" value={bestScoreText} valueColor={C.gold} />
          </View>
        </Frame>

        {/* 기록 요약 */}
        <Frame>
          <View style={s.cardHead}>
            <Text style={s.cardTitle}>{isToday ? "오늘의 진행도" : "그 날의 진행도"}</Text>
            <Text style={s.cardTitle}>
              {doneCount} / {visibleTodos.length}
            </Text>
          </View>
          <View style={s.progressTrack}>
            {visibleTodos.length === 0 ? (
              <View style={s.progressSeg} />
            ) : (
              visibleTodos.map((t) => <View key={t.id} style={[s.progressSeg, t.done && s.progressSegDone]} />)
            )}
          </View>

          <View style={[s.cardHead, s.sectionGap]}>
            <Text style={s.cardTitle}>최근 7일</Text>
            <Text style={s.cardSub}>지층 {themeLevel}단계</Text>
          </View>
          <View style={s.weekRow}>
            {last7Days.map((day) => (
              <View key={day.date} style={s.weekDay}>
                <View style={[s.weekCell, day.achieved && s.weekCellDone]}>
                  <Image source={day.achieved ? TILE.gold : TILE.stone} style={[s.weekImg, !day.achieved && s.weekImgOff]} />
                </View>
                <Text style={[s.weekLabel, day.date === todayKey && s.weekLabelToday]}>
                  {Number(day.date.slice(8))}
                </Text>
              </View>
            ))}
          </View>
        </Frame>

        {/* INVENTORY: 보상 대기 블럭 */}
        <Pressable
          style={[s.inventoryButton, inventoryOpen && s.inventoryButtonOpen]}
          onPress={() => setInventoryOpen((v) => !v)}
          accessibilityRole="button"
          accessibilityState={{ expanded: inventoryOpen }}
          accessibilityLabel="인벤토리"
        >
          <Image source={TILE.gold} style={s.inventoryIcon} />
          <Text style={s.inventoryText}>INVENTORY</Text>
          <Text style={s.inventoryCount}>
            {Math.min(doneCount, REWARD_SLOTS)} / {REWARD_SLOTS}
          </Text>
        </Pressable>
        {inventoryOpen && (
          <Frame>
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
        )}
      </ScrollView>

      <TabBar active="todo" onNavigate={onNavigate} />
    </View>
  );
}

/* ---------- 작은 컴포넌트들 ---------- */

function Header({ bestScoreText }) {
  return (
    <View style={s.header}>
      <View style={s.logoRow}>
        <Image source={TILE.gold} style={s.logoIcon} />
        <Text style={s.logo}>DOOTRIS</Text>
      </View>
      <View style={s.badge}>
        <Text style={s.badgeLabel}>최고 점수</Text>
        <Text style={s.badgeValue}>{bestScoreText}</Text>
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

function todoMetaText(todo) {
  const created = createdAtOf(todo);
  if (created == null) return todo.meta;
  return `${formatDateLabel(toDateKey(created))} 추가`;
}

function TodoRow({ todo, readOnly, onToggle, onRemove }) {
  const scale = useSharedValue(1);
  const checkStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  // 완료로 바뀔 때 짧은 피드백: 체크박스 튕김 + (웹 제외) 햅틱
  const handlePress = () => {
    if (!todo.done) {
      scale.value = withSequence(withTiming(1.35, { duration: 110 }), withTiming(1, { duration: 140 }));
      if (Platform.OS !== "web") {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      }
    }
    onToggle();
  };

  return (
    <View style={s.row}>
      <Animated.View style={checkStyle}>
        <Pressable
          onPress={handlePress}
          disabled={readOnly}
          style={[s.check, todo.done && s.checkDone]}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: todo.done, disabled: readOnly }}
          accessibilityLabel={todo.text}
          hitSlop={8}
        >
          {todo.done && <Text style={s.checkMark}>✓</Text>}
        </Pressable>
      </Animated.View>
      <View style={s.flex1}>
        <Text style={[s.rowText, todo.done && s.rowTextDone]} numberOfLines={2} ellipsizeMode="tail">
          {todo.text}
        </Text>
        <Text style={s.rowMeta}>· {todoMetaText(todo)}</Text>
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
  screen: { flex: 1, width: "100%", maxWidth: 480, alignSelf: "center", backgroundColor: C.bg },
  flex1: { flex: 1 },

  header: {
    height: 64,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: C.headerBg,
    borderBottomWidth: 3,
    borderColor: C.woodDark,
  },
  logoRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  logoIcon: { width: 30, height: 30 },
  logo: { fontSize: 26, fontWeight: "900", color: C.text, letterSpacing: 1 },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 2,
    backgroundColor: C.bg,
    borderWidth: 3,
    borderColor: C.woodMid,
    alignItems: "center",
  },
  badgeLabel: { fontSize: 10, color: C.sub },
  badgeValue: { fontSize: 16, fontWeight: "800", color: C.gold },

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
  dateText: { fontSize: 13, fontWeight: "700", color: C.text },
  readOnlyNote: { marginTop: 12, fontSize: 13, color: C.sub, textAlign: "center" },

  list: { gap: 8 },
  empty: {
    alignItems: "center",
    gap: 8,
    paddingVertical: 18,
    backgroundColor: C.inset,
    borderWidth: 2,
    borderColor: C.line,
    borderStyle: "dashed",
  },
  emptyIcon: { width: 28, height: 28, opacity: 0.6 },
  emptyText: { fontSize: 13, color: C.sub, textAlign: "center", lineHeight: 19 },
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
  check: {
    width: 30,
    height: 30,
    borderWidth: 3,
    borderColor: C.text,
    alignItems: "center",
    justifyContent: "center",
  },
  checkDone: { backgroundColor: C.green, borderColor: C.greenDark },
  checkMark: { fontSize: 18, fontWeight: "900", color: C.white },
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
  addButtonText: { fontSize: 15, fontWeight: "900", color: C.textDark },

  cardHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  cardTitle: { fontSize: 16, fontWeight: "900", color: C.text },
  cardTitleGap: { marginBottom: 12 },
  cardSub: { fontSize: 13, fontWeight: "700", color: C.gold },
  sectionGap: { marginTop: 16 },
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

  weekRow: { flexDirection: "row", gap: 6, marginTop: 10 },
  weekDay: { flex: 1, alignItems: "center", gap: 4 },
  weekCell: {
    width: "100%",
    aspectRatio: 1,
    backgroundColor: C.inset,
    borderWidth: 3,
    borderColor: C.line,
    alignItems: "center",
    justifyContent: "center",
  },
  weekCellDone: { borderColor: C.gold },
  weekImg: { width: "80%", height: "80%" },
  weekImgOff: { opacity: 0.25 },
  weekLabel: { fontSize: 11, color: C.sub },
  weekLabelToday: { color: C.text, fontWeight: "900" },

  inventoryButton: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: C.woodMid,
    borderWidth: 3,
    borderColor: C.woodDark,
  },
  inventoryButtonOpen: { backgroundColor: C.wood },
  inventoryIcon: { width: 26, height: 26 },
  inventoryText: { fontSize: 18, fontWeight: "900", color: C.text, letterSpacing: 2 },
  inventoryCount: { fontSize: 14, fontWeight: "700", color: C.gold },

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
    backgroundColor: C.headerBg,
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
    backgroundColor: C.woodMid,
    borderWidth: 3,
    borderColor: C.woodDark,
  },
  tabActive: { backgroundColor: C.gold },
  tabIcon: { width: 26, height: 26 },
  tabText: { fontSize: 17, fontWeight: "900", color: C.text },
  tabTextActive: { color: C.textDark },
});
