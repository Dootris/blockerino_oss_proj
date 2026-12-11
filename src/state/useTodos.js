// src/state/useTodos.js
// 투두 공유 상태 (jotai). 할 일·캘린더·트래킹 탭이 모두 이 하나의 원본(TODOS)을 쓴다
// - todosAtom: 투두 목록. 처음 구독될 때 불러오고(normalizeTodos 마이그레이션), 쓰면 바로 저장
// - todoEventLogAtom: 완료 이벤트 { events, since }. 처음 불러올 때 TODO_EVENTS가 없으면 시드한다
// - 완료 기록(completionLogAtom, 연속 달성용)·골드(earnLogAtom)·보호권은 기존 atom을 같이 갱신한다
// - 바꾸는 일은 모두 아래 action atom(useTodoActions)으로: 여러 atom을 한 번에 최신 값으로 계산한다
// - 불러오기가 끝나기 전(useTodosReady() === false)에는 모든 변경을 무시한다
import { atom, useAtomValue, useSetAtom } from "jotai";
import {
  loadTodoEvents,
  loadTodoEventsSince,
  loadTodos,
  saveCompletionLog,
  saveTodoEvents,
  saveTodoEventsSince,
  saveTodos,
} from "@/src/infrastructure/todoStorage";
import { classifyTodo } from "@/src/features/infrastructure/todoApi";
import {
  addTodo,
  dateViewMode,
  isSchedulableDate,
  moveOverdueToToday,
  moveTodoDate,
  normalizeTodos,
  removeTodo,
  setTodoCategory,
  updateTodo,
  viewPermissions,
} from "@/src/features/todo/domain/todo";
import { DEFAULT_CATEGORY } from "@/src/features/todo/domain/category";
import { normalizeEventLog, seedCompletionEvents } from "@/src/features/todo/domain/events";
import { applyToggle } from "@/src/features/todo/domain/toggle";
import { applyShield } from "@/src/features/shop/domain/items";
import { toDateKey } from "@/src/shared/utils/date";
import { persistedAtom } from "./persistedAtom";
import { completionLogAtom, protectedDaysAtom } from "./useGameLink";
import { earnLogAtom, inventoryAtom } from "./useWallet";
import { rewardAtom } from "./useRewards";
import { canGetTodoReward, giveTodoReward } from "@/src/features/game/domain/todoReward";

const todayKeyNow = () => toDateKey(Date.now());

export const todosAtom = persistedAtom(
  loadTodos,
  (raw) => normalizeTodos(Array.isArray(raw) ? raw : [], todayKeyNow()),
  saveTodos,
  "투두"
);

// TODO_EVENTS가 아직 없으면(처음 실행) 지금 완료 상태인 투두로 시드하고, 오늘을 기록 시작일로 저장
async function loadEventLogWithSeed() {
  const [ events, since ] = await Promise.all([loadTodoEvents(), loadTodoEventsSince()]);
  if (events != null) return { events, since };
  const todos = normalizeTodos(await loadTodos(), todayKeyNow());
  const seeded = seedCompletionEvents(todos);
  const sinceKey = todayKeyNow();
  await saveTodoEvents(seeded);
  await saveTodoEventsSince(sinceKey);
  return { events: seeded, since: sinceKey };
}

export const todoEventLogAtom = persistedAtom(
  loadEventLogWithSeed,
  normalizeEventLog,
  (log) => saveTodoEvents(log.events),
  "완료 이벤트"
);

// 투두·이벤트·완료 기록·골드 기록을 모두 불러왔는지
export const todosReadyAtom = atom(
  (get) =>
    get(todosAtom) != null &&
    get(todoEventLogAtom) != null &&
    get(completionLogAtom) != null &&
    get(earnLogAtom) != null &&
    get(rewardAtom) != null
);

function setCompletionLog(set, log) {
  set(completionLogAtom, log);
  saveCompletionLog(log).catch((e) => console.warn("완료 기록 저장 실패", e));
}

// 체크/해제. viewDate: 체크한 화면의 날짜 (어제 화면이면 어제 완료로 기록)
// 반환: applyToggle 결과 (권한이 없거나 불러오기 전이면 null)
const toggleTodoAtom = atom(null, (get, set, { id, viewDate }) => {
  if (!get(todosReadyAtom)) return null;
  const now = Date.now();
  const todayKey = toDateKey(now);
  if (!viewPermissions(dateViewMode(viewDate, todayKey)).canCheck) return null;
  const earnLog = get(earnLogAtom);
  const todoBefore = get(todosAtom).find((t) => t.id === id);
  const result = applyToggle(
    { todos: get(todosAtom), completionLog: get(completionLogAtom), earnLog, eventLog: get(todoEventLogAtom) },
    id,
    viewDate,
    todayKey,
    now
  );

    const rewards = get(rewardAtom);
  result.rewardGiven = false;
  if (todoBefore != null && canGetTodoReward(todoBefore, rewards.log, result.completedAt, todayKey)) {
    result.todos = result.todos.map((t) => (t.id === id ? { ...t, blockRewarded: true } : t));
    set(rewardAtom, giveTodoReward(rewards, todayKey));
    result.rewardGiven = true;
  }

  if (!result) return null;
  set(todosAtom, result.todos);
  setCompletionLog(set, result.completionLog);
  if (result.earnLog !== earnLog) set(earnLogAtom, result.earnLog);
  set(todoEventLogAtom, result.eventLog);
  return result;
});

