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
  character: box(700, 385, 260, 260),
  speechBubble: box(905, 400, 76, 76),
  shelf: box(400, 285, 280, 330),
  // 게임 플레이·To-do 버튼: 같은 크기 370×100, 세로 중심 y 785(러그 아래)
  // 고양이 가운데(x 830)를 축으로 간격 40을 두고 좌우 대칭: play 440~810 | 830 | todo 850~1220
  // 원본 비율(btn_play 460×100, btn_todo 340×120)이 달라서 같은 크기로 맞추면 프레임이 조금 늘어난다
  //   (play 가로 −20%, todo 가로 +9%·세로 −17%). 크기를 같게 하는 쪽을 택했다
  // 안쪽: 아이콘(46)+간격 18+글자 묶음을 버튼 가운데(185)에 둔다. 글자 폭(웹 실측 play 156, todo 94)으로 계산해서
  //   두 버튼의 글자 가운데(textCenterX)가 같은 217이 된다
  playButton: box(440, 735, 370, 100),
  playInner: { iconX: 75, iconSize: 46, textCenterX: 217, fontSize: 32 },
  todoButton: box(850, 735, 370, 100),
  todoInner: { iconX: 106, iconSize: 46, textCenterX: 217, fontSize: 32 },
  modal: { width: 640, height: 420 },
};

// 캔버스를 그려도 되는지: 클라이언트에 마운트된 뒤이고 창 크기를 알 때만
// - 웹 정적 렌더(app.json web.output "static") 때는 창 크기가 0이라 배율 1로 계산된다
//   그 HTML과 클라이언트 첫 렌더가 달라 하이드레이션 오류(React #422)가 나므로, 그 전에는 캔버스를 그리지 않는다
export function isStageReady(mounted, screenWidth, screenHeight) {
  return mounted === true && screenWidth > 0 && screenHeight > 0;
}
