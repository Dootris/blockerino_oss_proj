// [미사용] 새 Todo 화면(TodoPage: 할 일 · 캘린더 · 트래킹, 최상위 RootScreenType.TODO)으로 대체되어 더 이상 렌더하지 않는다.
//         데이터는 src/state/useTodos.js가 같은 저장소(TODOS 등)를 이어서 쓴다. 파일 삭제는 나중에 별도 작업으로.
// src/features/todo/components/TodoScreen.jsx
// 투두 화면 UI (모바일 세로 레이아웃, 웹에서는 최대 폭 480px 가운데 정렬)
// - 투두 목록은 화면 안 useState, 완료 기록은 게임과 공유하는 completionLogAtom
// - 로직은 domain/todo.js, domain/streak.js
// - 처음 열릴 때 todoStorage에서 불러오고, 바뀔 때마다 저장
import React, { useEffect, useRef, useState } from "react";
import { View, Text, TextInput, Pressable, ScrollView, Image, StyleSheet, Platform } from "react-native";
import Animated, { FadeInDown, FadeOut, useAnimatedStyle, useSharedValue, withSequence, withTiming } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { useAtom } from "jotai";
import { RewardStatus, applyCompletionReward, rewardMessage } from "../../shop/domain/wallet";
import { earnLogAtom, inventoryAtom } from "../../../state/useWallet";
import { applyShield, canUseShield } from "../../shop/domain/items";
import {
  addTodo,
  toggleTodo,
  removeTodo,
  countDone,
  mergeLoadedTodos,
  splitVisibleTodos,
  updateCompletionLog,
  todosForDate,
  setTodoCategory,
  moveTodoDate,
  dateViewMode,
  viewPermissions,
  dueInfo,
  isSchedulableDate,
  lastSchedulableDate,
  completionTimeFor,
  initialPickDate,
} from "../domain/todo";
import { DEFAULT_CATEGORY, categoryRatios, nextCategory } from "../domain/category";
import { classifyTodo } from "../../infrastructure/todoApi";
import { loadTodos, saveTodos, saveCompletionLog } from "../../../infrastructure/todoStorage";
import { getBestScore } from "../../../infrastructure/Storage";
import { completionLogAtom, protectedDaysAtom, useGameLink } from "../../../state/useGameLink";
import { GameModeType } from "../../state/useAppState";
import { addDays, formatDateLabel, formatMonthDay, toDateKey } from "../../../shared/utils/date";
import { categoryColors, pixelColors as C } from "../../../shared/utils/Color";
import Frame from "../../../shared/components/PixelFrame";
import { Stat, TILE } from "../../../shared/components/PixelLayout";
import WeekStrip from "./WeekStrip";

const REWARD_SLOTS = 3;

// 게임 모드별 하이스코어 중 최고 점수. 기록이 없으면 null
async function loadBestScore() {
  const scores = await Promise.all(Object.values(GameModeType).map(getBestScore));
  const valid = scores.filter((score) => score != null);
  return valid.length > 0 ? Math.max(...valid) : null;
}

