// src/features/todo/components/TaskRow.jsx
// 할 일 한 줄: 체크박스 · 제목 · 카테고리 · ★(우선순위 높음) · 마감/날짜 표시 · 규모 태그 · ⋯ 메뉴
// - 줄은 View로 그린다 (task_row.png는 폭이 바뀌면 모서리가 늘어나서 쓰지 않음)
// - 완료로 바뀔 때 체크박스 튕김 + (웹 제외) 햅틱 (기존 TodoScreen 동작)
// - compact: 좁은 목록(캘린더 오른쪽)용. 카테고리·마감 글자를 숨긴다
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { categoryColors, todoColors as T } from "@/src/shared/utils/Color";
import PixelImage from "@/src/features/lobby/components/PixelImage";
import { formatShortDateLabel, toDateKey } from "@/src/shared/utils/date";
import { TODO_ASSETS } from "../assets";
import { Priority } from "../domain/fields";
import { deadlineInfo } from "../domain/list";
import { dueInfo } from "../domain/todo";
import { PANEL_FONT as FONT, px } from "../domain/layout";
import { IconButton } from "./TodoUi";

const DEADLINE_COLORS = { future: T.inkSub, today: T.today, overdue: T.danger };

// showDate: 예정일(미완료) 또는 완료한 날(완료)을 같이 보여줄지 (오늘 필터 밖)
export function TaskRow({ todo, todayKey, perms, compact = false, showDate = false, onToggle, onMore, right }) {
  const scale = useSharedValue(1);
  const checkStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const canCheck = perms.canCheck;
  const deadline = deadlineInfo(todo, todayKey);
  const overdue = todo.overdue ? dueInfo(todo, todayKey) : null;
  const canMore = perms.canRemove || perms.canEditCategory || perms.canMove;

  const handleCheck = () => {
    if (!canCheck) return;
    if (!todo.done) {
      scale.value = withSequence(withTiming(1.3, { duration: 110 }), withTiming(1, { duration: 140 }));
      if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    onToggle?.(todo);
  };

  const dateLabel = showDate
    ? todo.done && todo.completedAt != null
      ? `${formatShortDateLabel(toDateKey(todo.completedAt))} 완료`
      : todo.date
        ? formatShortDateLabel(todo.date)
        : null
    : null;

  return (
    <View style={[s.row, todo.done && s.rowDone]}>
      <Animated.View style={checkStyle}>
        <Pressable
          onPress={handleCheck}
          disabled={!canCheck}
          hitSlop={8}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: todo.done, disabled: !canCheck }}
          accessibilityLabel={todo.text}
          style={!canCheck && !todo.done && s.locked}
        >
          <PixelImage source={todo.done ? TODO_ASSETS.checkboxChecked : TODO_ASSETS.checkboxEmpty} width={px(44)} height={px(44)} />
        </Pressable>
      </Animated.View>

      <View style={s.titleBox}>
        <Text style={[s.title, todo.done && s.titleDone]} numberOfLines={1}>
          {todo.text}
        </Text>
        {(dateLabel || overdue) && (
          <Text style={[s.sub, overdue && s.subWarn]} numberOfLines={1}>
            {overdue ? overdue.label : dateLabel}
          </Text>
        )}
      </View>

      {!compact && (
        <View style={[s.tag, { borderColor: categoryColors[todo.category] }]}>
          <Text style={[s.tagText, { color: categoryColors[todo.category] }]} numberOfLines={1}>
            {todo.category}
          </Text>
        </View>
      )}
      {todo.priority === Priority.HIGH && (
        <View accessibilityLabel="우선순위 높음">
          <PixelImage source={TODO_ASSETS.icons.star} width={px(30)} height={px(30)} />
        </View>
      )}
      {!compact && deadline && (
        <Text style={[s.deadline, { color: DEADLINE_COLORS[deadline.kind] }]} numberOfLines={1}>
          {deadline.label}
        </Text>
      )}
      <View accessibilityLabel={`규모 ${todo.size}`}>
        <PixelImage source={TODO_ASSETS.sizeTags[todo.size]} width={px(44)} height={px(33)} />
      </View>
      {right}
      {canMore ? (
        <IconButton
          icon={TODO_ASSETS.icons.more}
          size={px(30)}
          label={`${todo.text} 메뉴`}
          onPress={() => onMore?.(todo)}
          style={s.more}
        />
      ) : (
        <View style={s.moreSpacer} />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: px(12),
    minHeight: px(68),
    paddingHorizontal: px(14),
    paddingVertical: px(6),
    backgroundColor: T.row,
    borderWidth: 3,
    borderColor: T.frame,
    borderBottomWidth: 6,
  },
  rowDone: { backgroundColor: T.rowDone },
  locked: { opacity: 0.4 },
  titleBox: { flex: 1, minWidth: 0 },
  title: { fontSize: FONT.body, fontWeight: "800", color: T.ink },
  titleDone: { color: T.inkFaint, textDecorationLine: "line-through" },
  sub: { fontSize: FONT.small, fontWeight: "700", color: T.inkSub, marginTop: 2 },
  subWarn: { color: T.danger },
  tag: { borderWidth: 3, paddingHorizontal: px(8), paddingVertical: 1, backgroundColor: "#FFF6E4" },
  tagText: { fontSize: FONT.small, fontWeight: "900" },
  deadline: { fontSize: FONT.small, fontWeight: "900", minWidth: px(60), textAlign: "right" },
  // icon_more는 밝은 색이라 양피지 위에서 잘 안 보여서 진한 칸 위에 얹는다
  more: { width: px(42), height: px(42), backgroundColor: T.wood, borderWidth: 3, borderColor: T.frame },
  moreSpacer: { width: px(42) },
});
