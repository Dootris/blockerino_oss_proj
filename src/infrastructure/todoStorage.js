import AsyncStorage from '@react-native-async-storage/async-storage';

const todosKey = "TODOS";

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