export default function TodoScreen() {
  const [todos, setTodos] = useState([]);
  const [draft, setDraft] = useState("");
  const [bestScore, setBestScore] = useState(null);
  const [inventoryOpen, setInventoryOpen] = useState(false);
  // 날짜별 완료 개수 기록 (투두를 지워도 유지). 게임과 공유하는 atom이고, 불러오기 전에는 null
  const [completionLog, setCompletionLog] = useAtom(completionLogAtom);
  const { currentStreak, bestStreak, themeLevel, last7Days } = useGameLink();
  // 골드 적립 기록 (상점과 공유, 쓰면 바로 저장됨). 잔액은 공통 헤더 배지에 표시
  const [earnLog, setEarnLog] = useAtom(earnLogAtom);
  // 연속 달성 보호권 (상점에서 구매) / 보호권으로 지킨 날
  const [inventory, setInventory] = useAtom(inventoryAtom);
  const [protectedDays, setProtectedDays] = useAtom(protectedDaysAtom);
  // 불러오기가 끝나기 전에는 저장·체크하지 않기 위한 표시
  const [todosLoaded, setTodosLoaded] = useState(false);
  const loaded = todosLoaded && completionLog !== null && earnLog !== null;

  // 체크했을 때 잠깐 뜨는 피드백 ("+10G" 또는 미지급 이유)
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);
  const showToast = (text, good) => {
    if (!text) return;
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ text, good, key: Date.now() });
    toastTimer.current = setTimeout(() => setToast(null), 1600);
  };
  useEffect(() => () => toastTimer.current && clearTimeout(toastTimer.current), []);

  // 처음 열릴 때 한 번 불러오기 (완료 기록은 completionLogAtom이 구독될 때 불러옴)
  useEffect(() => {
    let cancelled = false;
    loadTodos()
      .then((stored) => {
        if (cancelled) return;
        // 불러오는 동안 추가한 항목이 있으면 뒤에 이어 붙임
        // 이 effect가 같은 마운트에서 다시 돌아도(개발 중 Fast Refresh 등) 같은 id는 하나만 남는다
        setTodos((prev) => mergeLoadedTodos(stored, prev, toDateKey(Date.now())));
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

  // 보고 있는 날짜
  // - 오늘: 전부 가능 / 미래(최대 30일 뒤): 체크만 불가
  // - 어제: 체크·해제만 (완료 시각은 어제 23:59:59) / 그 이전: 보기 전용 (연속일 조작 방지)
  const todayKey = toDateKey(Date.now());
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const viewMode = dateViewMode(selectedDate, todayKey);
  const perms = viewPermissions(viewMode);
  const isToday = viewMode === "today";
  const lastDate = lastSchedulableDate(todayKey);
  const canGoNext = selectedDate < lastDate;
  const goPrevDate = () => setSelectedDate((d) => addDays(d, -1));
  const goNextDate = () => {
    if (canGoNext) setSelectedDate((d) => addDays(d, 1));
  };
  const goToday = () => setSelectedDate(todayKey);

  const visibleTodos = todosForDate(todos, selectedDate, todayKey);
  const doneCount = countDone(visibleTodos);
  // 지난 미완료(밀린 할 일)와 완료한 할 일은 목록 아래 따로, 기본 접힘
  const { current: currentTodos, overdue: overdueTodos, done: doneTodos } = splitVisibleTodos(visibleTodos);
  const [overdueOpen, setOverdueOpen] = useState(false);
  const [doneOpen, setDoneOpen] = useState(false);
  // 누적 기록·진행도·최근 7일·카테고리 비율·INVENTORY 묶음, 기본 접힘
  const [summaryOpen, setSummaryOpen] = useState(false);

  // 체크/해제: 투두의 completedAt과 날짜별 완료 기록을 같이 갱신
  const handleToggle = (id) => {
    if (!loaded || !perms.canCheck) return;
    const target = todos.find((t) => t.id === id);
    if (!target) return;
    // 어제 화면에서 체크하면 어제 23:59:59로 기록 (연속 달성에는 반영)
    const completedAt = completionTimeFor(selectedDate, todayKey, Date.now());
    // 골드: 오늘 날짜로 처음 완료할 때만 +10 (규칙은 shop/domain/wallet.js)
    const result = applyCompletionReward(todos, earnLog, id, completedAt, todayKey);
    setTodos(toggleTodo(result.todos, id, completedAt));
    setCompletionLog(updateCompletionLog(completionLog, target, completedAt));
    if (result.earnLog !== earnLog) setEarnLog(result.earnLog);
    if (result.reward.status !== RewardStatus.UNCHECK) {
      showToast(rewardMessage(result.reward), result.reward.status === RewardStatus.GRANTED);
    }
  };

  const handleRemove = (id) => {
    if (!perms.canRemove) return;
    setTodos((prev) => removeTodo(prev, id));
  };

  // 예정일 변경 (오늘 ~ 30일 뒤, 완료된 투두는 domain에서 무시)
  // 옮기면 지금 화면에서 사라질 수 있어서 어디로 갔는지 토스트로 알려준다
  const handleMove = (id, dateKey) => {
    if (!perms.canMove) return;
    const target = todos.find((t) => t.id === id);
    const moved = moveTodoDate(todos, id, dateKey, todayKey).find((t) => t.id === id);
    if (!target || !moved || moved.date === target.date) return;
    setTodos((prev) => moveTodoDate(prev, id, dateKey, todayKey));
    showToast(`${formatMonthDay(dateKey)}로 옮겼어요`, false);
  };

  // 추가: 일단 미분류로 넣고, AI(또는 키워드) 분류 결과가 오면 카테고리를 채운다
  // 그 사이 사용자가 직접 카테고리를 바꿨으면 덮어쓰지 않는다
  const handleAdd = () => {
    const text = draft.trim();
    if (!perms.canAdd || !text || !isSchedulableDate(selectedDate, todayKey)) return;
    const id = String(Date.now());
    setTodos((prev) => addTodo(prev, text, id, selectedDate));
    setDraft("");
    classifyTodo(text).then((category) => {
      if (category === DEFAULT_CATEGORY) return;
      setTodos((prev) =>
        prev.some((t) => t.id === id && t.category === DEFAULT_CATEGORY) ? setTodoCategory(prev, id, category) : prev
      );
    });
  };

  // 카테고리 태그를 누르면 다음 카테고리로 순환 (오늘·미래 화면)
  const handleCycleCategory = (id) => {
    if (!perms.canEditCategory) return;
    setTodos((prev) => {
      const target = prev.find((t) => t.id === id);
      return target ? setTodoCategory(prev, id, nextCategory(target.category)) : prev;
    });
  };

  // 어제 미달성이고 보호권이 있으면 "보호권 사용" 버튼
  const shieldAvailable =
    loaded && inventory !== null && protectedDays !== null && canUseShield(completionLog, protectedDays, inventory, todayKey);
  const handleUseShield = () => {
    if (!shieldAvailable) return;
    const result = applyShield({ inventory, protectedDays, completionLog }, todayKey);
    if (!result.used) return;
    setInventory(result.inventory);
    setProtectedDays(result.protectedDays);
    showToast("보호권 사용! 어제를 달성으로 인정했어요", true);
  };

  const ratios = categoryRatios(visibleTodos);

  const bestScoreText = bestScore == null ? "-" : String(bestScore);

  const renderRow = (todo) => (
    <TodoRow
      key={todo.id}
      todo={todo}
      perms={perms}
      todayKey={todayKey}
      lastDate={lastDate}
      onToggle={() => handleToggle(todo.id)}
      onRemove={() => handleRemove(todo.id)}
      onMove={(dateKey) => handleMove(todo.id, dateKey)}
      onCycleCategory={() => handleCycleCategory(todo.id)}
    />
  );

  return (
    <View style={s.screen}>

      <ScrollView contentContainerStyle={s.content}>
        {shieldAvailable && (
          <Frame>
            <View style={s.shieldRow}>
              <Image source={TILE.grass} style={s.shieldIcon} />
              <Text style={s.shieldText}>
                어제를 놓쳤어요.{"\n"}보호권({inventory.shields}개)으로 연속 달성을 지킬까요?
              </Text>
              <Pressable style={s.shieldButton} onPress={handleUseShield} accessibilityRole="button">
                <Text style={s.shieldButtonText}>보호권 사용</Text>
              </Pressable>
            </View>
          </Frame>
        )}
        {/* 오늘의 할 일 */}
        <Frame>
          <View style={s.titleRow}>
            <Text style={s.title}>{TITLES[viewMode]}</Text>
            <View style={s.dateBox}>
              <Pressable style={s.dateArrow} onPress={goPrevDate} accessibilityLabel="이전 날짜">
                <Text style={s.dateArrowText}>‹</Text>
              </Pressable>
              <Pressable onPress={goToday} disabled={isToday} accessibilityLabel="오늘로 이동">
                <Text style={s.dateText}>{formatDateLabel(selectedDate)}</Text>
              </Pressable>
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
                <Text style={s.emptyText}>{EMPTY_TEXTS[viewMode]}</Text>
              </View>
            )}
            {currentTodos.map(renderRow)}
            {overdueTodos.length > 0 && (
              <FoldHeader
                label={`밀린 할 일 ${overdueTodos.length}개`}
                open={overdueOpen}
                onPress={() => setOverdueOpen((v) => !v)}
              />
            )}
            {overdueOpen && overdueTodos.map(renderRow)}
            {doneTodos.length > 0 && (
              <FoldHeader label={`완료 ${doneTodos.length}개`} open={doneOpen} onPress={() => setDoneOpen((v) => !v)} />
            )}
            {doneOpen && doneTodos.map(renderRow)}
          </View>

          {perms.canAdd ? (
            <View style={s.inputRow}>
              <Text style={s.plus}>+</Text>
              <TextInput
                style={s.input}
                value={draft}
                onChangeText={setDraft}
                onSubmitEditing={handleAdd}
                placeholder={isToday ? "할 일을 추가하세요..." : `${formatDateLabel(selectedDate)}에 추가...`}
                placeholderTextColor={C.sub}
                returnKeyType="done"
              />
              <Pressable style={s.addButton} onPress={handleAdd} accessibilityLabel="할 일 추가">
                <Text style={s.addButtonText}>등록</Text>
              </Pressable>
            </View>
          ) : (
            <Text style={s.readOnlyNote}>{READ_ONLY_NOTES[viewMode]}</Text>
          )}
          {viewMode === "future" && <Text style={s.readOnlyNote}>미래 날짜는 그 날이 되면 체크할 수 있어요</Text>}
        </Frame>

        {/* 기록 요약 (아래 카드들을 묶어서 기본 접힘) */}
        <Pressable
          style={s.summaryToggle}
          onPress={() => setSummaryOpen((v) => !v)}
          accessibilityRole="button"
          accessibilityState={{ expanded: summaryOpen }}
          accessibilityLabel="기록 요약"
        >
          <Text style={s.summaryToggleText}>기록 요약 {summaryOpen ? "▾" : "▸"}</Text>
        </Pressable>
        {summaryOpen && (
          <>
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
              <WeekStrip days={last7Days} todayKey={todayKey} />
    
              <Text style={[s.cardTitle, s.sectionGap]}>카테고리 비율</Text>
              <View style={s.ratioTrack}>
                {ratios.length === 0 ? (
                  <View style={s.ratioEmpty} />
                ) : (
                  ratios.map((r) => (
                    <View key={r.category} style={{ flex: r.count, backgroundColor: categoryColors[r.category] }} />
                  ))
                )}
              </View>
              <View style={s.legendRow}>
                {ratios.length === 0 ? (
                  <Text style={s.legendText}>할 일을 추가하면 비율이 보여요</Text>
                ) : (
                  ratios.map((r) => (
                    <View key={r.category} style={s.legendItem}>
                      <View style={[s.legendDot, { backgroundColor: categoryColors[r.category] }]} />
                      <Text style={s.legendText}>
                        {r.category} {Math.round(r.ratio * 100)}%
                      </Text>
                    </View>
                  ))
                )}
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
          </>
        )}
      </ScrollView>

      {toast && (
        <Animated.View
          key={toast.key}
          entering={FadeInDown.duration(180)}
          exiting={FadeOut.duration(200)}
          style={[s.toast, toast.good && s.toastGood]}
          pointerEvents="none"
        >
          {toast.good && <Image source={TILE.gold} style={s.toastIcon} />}
          <Text style={[s.toastText, toast.good && s.toastTextGood]}>{toast.text}</Text>
        </Animated.View>
      )}
    </View>
  );
}

const TITLES = {
  today: "오늘의 할 일",
  future: "예정된 할 일",
  yesterday: "어제 할 일",
  past: "지난 할 일",
};

const EMPTY_TEXTS = {
  today: "아직 할 일이 없어요.\n아래에 추가해서 오늘의 블럭을 모아 보세요!",
  future: "이 날 예정된 할 일이 없어요.\n미리 추가해 둘 수 있어요.",
  yesterday: "어제는 할 일이 없었어요.",
  past: "이 날은 할 일이 없었어요.",
};

const READ_ONLY_NOTES = {
  yesterday: "어제 할 일은 체크만 할 수 있어요 (연속 달성 O · 골드 X)",
  past: "지난 날짜는 보기만 할 수 있어요",
};

/* ---------- 작은 컴포넌트들 ---------- */

// 접고 펴는 묶음 제목 ("밀린 할 일 n개 ▸")
function FoldHeader({ label, open, onPress }) {
  return (
    <Pressable
      style={s.foldHeader}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ expanded: open }}
      accessibilityLabel={label}
    >
      <Text style={s.foldHeaderText}>
        {label} {open ? "▾" : "▸"}
      </Text>
    </Pressable>
  );
}