// 추가. 반환: 새 id (추가하지 못했으면 null)
const addTodoAtom = atom(null, (get, set, { text, date, fields = {} }) => {
  if (!get(todosReadyAtom)) return null;
  const todos = get(todosAtom);
  if (!text || !text.trim() || !isSchedulableDate(date, todayKeyNow())) return null;
  // id = 만든 시각. 같은 ms에 두 번 추가해도 겹치지 않게
  let n = Date.now();
  while (todos.some((t) => t.id === String(n))) n++;
  const id = String(n);
  set(todosAtom, addTodo(todos, text, id, date, fields));
  return id;
});

// 수정. 반환: 바뀌었는지
const updateTodoAtom = atom(null, (get, set, { id, patch }) => {
  if (!get(todosReadyAtom)) return false;
  const todos = get(todosAtom);
  const next = updateTodo(todos, id, patch, todayKeyNow());
  if (next === todos) return false;
  set(todosAtom, next);
  return true;
});

// 삭제 (완료 기록·이벤트는 그대로 남는다)
const removeTodoAtom = atom(null, (get, set, id) => {
  if (!get(todosReadyAtom)) return;
  set(todosAtom, (prev) => removeTodo(prev, id));
});

// 밀린 할 일 하나 / 전부를 오늘로
const moveToTodayAtom = atom(null, (get, set, id) => {
  if (!get(todosReadyAtom)) return;
  const todayKey = todayKeyNow();
  set(todosAtom, (prev) => moveTodoDate(prev, id, todayKey, todayKey));
});

const moveAllOverdueAtom = atom(null, (get, set) => {
  if (!get(todosReadyAtom)) return;
  const todayKey = todayKeyNow();
  set(todosAtom, (prev) => moveOverdueToToday(prev, todayKey));
});

// 분류 결과가 오면 카테고리 채우기 (그 사이 사용자가 바꿨으면 덮어쓰지 않음)
const fillCategoryAtom = atom(null, (get, set, { id, category }) => {
  if (category === DEFAULT_CATEGORY || get(todosAtom) == null) return;
  set(todosAtom, (prev) =>
    prev.some((t) => t.id === id && t.category === DEFAULT_CATEGORY) ? setTodoCategory(prev, id, category) : prev
  );
});

// 보호권 사용 (규칙은 shop/domain/items.js). 반환: 썼는지
const spendShieldAtom = atom(null, (get, set) => {
  const inventory = get(inventoryAtom);
  const protectedDays = get(protectedDaysAtom);
  const completionLog = get(completionLogAtom);
  if (inventory == null || protectedDays == null || completionLog == null) return false;
  const result = applyShield({ inventory, protectedDays, completionLog }, todayKeyNow());
  if (!result.used) return false;
  set(inventoryAtom, result.inventory);
  set(protectedDaysAtom, result.protectedDays);
  return true;
});

// 투두 목록 (불러오기 전에는 null)
export function useTodos() {
  return useAtomValue(todosAtom);
}

// 이벤트 기록 { events, since } (불러오기 전에는 null)
export function useTodoEventLog() {
  return useAtomValue(todoEventLogAtom);
}

export function useTodosReady() {
  return useAtomValue(todosReadyAtom);
}

export function useTodoActions() {
  const toggle = useSetAtom(toggleTodoAtom);
  const addRaw = useSetAtom(addTodoAtom);
  const update = useSetAtom(updateTodoAtom);
  const remove = useSetAtom(removeTodoAtom);
  const moveToToday = useSetAtom(moveToTodayAtom);
  const moveAllOverdue = useSetAtom(moveAllOverdueAtom);
  const fillCategory = useSetAtom(fillCategoryAtom);
  const spendShield = useSetAtom(spendShieldAtom);

  // 추가: 카테고리를 고르지 않았으면(미분류) 기존처럼 AI(또는 키워드) 분류 결과로 채운다
  const add = (text, date, fields = {}) => {
    const id = addRaw({ text, date, fields });
    if (id && (fields.category ?? DEFAULT_CATEGORY) === DEFAULT_CATEGORY) {
      classifyTodo(text.trim()).then((category) => fillCategory({ id, category }));
    }
    return id;
  };

  return {
    toggle: (id, viewDate) => toggle({ id, viewDate }),
    add,
    update: (id, patch) => update({ id, patch }),
    remove,
    moveToToday,
    moveAllOverdue,
    spendShield,
  };
}
