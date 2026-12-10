// src/features/todo/domain/layout.js
// Todo 화면 좌표 (로비와 같은 1672×941 캔버스 기준 px, 순수 데이터)
// - 상태바·사이드바 없이 가운데 패널 하나를 크게 띄운다 (방 배경은 패널 바깥 가장자리에만 어둡게 보인다)
// - 패널 맨 윗줄(헤더): 탭 3개(할 일 / 캘린더 / 트래킹)를 가운데, 오른쪽 끝에 닫기(X) 버튼. 탭 내용은 그 아래에 그린다
// - 패널 안 내용은 PANEL_SCALE(1.25)배 크기로 그린다 (화면 전체를 scale하지 않고 상수를 키운다)
//   모달(추가·수정, ⋯ 메뉴)은 캔버스 높이에 맞춰 원래 크기(FONT) 그대로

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

// 패널 안 내용 배율과 px 변환
export const PANEL_SCALE = 1.25;
export const px = (n) => Math.round(n * PANEL_SCALE);

export const TODO_LAYOUT = {
  // 사방 여백 32~48
  panel: box(48, 32, 1576, 877),
  // 배경을 어둡게 덮는 정도, 흐림 (웹은 CSS blur)
  backdropDim: "rgba(0, 0, 0, 0.45)",
  backdropBlur: 3,
  header: {
    height: 80,
    paddingX: 12,
    // btn_icon(72×72) 비율 그대로
    iconButton: 64,
    iconSize: 42,
    // 탭 그림(160×48) 비율 그대로
    tab: { width: 210, height: 63, gap: 16, fontSize: 28 },
  },
  contentPadding: px(18),
};

const fontsFor = (k) => ({
  small: Math.round(22 * k),
  body: Math.round(24 * k),
  title: Math.round(28 * k),
  big: Math.round(44 * k),
});

// 글자 크기 (캔버스 기준. 창 1280×720에서 22px ≈ 17px로 보인다)
// FONT: 모달 기준, PANEL_FONT: 패널 안 (1.25배)
export const FONT = fontsFor(1);
export const PANEL_FONT = fontsFor(PANEL_SCALE);
