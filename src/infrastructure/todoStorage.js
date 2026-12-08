import AsyncStorage from '@react-native-async-storage/async-storage';

const todosKey = "TODOS";
const completionLogKey = "TODO_COMPLETION_LOG";

// 저장된 투두 배열을 불러온다. 값이 없거나 깨져 있으면 빈 배열
export async function loadTodos() {
    const value = await AsyncStorage.getItem(todosKey);
    if (value == null) {
        return [];
    }
    try {
        const todos = JSON.parse(value);
        return Array.isArray(todos) ? todos : [];
    } catch {
        return [];
    }
}

// 투두 배열 전체를 덮어써서 저장한다
export async function saveTodos(todos) {
    await AsyncStorage.setItem(todosKey, JSON.stringify(todos));
}

// 날짜별 완료 개수 기록({ "YYYY-MM-DD": 개수 })을 불러온다. 없거나 깨져 있으면 빈 객체
export async function loadCompletionLog() {
    const value = await AsyncStorage.getItem(completionLogKey);
    if (value == null) {
        return {};
    }
    try {
        const log = JSON.parse(value);
        return log && typeof log === "object" && !Array.isArray(log) ? log : {};
    } catch {
        return {};
    }
}

// 날짜별 완료 개수 기록 전체를 덮어써서 저장한다
export async function saveCompletionLog(log) {
    await AsyncStorage.setItem(completionLogKey, JSON.stringify(log));
}

const protectedDaysKey = "TODO_PROTECTED_DAYS";

// 보호권으로 달성 인정한 날 목록(["YYYY-MM-DD"])을 불러온다. 없거나 깨져 있으면 빈 배열
export async function loadProtectedDays() {
    const value = await AsyncStorage.getItem(protectedDaysKey);
    if (value == null) {
        return [];
    }
    try {
        const days = JSON.parse(value);
        return Array.isArray(days) ? days : [];
    } catch {
        return [];
    }
}

// 보호된 날 목록 전체를 덮어써서 저장한다
export async function saveProtectedDays(days) {
    await AsyncStorage.setItem(protectedDaysKey, JSON.stringify(days));
}

const eventsKey = "TODO_EVENTS";
const eventsSinceKey = "TODO_EVENTS_SINCE";

// 완료 이벤트 배열을 불러온다. 아직 한 번도 저장한 적이 없으면 null (최초 시드 판단용), 깨져 있으면 빈 배열
export async function loadTodoEvents() {
    const value = await AsyncStorage.getItem(eventsKey);
    if (value == null) {
        return null;
    }
    try {
        const events = JSON.parse(value);
        return Array.isArray(events) ? events : [];
    } catch {
        return [];
    }
}

// 완료 이벤트 배열 전체를 저장한다 (호출하는 쪽은 기존 배열 뒤에 추가만 한다)
export async function saveTodoEvents(events) {
    await AsyncStorage.setItem(eventsKey, JSON.stringify(events));
}

// 이벤트 기록을 시작한 날("YYYY-MM-DD")을 불러온다. 없거나 깨져 있으면 null
export async function loadTodoEventsSince() {
    const value = await AsyncStorage.getItem(eventsSinceKey);
    if (value == null) {
        return null;
    }
    try {
        const since = JSON.parse(value);
        return typeof since === "string" ? since : null;
    } catch {
        return null;
    }
}

// 이벤트 기록 시작일을 저장한다 (최초 시드 때 한 번)
export async function saveTodoEventsSince(dateKey) {
    await AsyncStorage.setItem(eventsSinceKey, JSON.stringify(dateKey));
}
