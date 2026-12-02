// src/features/todo/domain/todo.js
// 화면/저장소 없이 동작하는 투두 순수 함수들
// - todo: { id: string, text: string, meta: string, done: boolean }
// - 원본 배열은 수정하지 않고 항상 새 배열을 반환한다

// 새 할 일을 끝에 추가. text가 공백뿐이면 원본 그대로 반환
export function addTodo(todos, text, id) {
  const trimmed = text.trim();
  if (!trimmed) return todos;
  return [...todos, { id, text: trimmed, meta: "새 할 일", done: false }];
}

// id가 같은 할 일의 done을 뒤집음
export function toggleTodo(todos, id) {
  return todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
}

// id가 같은 할 일을 제거
export function removeTodo(todos, id) {
  return todos.filter((t) => t.id !== id);
}

// 완료된 할 일 개수
export function countDone(todos) {
  return todos.filter((t) => t.done).length;
}
