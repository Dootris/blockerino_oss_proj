// src/features/todo/domain/layout.js
// Todo 화면 좌표 (로비와 같은 1672×941 캔버스 기준 px, 순수 데이터)
// - 상태바·사이드바는 로비 좌표(LOBBY_LAYOUT)를 그대로 쓴다
// - 가운데: 탭 3개(할 일 / 캘린더 / 트래킹) + 패널. 탭 내용은 패널 안쪽(content)에 그린다

const box = (x, y, width, height) => ({ x, y, width, height });

export const TodoTab = {
  TASKS: "tasks",
  CALENDAR: "calendar",
  TRACKING: "tracking",
};

export const TODO_TABS = [
  { key: TodoTab.TASKS, label: "할 일" },
  { key: TodoTab.CALENDAR, label: "캘린더" },
  { key: TodoTab.TRACKING, label: "트래킹" },
];

const PANEL = box(300, 222, 1240, 690);
const PANEL_INSET = 22;

// 탭 그림(160×48) 비율 그대로 210×63, 패널 가운데(x 920) 기준으로 나란히
const TAB_W = 210;
const TAB_H = 63;
const TAB_GAP = 16;
const TABS_LEFT = PANEL.x + PANEL.width / 2 - (TAB_W * 3 + TAB_GAP * 2) / 2;

export const TODO_LAYOUT = {
  tabs: [0, 1, 2].map((i) => box(TABS_LEFT + i * (TAB_W + TAB_GAP), 148, TAB_W, TAB_H)),
  panel: PANEL,
  // 패널 안쪽 내용 영역 (패널 테두리 안)
  content: box(PANEL.x + PANEL_INSET, PANEL.y + PANEL_INSET, PANEL.width - PANEL_INSET * 2, PANEL.height - PANEL_INSET * 2),
};

// 글자 크기 (캔버스 기준. 창 1280×720에서 22px ≈ 17px로 보인다)
export const FONT = {
  small: 22,
  body: 24,
  title: 28,
  big: 44,
};
