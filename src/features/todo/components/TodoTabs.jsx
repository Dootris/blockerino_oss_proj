// src/features/todo/components/TodoTabs.jsx
// 패널 위 탭 3개 (할 일 / 캘린더 / 트래킹). tab_active / tab_normal 그림 + 글자
import PixelImageButton from "@/src/features/lobby/components/PixelImageButton";
import { TODO_ASSETS } from "../assets";
import { TODO_LAYOUT, TODO_TABS } from "../domain/layout";

export default function TodoTabs({ active, onChange }) {
  return (
    <>
      {TODO_TABS.map((tab, i) => {
        const isActive = tab.key === active;
        return (
          <PixelImageButton
            key={tab.key}
            source={isActive ? TODO_ASSETS.tabActive : TODO_ASSETS.tabNormal}
            box={TODO_LAYOUT.tabs[i]}
            label={tab.label}
            tone={isActive ? "dark" : "light"}
            inner={{ fontSize: 28 }}
            onPress={() => onChange(tab.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
          />
        );
      })}
    </>
  );
}
