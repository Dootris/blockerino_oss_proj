// src/features/todo/components/TodoPage.jsx
// Todo 화면 (최상위 RootScreenType.TODO): 로비와 같은 캔버스 + 가운데 큰 패널 하나
// - 캔버스 처리는 LobbyStage. 상태바·사이드바는 없고, 방 배경은 어둡게 깔아 패널 가장자리에만 보인다
// - 패널 맨 윗줄(TodoHeader): 홈 아이콘 → 로비 / 탭 3개 / 설정 아이콘 → 설정 오버레이
// - 패널 안 내용은 TodoScale로 1.25배 크기 (모달은 원래 크기)
// - 데이터는 src/state/useTodos.js 하나 (할 일·캘린더·트래킹 공통). 여기서는 탭 전환과 메뉴·모달·안내만
// - 골드는 기존처럼 지급하지만(상점 유지) 이 화면에는 표시하지 않는다
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { useAtomValue } from "jotai";
import { useRootScreen } from "@/src/features/state/useAppState";
import { useLobbyNavigation } from "@/src/state/useLobby";
import { useTodoActions, useTodoEventLog, useTodos, useTodosReady } from "@/src/state/useTodos";
import { completionLogAtom, protectedDaysAtom, useGameLink } from "@/src/state/useGameLink";
import { inventoryAtom } from "@/src/state/useWallet";
import { canUseShield } from "@/src/features/shop/domain/items";
import { formatShortDateLabel, toDateKey } from "@/src/shared/utils/date";
import LobbyStage from "@/src/features/lobby/components/LobbyStage";
import LobbyToast, { useLobbyToast } from "@/src/features/lobby/components/LobbyToast";
import { PANEL_SCALE, TODO_LAYOUT, TodoTab } from "../domain/layout";
import CalendarTab from "./CalendarTab";
import RowMenu from "./RowMenu";
import TaskModal from "./TaskModal";
import TaskTab from "./TaskTab";
import TodoBackdrop from "./TodoBackdrop";
import TodoHeader from "./TodoHeader";
import TrackingTab from "./TrackingTab";
import { Panel, TodoScale } from "./TodoUi";

const EMPTY = [];

