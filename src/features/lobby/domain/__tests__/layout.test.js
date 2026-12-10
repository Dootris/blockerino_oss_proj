import { CANVAS_HEIGHT, CANVAS_WIDTH, LOBBY_LAYOUT, isStageReady, stageScale } from "../layout";

describe("로비 캔버스 스케일", () => {
  test("캔버스와 같은 크기면 배율 1, 레터박스 없음", () => {
    expect(stageScale(CANVAS_WIDTH, CANVAS_HEIGHT)).toEqual({
      scale: 1,
      width: CANVAS_WIDTH,
      height: CANVAS_HEIGHT,
      left: 0,
      top: 0,
    });
  });

  test("가로가 남는 화면이면 높이에 맞추고 좌우 레터박스", () => {
    const s = stageScale(2000, 941 / 2);
    expect(s.scale).toBeCloseTo(0.5);
    expect(s.height).toBeCloseTo(941 / 2);
    expect(s.left).toBeCloseTo((2000 - 836) / 2);
    expect(s.top).toBeCloseTo(0);
  });

  test("세로가 남는 화면이면 폭에 맞추고 위아래 레터박스", () => {
    const s = stageScale(836, 1000);
    expect(s.scale).toBeCloseTo(0.5);
    expect(s.left).toBeCloseTo(0);
    expect(s.top).toBeCloseTo((1000 - 470.5) / 2);
  });

  test("크기를 아직 모르면 배율 1", () => {
    expect(stageScale(0, 0).scale).toBe(1);
  });
});

describe("좌표표", () => {
  const boxes = [
    LOBBY_LAYOUT.logo,
    ...LOBBY_LAYOUT.status,
    LOBBY_LAYOUT.settingsButton,
    LOBBY_LAYOUT.character,
    LOBBY_LAYOUT.shelf,
    LOBBY_LAYOUT.playButton,
    LOBBY_LAYOUT.todoButton,
  ];

  test("모든 요소가 캔버스 안에 있다", () => {
    for (const b of boxes) {
      expect(b.x).toBeGreaterThanOrEqual(0);
      expect(b.y).toBeGreaterThanOrEqual(0);
      expect(b.x + b.width).toBeLessThanOrEqual(CANVAS_WIDTH);
      expect(b.y + b.height).toBeLessThanOrEqual(CANVAS_HEIGHT);
    }
  });

  test("게임 플레이·To-do 버튼은 세로 중심이 같다 (가로로 나란히)", () => {
    const centerY = (b) => b.y + b.height / 2;
    expect(centerY(LOBBY_LAYOUT.playButton)).toBe(centerY(LOBBY_LAYOUT.todoButton));
  });

  test("게임 플레이·To-do 버튼은 같은 크기이고, 고양이 가운데(x 830)를 축으로 간격 40 좌우 대칭", () => {
    const play = LOBBY_LAYOUT.playButton;
    const todo = LOBBY_LAYOUT.todoButton;
    expect([play.width, play.height]).toEqual([todo.width, todo.height]);
    expect(todo.x - (play.x + play.width)).toBe(40);
    expect((play.x + todo.x + todo.width) / 2).toBe(830);
  });
});

describe("캔버스를 그려도 되는지", () => {
  test("마운트 전에는 창 크기가 있어도 그리지 않는다 (정적 렌더와 첫 렌더를 맞춤)", () => {
    expect(isStageReady(false, 1568, 782)).toBe(false);
  });

  test("창 크기를 모르면(0) 그리지 않는다", () => {
    expect(isStageReady(true, 0, 0)).toBe(false);
    expect(isStageReady(true, 1568, 0)).toBe(false);
  });

  test("마운트 후 창 크기를 알면 그린다", () => {
    expect(isStageReady(true, 1568, 782)).toBe(true);
  });
});
