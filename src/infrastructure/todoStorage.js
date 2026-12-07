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
