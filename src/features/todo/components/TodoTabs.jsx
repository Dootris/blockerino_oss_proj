// src/features/todo/components/TodoTabs.jsx
// 패널 헤더 가운데 탭 3개 (할 일 / 캘린더 / 트래킹). tab_active / tab_normal 그림 + 글자
import { StyleSheet, View } from "react-native";
import PixelImageButton from "@/src/features/lobby/components/PixelImageButton";
import { TODO_ASSETS } from "../assets";
import { TODO_LAYOUT, TODO_TABS } from "../domain/layout";

const TAB = TODO_LAYOUT.header.tab;

export default function TodoTabs({ active, onChange }) {
  return (
    <View style={s.row} accessibilityRole="tablist">
      {TODO_TABS.map((tab) => {
        const isActive = tab.key === active;
        return (
          <View key={tab.key} style={s.tab}>
            <PixelImageButton
              source={isActive ? TODO_ASSETS.tabActive : TODO_ASSETS.tabNormal}
              box={{ x: 0, y: 0, width: TAB.width, height: TAB.height }}
              label={tab.label}
              tone={isActive ? "dark" : "light"}
              inner={{ fontSize: TAB.fontSize }}
              onPress={() => onChange(tab.key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
            />
          </View>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: "row", gap: TAB.gap },
  tab: { width: TAB.width, height: TAB.height },
});
