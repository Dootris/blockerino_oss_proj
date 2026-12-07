// src/features/lobby/domain/layout.js
// 로비 고정 디자인 캔버스(1672×941)와 요소 좌표 (순수 데이터 + 계산)
// - 모든 위치·크기는 캔버스 기준 px. 화면에는 캔버스 전체를 stageScale 배율로 줄이거나 키워서 그린다
// - 좌표는 room_bg.png(1672×941) 위에 에셋을 얹은 목표 화면(lobby_assembled_preview)에 맞춘 값

export const CANVAS_WIDTH = 1672;
export const CANVAS_HEIGHT = 941;

// 화면(폭·높이)에 캔버스를 비율 유지로 맞추는 배율과 위치 (남는 쪽은 레터박스)
export function stageScale(screenWidth, screenHeight) {
  if (!(screenWidth > 0) || !(screenHeight > 0)) {
    return { scale: 1, width: CANVAS_WIDTH, height: CANVAS_HEIGHT, left: 0, top: 0 };
  }
  const scale = Math.min(screenWidth / CANVAS_WIDTH, screenHeight / CANVAS_HEIGHT);
  const width = CANVAS_WIDTH * scale;
  const height = CANVAS_HEIGHT * scale;
  return {
    scale,
    width,
    height,
    left: (screenWidth - width) / 2,
    top: (screenHeight - height) / 2,
  };
}

const box = (x, y, width, height) => ({ x, y, width, height });

// 요소 좌표 (캔버스 기준). 버튼 안 아이콘·글자 위치는 각 버튼의 inner로 둔다
// inner.iconX: 프레임 왼쪽에서 아이콘까지, inner.textCenterX: 프레임 왼쪽에서 글자 가운데까지
export const LOBBY_LAYOUT = {
  background: box(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT),
  logo: box(16, 12, 370, 92),
  status: [box(495, 16, 286, 66), box(807, 16, 286, 66), box(1119, 16, 286, 66)],
  statusInner: { iconX: 22, iconSize: 46, textCenterX: 170, fontSize: 26 },
  settingsButton: box(1586, 14, 70, 70),
  settingsIconSize: 46,
  sidebar: [box(22, 250, 256, 82), box(22, 345, 256, 82), box(22, 440, 256, 82), box(22, 535, 256, 82)],
  sidebarInner: { iconX: 22, iconSize: 48, textCenterX: 143, fontSize: 28 },
  todoBadge: box(248, 338, 34, 34),
  character: box(700, 385, 260, 260),
  speechBubble: box(905, 400, 76, 76),
  shelf: box(400, 285, 280, 330),
  playButton: box(447, 668, 468, 102),
  playInner: { iconX: 93, iconSize: 52, textCenterX: 268, fontSize: 36 },
  todoButton: box(995, 700, 340, 120),
  todoInner: { iconX: 75, iconSize: 54, textCenterX: 230, fontSize: 38 },
  modal: { width: 640, height: 420 },
};