export default function TodoPage() {
  const { goLobby } = useRootScreen();
  const { openSettings } = useLobbyNavigation();
  const [ toast, showToast ] = useLobbyToast();
  const [ tab, setTab ] = useState(TodoTab.TASKS);
  // ⋯ 메뉴: { todo, perms } | null
  const [ menu, setMenu ] = useState(null);
  // 추가·수정 모달: { mode: "add" | "edit" | "date", todo, initialDate, canRemove } | null
  const [ modal, setModal ] = useState(null);

  const todayKey = toDateKey(Date.now());
  const todos = useTodos();
  const eventLog = useTodoEventLog();
  const ready = useTodosReady();
  const actions = useTodoActions();
  const completionLog = useAtomValue(completionLogAtom);
  const inventory = useAtomValue(inventoryAtom);
  const protectedDays = useAtomValue(protectedDaysAtom);
  const { currentStreak, bestStreak } = useGameLink();

  const list = todos ?? EMPTY;
  const events = eventLog?.events ?? EMPTY;

  // 체크/해제. 완료하면 짧은 안내 (골드 문구는 쓰지 않음)
  const handleToggle = (todo, viewDate) => {
    const result = actions.toggle(todo.id, viewDate);
    if (!result || !result.completed) return;
    const doneKey = toDateKey(result.completedAt);
    if (doneKey === todayKey) showToast(`완료! 오늘 ${result.completionLog[todayKey] ?? 1}개 해냈어요`);
    else showToast("어제 완료로 기록했어요 (연속 달성 반영)");
  };

  const handleAdd = (text, dateKey) => {
    if (actions.add(text, dateKey)) showToast(dateKey === todayKey ? "할 일을 추가했어요" : `${formatShortDateLabel(dateKey)}에 추가했어요`);
  };

  const handleMoveToToday = (todo) => {
    actions.moveToToday(todo.id);
    setMenu(null);
  };

  const handleRemove = (todo) => {
    actions.remove(todo.id);
    setMenu(null);
    setModal(null);
    showToast("삭제했어요");
  };

  const openAdd = (dateKey) => setModal({ mode: "add", todo: null, initialDate: dateKey, canRemove: false });
  const openEdit = (mode) => {
    setModal({ mode, todo: menu.todo, initialDate: null, canRemove: menu.perms.canRemove });
    setMenu(null);
  };

  // 모달 저장: 추가면 add(카테고리가 미분류면 AI 분류), 수정이면 update(완료 상태·기록은 그대로)
  const handleSave = (values) => {
    const { text, date, ...fields } = values;
    if (modal.mode === "add") {
      if (!actions.add(text, date, fields)) return;
      showToast(date === todayKey ? "할 일을 추가했어요" : `${formatShortDateLabel(date)}에 추가했어요`);
    } else {
      const changed = actions.update(modal.todo.id, { text, date, ...fields });
      if (changed && date !== modal.todo.date) showToast(`${formatShortDateLabel(date)}로 옮겼어요`);
      else if (changed) showToast("저장했어요");
    }
    setModal(null);
  };

  const shieldAvailable =
    ready && inventory != null && protectedDays != null && canUseShield(completionLog, protectedDays, inventory, todayKey);
  const shield = {
    available: shieldAvailable,
    shields: inventory?.shields ?? 0,
    onUse: () => {
      if (actions.spendShield()) showToast("보호권 사용! 어제를 달성으로 인정했어요");
    },
  };

  const isOverdue = (todo) => !todo.done && todo.date != null && todo.date < todayKey;

  return (
    <LobbyStage overlay={() => <LobbyToast toast={toast} />}>
      <TodoBackdrop />

      <Panel box={TODO_LAYOUT.panel}>
        <TodoHeader tab={tab} onChangeTab={setTab} onHome={goLobby} onSettings={openSettings} />
        <TodoScale scale={PANEL_SCALE}>
          <View style={s.content}>
            {tab === TodoTab.TASKS && (
              <TaskTab
                todos={list}
                events={events}
                todayKey={todayKey}
                ready={ready}
                shield={shield}
                onToggle={handleToggle}
                onMore={(todo, access) => setMenu({ todo, perms: access.perms })}
                onAdd={handleAdd}
                onOpenAdd={openAdd}
                onMoveToToday={(todo) => actions.moveToToday(todo.id)}
                onMoveAllToToday={actions.moveAllOverdue}
              />
            )}
            {tab === TodoTab.CALENDAR && (
              <CalendarTab
                todos={list}
                todayKey={todayKey}
                ready={ready}
                onToggle={handleToggle}
                onMore={(todo, access) => setMenu({ todo, perms: access.perms })}
                onAdd={handleAdd}
                onOpenAdd={openAdd}
                onMoveToToday={(todo) => actions.moveToToday(todo.id)}
                onMoveAllToToday={actions.moveAllOverdue}
              />
            )}
            {tab === TodoTab.TRACKING && (
              <TrackingTab
                todos={list}
                eventLog={eventLog}
                completionLog={completionLog}
                streak={{ currentStreak, bestStreak }}
                todayKey={todayKey}
              />
            )}
          </View>
        </TodoScale>
      </Panel>

      {menu && (
        <RowMenu
          todo={menu.todo}
          perms={menu.perms}
          isOverdue={isOverdue(menu.todo)}
          onEdit={() => openEdit("edit")}
          onEditDate={() => openEdit("date")}
          onMoveToToday={() => handleMoveToToday(menu.todo)}
          onRemove={() => handleRemove(menu.todo)}
          onClose={() => setMenu(null)}
        />
      )}

      {modal && (
        <TaskModal
          key={modal.todo?.id ?? "new"}
          mode={modal.mode}
          todo={modal.todo}
          initialDate={modal.initialDate}
          todayKey={todayKey}
          canRemove={modal.canRemove}
          onSave={handleSave}
          onRemove={() => handleRemove(modal.todo)}
          onClose={() => setModal(null)}
        />
      )}
    </LobbyStage>
  );
}

const s = StyleSheet.create({
  content: { flex: 1, padding: TODO_LAYOUT.contentPadding },
});
