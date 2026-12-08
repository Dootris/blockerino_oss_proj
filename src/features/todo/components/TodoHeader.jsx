// src/features/todo/components/TodoHeader.jsx
// 패널 맨 윗줄: 왼쪽 홈 아이콘(로비로) · 가운데 탭 3개 · 오른쪽 설정 아이콘. 아래에 구분선
// - 아이콘 버튼은 로비 btn_icon 프레임 + 아이콘 (글자 없음), 두 버튼 같은 크기
import { StyleSheet, View } from "react-native";
import { todoColors as T } from "@/src/shared/utils/Color";
import PixelImageButton from "@/src/features/lobby/components/PixelImageButton";
import { LOBBY_ASSETS } from "@/src/features/lobby/assets";
import { TODO_LAYOUT } from "../domain/layout";
import TodoTabs from "./TodoTabs";

const H = TODO_LAYOUT.header;

export default function TodoHeader({ tab, onChangeTab, onHome, onSettings }) {
  return (
    <View style={s.header}>
      <HeaderIcon icon={LOBBY_ASSETS.icons.home} label="로비로" onPress={onHome} />
      <TodoTabs active={tab} onChange={onChangeTab} />
      <HeaderIcon icon={LOBBY_ASSETS.icons.slider} label="설정" onPress={onSettings} />
    </View>
  );
}

function HeaderIcon({ icon, label, onPress }) {
  return (
    <View style={s.icon}>
      <PixelImageButton
        source={LOBBY_ASSETS.iconButton}
        box={{ x: 0, y: 0, width: H.iconButton, height: H.iconButton }}
        icon={icon}
        inner={{ iconSize: H.iconSize }}
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={label}
      />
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
