import {
  categoryRatios,
  classifyByKeyword,
  nextCategory,
  normalizeCategory,
} from "../category";
import { addTodo, normalizeTodos, setTodoCategory } from "../todo";
import { classifyTodo, parseCategory } from "../../../infrastructure/todoApi";

describe("category domain", () => {
  test("키워드 분류", () => {
    expect(classifyByKeyword("컴구 기말 개념 정리")).toBe("공부");
    expect(classifyByKeyword("OSS 과제 제출")).toBe("과제");
    expect(classifyByKeyword("운동 30분")).toBe("운동");
    expect(classifyByKeyword("빨래 돌리기")).toBe("일상");
    expect(classifyByKeyword("GPT 프롬프트 실험")).toBe("AI");
    expect(classifyByKeyword("ㅁㄴㅇㄹ")).toBe("미분류");
  });

  test("목록 밖 값은 미분류, 태그는 순환", () => {
    expect(normalizeCategory("음식")).toBe("미분류");
    expect(nextCategory("공부")).toBe("과제");
    expect(nextCategory("미분류")).toBe("공부");
  });

  test("카테고리 비율", () => {
    const todos = [{ category: "공부" }, { category: "공부" }, { category: "운동" }, { category: "엉뚱" }];
    expect(categoryRatios(todos)).toEqual([
      { category: "공부", count: 2, ratio: 0.5 },
      { category: "운동", count: 1, ratio: 0.25 },
      { category: "미분류", count: 1, ratio: 0.25 },
    ]);
    expect(categoryRatios([])).toEqual([]);
  });

  test("새 할 일은 미분류, 카테고리 변경", () => {
    const todos = addTodo([], "할 일", "1");
    expect(todos[0].category).toBe("미분류");
    expect(todos[0].meta).toBeUndefined();
    expect(setTodoCategory(todos, "1", "운동")[0].category).toBe("운동");
    expect(setTodoCategory(todos, "1", "없는값")[0].category).toBe("미분류");
  });

  test("기존 저장 데이터 마이그레이션: meta → 미분류", () => {
    const old = [{ id: "1", text: "a", meta: "새 할 일", done: false }];
    expect(normalizeTodos(old)).toEqual([
      {
        id: "1",
        text: "a",
        category: "미분류",
        date: null,
        done: false,
        completedAt: null,
        rewarded: false,
        // 확장 속성 기본값 (이번에 추가된 마이그레이션)
        memo: "",
        dueDate: null,
        priority: "normal",
        size: "M",
        estimatedMinutes: null,
      },
    ]);
  });
});

describe("classifyTodo", () => {
  const ok = (text) =>
    jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ candidates: [{ content: { parts: [{ text }] } }] }),
    });

  beforeEach(() => jest.spyOn(console, "warn").mockImplementation(() => {}));
  afterEach(() => jest.restoreAllMocks());

  test("키가 없으면 키워드 분류, 호출 안 함", async () => {
    const fetchFn = jest.fn();
    expect(await classifyTodo("운동 30분", { apiKey: "", fetchFn })).toBe("운동");
    expect(fetchFn).not.toHaveBeenCalled();
  });

  test("API 응답 사용", async () => {
    const fetchFn = ok("과제\n");
    expect(await classifyTodo("아무거나", { apiKey: "k", fetchFn })).toBe("과제");
    const [url, init] = fetchFn.mock.calls[0];
    expect(url).toContain(":generateContent");
    expect(init.headers["x-goog-api-key"]).toBe("k");
  });

  test("목록 밖 응답은 미분류", async () => {
    expect(await classifyTodo("운동 30분", { apiKey: "k", fetchFn: ok("음식") })).toBe("미분류");
  });

  test("실패하면 키워드 분류", async () => {
    const httpFail = jest.fn().mockResolvedValue({ ok: false, status: 429 });
    expect(await classifyTodo("운동 30분", { apiKey: "k", fetchFn: httpFail })).toBe("운동");
    const netFail = jest.fn().mockRejectedValue(new Error("offline"));
    expect(await classifyTodo("빨래", { apiKey: "k", fetchFn: netFail })).toBe("일상");
  });

  test("응답 정리", () => {
    expect(parseCategory(' "공부". ')).toBe("공부");
    expect(parseCategory("공부 입니다")).toBe("미분류");
    expect(parseCategory(undefined)).toBe("미분류");
  });
});
