// src/features/lobby/useLobbyLayout.js
// 로비 반응형 기준: PC 가로 화면(폭 1024px 이상)을 기준으로, 900px 미만이면 compact 배치
import { useWindowDimensions } from "react-native";

export const COMPACT_MAX_WIDTH = 900;

export function useLobbyLayout() {
	const { width, height } = useWindowDimensions();
	const compact = width < COMPACT_MAX_WIDTH;
	// 픽셀 스프라이트 1칸 크기: 화면 높이에 맞춰 정수배로 (픽셀이 고르게 보이도록)
	const pixel = Math.max(4, Math.min(11, Math.round(Math.min(height, width * 0.6) / 80)));
	return { width, height, compact, pixel };
}
