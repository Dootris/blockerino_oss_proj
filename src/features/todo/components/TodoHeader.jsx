// src/features/todo/components/TodoHeader.jsx
// 패널 맨 윗줄: 가운데 탭 3개 · 오른쪽 끝 닫기(X) 버튼(로비로). 아래에 구분선
// - 닫기 버튼은 로비 btn_icon 프레임 + icon_close (글자 없음)
// - 왼쪽에 닫기 버튼과 같은 폭의 빈 칸을 둬서 탭이 정확히 가운데 오게 한다
import { StyleSheet, View } from "react-native";
import { todoColors as T } from "@/src/shared/utils/Color";
import PixelImageButton from "@/src/features/lobby/components/PixelImageButton";
import { LOBBY_ASSETS } from "@/src/features/lobby/assets";
import { TODO_ASSETS } from "../assets";
import { TODO_LAYOUT } from "../domain/layout";
import TodoTabs from "./TodoTabs";

const H = TODO_LAYOUT.header;

export default function TodoHeader({ tab, onChangeTab, onClose }) {
  return (
    <View style={s.header}>
      <View style={s.icon} />
      <TodoTabs active={tab} onChange={onChangeTab} />
      <View style={s.icon}>
        <PixelImageButton
          source={LOBBY_ASSETS.iconButton}
          box={{ x: 0, y: 0, width: H.iconButton, height: H.iconButton }}
          icon={TODO_ASSETS.icons.close}
          inner={{ iconSize: H.iconSize }}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="닫기"
        />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  header: {
    height: H.height,
    paddingHorizontal: H.paddingX,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 3,
    borderColor: T.frame,
  },
  icon: { width: H.iconButton, height: H.iconButton },
});
