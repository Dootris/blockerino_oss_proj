// src/features/todo/components/RowMenu.jsx
// 할 일 줄의 ⋯ 메뉴: 수정 / 날짜 변경 / 오늘로(밀린 할 일) / 삭제
// - 캔버스 안에 딤 + 작은 창으로 띄운다 (캔버스 배율을 그대로 따른다)
// - 삭제는 앱 안에서 한 번 더 확인한다 (alert/confirm 금지)
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { todoColors as T } from "@/src/shared/utils/Color";
import { CANVAS_HEIGHT, CANVAS_WIDTH } from "@/src/features/lobby/domain/layout";
import { FONT } from "../domain/layout";
import { Btn, ui } from "./TodoUi";

// 캔버스 전체를 덮는 딤 + 가운데 창. 바깥을 누르면 onClose
export function CanvasModal({ width, onClose, children, label }) {
  return (
    <Animated.View entering={FadeIn.duration(120)} exiting={FadeOut.duration(120)} style={s.backdrop}>
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="닫기" />
      <View style={[s.window, { width }]} accessibilityViewIsModal aria-modal accessibilityLabel={label}>
        {children}
      </View>
    </Animated.View>
  );
}

// todo, perms, isOverdue: 밀린 할 일인지
export default function RowMenu({ todo, perms, isOverdue, onEdit, onEditDate, onMoveToToday, onRemove, onClose }) {
  const [ confirming, setConfirming ] = useState(false);
  const canEdit = perms.canEditCategory || perms.canMove;
  return (
    <CanvasModal width={520} onClose={onClose} label={`${todo.text} 메뉴`}>
      <Text style={[ui.title, s.title]} numberOfLines={2}>
        {todo.text}
      </Text>
      {confirming ? (
        <>
          <Text style={[ui.text, s.confirm]}>이 할 일을 삭제할까요?{"\n"}완료 기록과 통계는 남아요.</Text>
          <View style={s.row}>
            <Btn label="취소" onPress={() => setConfirming(false)} style={s.flex} />
            <Btn label="삭제" tone="danger" onPress={onRemove} style={s.flex} />
          </View>
        </>
      ) : (
        <View style={s.list}>
          {canEdit && onEdit && <Btn label="수정" onPress={onEdit} />}
          {canEdit && onEditDate && <Btn label="날짜 변경" onPress={onEditDate} />}
          {isOverdue && perms.canMove && <Btn label="오늘로 옮기기" onPress={onMoveToToday} />}
          {perms.canRemove && <Btn label="삭제" tone="danger" onPress={() => setConfirming(true)} />}
          <Btn label="닫기" onPress={onClose} />
        </View>
      )}
    </CanvasModal>
  );
}

const s = StyleSheet.create({
  backdrop: {
    position: "absolute",
    left: 0,
    top: 0,
    width: CANVAS_WIDTH,
    height: CANVAS_HEIGHT,
    zIndex: 100,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: T.dim,
  },
  window: {
    padding: 24,
    gap: 16,
    backgroundColor: T.parchment,
    borderWidth: 4,
    borderColor: T.frame,
    borderBottomWidth: 9,
  },
  title: { textAlign: "center" },
  list: { gap: 10 },
  confirm: { textAlign: "center", fontSize: FONT.body, lineHeight: 34 },
  row: { flexDirection: "row", gap: 12 },
  flex: { flex: 1 },
});