const DUE_COLORS = { today: C.green, future: C.sub, overdue: C.orange };

function TodoRow({ todo, perms, todayKey, lastDate, onToggle, onRemove, onMove, onCycleCategory }) {
  const due = dueInfo(todo, todayKey);
  const canMove = perms.canMove && !todo.done;
  // 날짜 변경 중이면 고르고 있는 날짜, 아니면 null
  const [pickDate, setPickDate] = useState(null);
  const openPicker = () => setPickDate(initialPickDate(todo, todayKey));
  // 지금 예정일과 같으면 옮길 수 없음 (버튼을 흐리게 표시)
  const confirmDisabled = pickDate === todo.date;
  const confirmMove = () => {
    onMove(pickDate);
    setPickDate(null);
  };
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
    <View style={s.rowWrap}>
    <View style={s.row}>
      <Animated.View style={checkStyle}>
        <Pressable
          onPress={handlePress}
          disabled={!perms.canCheck}
          style={[s.check, todo.done && s.checkDone, !perms.canCheck && !todo.done && s.checkLocked]}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: todo.done, disabled: !perms.canCheck }}
          accessibilityLabel={todo.text}
          hitSlop={8}
        >
          {todo.done && <Text style={s.checkMark}>✓</Text>}
        </Pressable>
      </Animated.View>
      {/* 텍스트 · 카테고리 태그 · D-day를 한 줄에 */}
      <Text style={[s.rowText, s.flex1, todo.done && s.rowTextDone]} numberOfLines={2} ellipsizeMode="tail">
        {todo.text}
      </Text>
      <Pressable
        onPress={onCycleCategory}
        disabled={!perms.canEditCategory}
        style={[s.tag, { borderColor: categoryColors[todo.category] }]}
        accessibilityRole="button"
        accessibilityLabel={`카테고리 ${todo.category}${perms.canEditCategory ? ", 눌러서 변경" : ""}`}
        hitSlop={6}
      >
        <Text style={[s.tagText, { color: categoryColors[todo.category] }]}>{todo.category}</Text>
      </Pressable>
      {due && <Text style={[s.rowMeta, { color: DUE_COLORS[due.kind] }]}>{due.label}</Text>}
      {todo.done && <Image source={TILE.gold} style={s.rowReward} />}
      {canMove && (
        <Pressable
          onPress={() => (pickDate ? setPickDate(null) : openPicker())}
          style={[s.smallButton, pickDate && s.smallButtonOn]}
          accessibilityRole="button"
          accessibilityLabel={`${todo.text} 날짜 변경`}
          hitSlop={6}
        >
          <Text style={s.smallButtonText}>날짜</Text>
        </Pressable>
      )}
      {perms.canRemove && (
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
    {pickDate && (
      <View style={s.pickRow}>
        <Pressable
          style={s.dateArrow}
          onPress={() => setPickDate((d) => addDays(d, -1))}
          disabled={pickDate <= todayKey}
          accessibilityLabel="하루 앞으로"
        >
          <Text style={[s.dateArrowText, pickDate <= todayKey && s.dateArrowDisabled]}>‹</Text>
        </Pressable>
        <Text style={s.pickText}>{formatDateLabel(pickDate)}</Text>
        <Pressable
          style={s.dateArrow}
          onPress={() => setPickDate((d) => addDays(d, 1))}
          disabled={pickDate >= lastDate}
          accessibilityLabel="하루 뒤로"
        >
          <Text style={[s.dateArrowText, pickDate >= lastDate && s.dateArrowDisabled]}>›</Text>
        </Pressable>
        <Pressable
          style={[s.smallButton, s.pickConfirm, confirmDisabled && s.dateArrowDisabled]}
          onPress={confirmMove}
          disabled={confirmDisabled}
          accessibilityRole="button"
          accessibilityState={{ disabled: confirmDisabled }}
        >
          <Text style={[s.smallButtonText, s.pickConfirmText]}>이동</Text>
        </Pressable>
        <Pressable style={s.smallButton} onPress={() => setPickDate(null)} accessibilityRole="button">
          <Text style={s.smallButtonText}>취소</Text>
        </Pressable>
      </View>
    )}
    </View>
  );
}

