// src/features/todo/components/TaskTab.jsx
// 할 일 탭: 왼쪽 카드 3장(날짜 · 진행도 · 완료 보상) + 오른쪽 목록(필터 · 추가 · 빠른 추가 · 목록)
// - 필터 "오늘"은 보고 있는 날짜의 목록 (날짜 카드로 이동). 날짜 규칙은 기존 그대로
//   오늘: 전부 / 미래: 체크 불가 / 어제: 체크만 / 그 전: 보기 전용
// - 예정·완료·전체는 날짜와 상관없는 목록. 권한은 할 일이 속한 날짜 기준 (domain/list.js todoAccess)
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { todoColors as T } from "@/src/shared/utils/Color";
import { addDays } from "@/src/shared/utils/date";
import PixelImageButton from "@/src/features/lobby/components/PixelImageButton";
import { TODO_ASSETS } from "../assets";
import { TASK_FILTERS, TaskFilter, dayProgress, dayTodos, filteredTodos, todoAccess } from "../domain/list";
import { dateViewMode, lastSchedulableDate, viewPermissions } from "../domain/todo";
import { sizeCountsOn } from "../domain/stats";
import { PANEL_FONT as FONT, px } from "../domain/layout";
import QuickAdd from "./QuickAdd";
import TaskList from "./TaskList";
import { DateCard, ProgressCard, RewardCard, SIDE_CARD } from "./TaskSideCards";
import { Btn, panelUi as ui } from "./TodoUi";

const EMPTY_TEXTS = {
  today: "아직 할 일이 없어요.\n위에 입력해서 추가해 보세요!",
  future: "이 날 예정된 할 일이 없어요.\n미리 추가해 둘 수 있어요.",
  yesterday: "어제는 할 일이 없었어요.",
  past: "이 날은 할 일이 없었어요.",
  [TaskFilter.UPCOMING]: "예정된 할 일이 없어요.",
  [TaskFilter.DONE]: "완료한 할 일이 없어요.",
  [TaskFilter.ALL]: "할 일이 없어요.",
};

const READ_ONLY_NOTES = {
  yesterday: "어제 할 일은 체크만 할 수 있어요 (연속 달성에 반영)",
  past: "지난 날짜는 보기만 할 수 있어요",
};

export default function TaskTab({
  todos,
  events,
  todayKey,
  ready,
  shield,
  onToggle,
  onMore,
  onAdd,
  onOpenAdd,
  onMoveToToday,
  onMoveAllToToday,
}) {
  const [ filter, setFilter ] = useState(TaskFilter.TODAY);
  const [ selectedDate, setSelectedDate ] = useState(todayKey);
  const viewMode = dateViewMode(selectedDate, todayKey);
  const dayPerms = viewPermissions(viewMode);
  const lastDate = lastSchedulableDate(todayKey);
  const isDayFilter = filter === TaskFilter.TODAY;

  // 날짜를 옮기면 오늘 필터로
  const goDate = (key) => {
    setSelectedDate(key);
    setFilter(TaskFilter.TODAY);
  };

  const day = dayTodos(todos, selectedDate, todayKey);
  const list = isDayFilter ? day.list : filteredTodos(todos, filter, todayKey);
  const overdue = isDayFilter ? day.overdue : [];
  const progress = dayProgress(todos, selectedDate, todayKey);
  const dayAccess = () => ({ viewDate: selectedDate, perms: dayPerms });
  // 밀린 할 일은 오늘 화면 권한 그대로 (기존 동작)
  const access = isDayFilter ? dayAccess : (todo) => todoAccess(todo, todayKey);
  // 빠른 추가: 오늘 필터면 보는 날짜, 그 밖이면 오늘
  const addDate = isDayFilter ? selectedDate : todayKey;
  const canAdd = ready && (isDayFilter ? dayPerms.canAdd : true);

  const shieldNotice = shield.available && (
    <View style={s.notice}>
      <Text style={[ui.text, s.noticeText]}>
        어제를 놓쳤어요. 보호권({shield.shields}개)으로 연속 달성을 지킬까요?
      </Text>
      <Btn label="보호권 사용" tone="primary" onPress={shield.onUse} />
    </View>
  );

  return (
    <View style={s.root}>
      <View style={s.left}>
        <DateCard
          dateKey={selectedDate}
          viewMode={viewMode}
          onPrev={() => goDate(addDays(selectedDate, -1))}
          onNext={() => goDate(addDays(selectedDate, 1))}
          onToday={() => goDate(todayKey)}
          nextDisabled={selectedDate >= lastDate}
        />
        <ProgressCard done={progress.done} total={progress.total} isToday={viewMode === "today"} />
        <RewardCard sizes={sizeCountsOn(events, todayKey)} />
      </View>

      <View style={s.right}>
        <View style={s.header}>
          <View style={s.filters} accessibilityRole="tablist">
            {TASK_FILTERS.map((f) => (
              <View key={f.key} style={s.filterBox}>
                <PixelImageButton
                  source={f.key === filter ? TODO_ASSETS.tabActive : TODO_ASSETS.tabNormal}
                  box={{ x: 0, y: 0, width: FILTER_W, height: FILTER_H }}
                  label={f.label}
                  tone={f.key === filter ? "dark" : "light"}
                  inner={{ fontSize: FONT.body }}
                  onPress={() => setFilter(f.key)}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: f.key === filter }}
                />
              </View>
            ))}
          </View>
          {onOpenAdd && (
            <View style={s.addBox}>
              <PixelImageButton
                source={TODO_ASSETS.addButton}
                box={{ x: 0, y: 0, width: ADD_W, height: ADD_H }}
                label="+ 할 일 추가"
                inner={{ fontSize: FONT.body }}
                dimmed={!canAdd}
                onPress={() => canAdd && onOpenAdd(addDate)}
                accessibilityLabel="할 일 추가"
              />
            </View>
          )}
        </View>

        {canAdd ? (
          <QuickAdd dateKey={addDate} onAdd={onAdd} />
        ) : (
          <Text style={[ui.small, s.readOnly]}>{READ_ONLY_NOTES[viewMode] ?? "불러오는 중..."}</Text>
        )}

        <TaskList
          todos={list}
          overdue={overdue}
          todayKey={todayKey}
          access={access}
          showDate={!isDayFilter}
          emptyText={EMPTY_TEXTS[isDayFilter ? viewMode : filter]}
          top={shieldNotice}
          onToggle={onToggle}
          onMore={onMore}
          onMoveToToday={onMoveToToday}
          onMoveAllToToday={onMoveAllToToday}
        />
      </View>
    </View>
  );
}

// 탭 그림 160×48 비율 그대로
const FILTER_W = px(133);
const FILTER_H = px(40);
// btn_add 460×100 비율 그대로
const ADD_W = px(248);
const ADD_H = px(54);

const s = StyleSheet.create({
  root: { flex: 1, flexDirection: "row", gap: px(22) },
  left: { width: SIDE_CARD.width, gap: SIDE_CARD.gap },
  right: { flex: 1, gap: px(12) },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  filters: { flexDirection: "row", gap: px(6) },
  filterBox: { width: FILTER_W, height: FILTER_H },
  addBox: { width: ADD_W, height: ADD_H },
  readOnly: { minHeight: px(54), textAlignVertical: "center", paddingTop: px(14), textAlign: "center" },
  notice: {
    flexDirection: "row",
    alignItems: "center",
    gap: px(12),
    padding: px(12),
    backgroundColor: T.accentLight,
    borderWidth: 3,
    borderColor: T.accent,
  },
  noticeText: { flex: 1 },
});
