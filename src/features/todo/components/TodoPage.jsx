// src/features/todo/components/TodoPage.jsx
// Todo 화면 (최상위 RootScreenType.TODO): 로비와 같은 캔버스·상태바·사이드바 + 가운데 탭 3개
// - 캔버스 처리는 LobbyStage, 배경·상태바·사이드바는 로비 컴포넌트를 그대로 쓴다
// - 사이드바: 로비 → 로비 화면 / To-do → 현재 화면 / 수집품 → 준비 중 안내 / 설정 → 설정 오버레이
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useRootScreen } from "@/src/features/state/useAppState";
import { useLobbyMaxDepth, useLobbyNavigation, useRemainingTodos } from "@/src/state/useLobby";
import { formatShortDateLabel, toDateKey } from "@/src/shared/utils/date";
import LobbyStage from "@/src/features/lobby/components/LobbyStage";
import LobbyBackground from "@/src/features/lobby/components/LobbyBackground";
import LobbyStatusBar from "@/src/features/lobby/components/LobbyStatusBar";
import LobbySidebar, { SidebarItem } from "@/src/features/lobby/components/LobbySidebar";
import LobbyToast, { useLobbyToast } from "@/src/features/lobby/components/LobbyToast";
import { COLLECTIBLES_COMING_SOON } from "@/src/features/lobby/domain/collectibles";
import { TODO_LAYOUT, TodoTab } from "../domain/layout";
import TodoTabs from "./TodoTabs";
import { Panel, ui } from "./TodoUi";

export default function TodoPage() {
  const { goLobby } = useRootScreen();
  const { openSettings } = useLobbyNavigation();
  const maxDepth = useLobbyMaxDepth();
  const remainingTodos = useRemainingTodos();
  const [ toast, showToast ] = useLobbyToast();
  const [ tab, setTab ] = useState(TodoTab.TASKS);

  const handleSidebar = (key) => {
    if (key === SidebarItem.LOBBY) goLobby();
    else if (key === SidebarItem.COLLECTIBLES) showToast(COLLECTIBLES_COMING_SOON);
    else if (key === SidebarItem.SETTINGS) openSettings();
    // To-do: 이미 이 화면
  };

  return (
    <LobbyStage overlay={() => <LobbyToast toast={toast} />}>
      <LobbyBackground />

      <LobbyStatusBar
        maxDepth={maxDepth}
        dateLabel={formatShortDateLabel(toDateKey(Date.now()))}
        remainingTodos={remainingTodos}
        onOpenSettings={openSettings}
      />

      <LobbySidebar active={SidebarItem.TODO} badges={{ [SidebarItem.TODO]: remainingTodos }} onSelect={handleSidebar} />

      <Panel box={TODO_LAYOUT.panel}>
        <View style={s.placeholder}>
          <Text style={ui.title}>준비 중</Text>
        </View>
      </Panel>

      <TodoTabs active={tab} onChange={setTab} />
    </LobbyStage>
  );
}

const s = StyleSheet.create({
  placeholder: { flex: 1, alignItems: "center", justifyContent: "center" },
});