/* ---------- 스타일 ---------- */

const s = StyleSheet.create({
  screen: { flex: 1, width: "100%", maxWidth: 480, alignSelf: "center", backgroundColor: C.bg },
  flex1: { flex: 1 },

  content: { padding: 16, gap: 18, paddingBottom: 24 },

  titleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
  title: { fontSize: 22, fontWeight: "900", color: C.text },
  dateBox: { flexDirection: "row", alignItems: "center", borderWidth: 3, borderColor: C.line, backgroundColor: C.inset },
  dateArrow: { width: 32, height: 36, alignItems: "center", justifyContent: "center" },
  dateArrowText: { fontSize: 20, color: C.sub },
  dateArrowDisabled: { opacity: 0.3 },
  dateText: { fontSize: 13, fontWeight: "700", color: C.text },
  readOnlyNote: { marginTop: 12, fontSize: 13, color: C.sub, textAlign: "center" },

  list: { gap: 6 },
  shieldRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  shieldIcon: { width: 28, height: 28 },
  shieldText: { flex: 1, fontSize: 13, color: C.text, lineHeight: 19 },
  shieldButton: {
    height: 40,
    paddingHorizontal: 12,
    backgroundColor: C.green,
    borderWidth: 3,
    borderColor: C.greenDark,
    justifyContent: "center",
  },
  shieldButtonText: { fontSize: 14, fontWeight: "900", color: C.white },
  toast: {
    position: "absolute",
    top: 12,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: C.inset,
    borderWidth: 3,
    borderColor: C.line,
    zIndex: 10,
  },
  toastGood: { borderColor: C.gold, backgroundColor: C.headerBg },
  toastIcon: { width: 20, height: 20 },
  toastText: { fontSize: 13, fontWeight: "700", color: C.sub },
  toastTextGood: { fontSize: 18, fontWeight: "900", color: C.gold },
  rowWrap: { gap: 0 },
  foldHeader: { paddingVertical: 6, paddingHorizontal: 4 },
  foldHeaderText: { fontSize: 13, fontWeight: "900", color: C.sub },
  summaryToggle: {
    height: 40,
    justifyContent: "center",
    paddingHorizontal: 12,
    backgroundColor: C.woodMid,
    borderWidth: 3,
    borderColor: C.woodDark,
  },
  summaryToggleText: { fontSize: 15, fontWeight: "900", color: C.text },
  checkLocked: { opacity: 0.35, borderStyle: "dashed" },
  smallButton: {
    height: 22,
    paddingHorizontal: 5,
    backgroundColor: C.inset,
    borderWidth: 2,
    borderColor: C.line,
    alignItems: "center",
    justifyContent: "center",
  },
  smallButtonOn: { borderColor: C.gold },
  smallButtonText: { fontSize: 11, fontWeight: "900", color: C.sub },
  pickRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 6,
    backgroundColor: C.panel,
    borderWidth: 2,
    borderTopWidth: 0,
    borderColor: C.woodMid,
  },
  pickText: { flex: 1, fontSize: 13, fontWeight: "700", color: C.text, textAlign: "center" },
  pickConfirm: { backgroundColor: C.gold, borderColor: C.woodDark },
  pickConfirmText: { color: C.textDark },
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
    gap: 6,
    paddingVertical: 5,
    paddingHorizontal: 8,
    backgroundColor: C.inset,
    borderWidth: 2,
    borderColor: C.woodMid,
  },
  check: {
    width: 22,
    height: 22,
    borderWidth: 3,
    borderColor: C.text,
    alignItems: "center",
    justifyContent: "center",
  },
  checkDone: { backgroundColor: C.green, borderColor: C.greenDark },
  checkMark: { fontSize: 13, fontWeight: "900", color: C.white },
  rowText: { fontSize: 14, fontWeight: "700", color: C.text },
  rowTextDone: { color: C.sub, textDecorationLine: "line-through" },
  rowMeta: { fontSize: 11, color: C.sub },
  tag: { paddingHorizontal: 4, borderWidth: 2, backgroundColor: C.panel },
  tagText: { fontSize: 10, fontWeight: "900" },
  rowReward: { width: 18, height: 18 },
  removeButton: {
    width: 22,
    height: 22,
    backgroundColor: C.inset,
    borderWidth: 2,
    borderColor: C.line,
    alignItems: "center",
    justifyContent: "center",
  },
  removeButtonText: { fontSize: 12, fontWeight: "900", color: C.sub },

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

  ratioTrack: {
    flexDirection: "row",
    height: 20,
    marginTop: 10,
    borderWidth: 3,
    borderColor: C.line,
    backgroundColor: C.inset,
    overflow: "hidden",
  },
  ratioEmpty: { flex: 1 },
  legendRow: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 8 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  legendDot: { width: 10, height: 10 },
  legendText: { fontSize: 12, color: C.sub },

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
  statDivider: { width: 2, height: 40, backgroundColor: C.line },
});
