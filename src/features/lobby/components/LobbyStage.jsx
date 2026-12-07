// src/features/lobby/components/LobbyStage.jsx
// 1672×941 고정 캔버스를 화면에 비율 유지로 맞춰 그리는 틀 (로비·Todo 화면 공통)
// - children: 캔버스 좌표(1672×941)로 놓는 내용. 캔버스 전체가 stage.scale 배율로 보인다
// - overlay(stage): 캔버스 밖(화면 전체)에 그릴 것. 모달·토스트처럼 화면 기준으로 띄우는 것에 쓴다
// - 남는 영역(레터박스)은 어두운 갈색
// - 마운트 전(정적 렌더·하이드레이션 첫 렌더)이나 창 크기를 모를 때는 레터박스 배경만 그린다
//   (서버는 창 크기 0으로 배율 1을 계산해서, 그대로 그리면 클라이언트와 어긋나 하이드레이션 오류 #422가 난다)
import { useEffect, useState } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import { lobbyColors as L } from "@/src/shared/utils/Color";
import { CANVAS_HEIGHT, CANVAS_WIDTH, isStageReady, stageScale } from "../domain/layout";

export default function LobbyStage({ children, overlay }) {
	const { width, height } = useWindowDimensions();
	const [ mounted, setMounted ] = useState(false);
	useEffect(() => setMounted(true), []);

	if (!isStageReady(mounted, width, height)) {
		return <View style={s.screen} />;
	}

	const stage = stageScale(width, height);
	// 캔버스는 원래 크기(1672×941)로 두고 가운데 기준 scale → 화면 가운데에 stage 크기로 보인다
	const canvasStyle = {
		left: stage.left + (stage.width - CANVAS_WIDTH) / 2,
		top: stage.top + (stage.height - CANVAS_HEIGHT) / 2,
		transform: [{ scale: stage.scale }],
	};

	return (
		<View style={s.screen}>
			<View style={[s.canvas, canvasStyle]}>{children}</View>
			{overlay?.(stage)}
		</View>
	);
}

const s = StyleSheet.create({
	screen: { flex: 1, width: "100%", height: "100%", overflow: "hidden", backgroundColor: L.letterbox },
	canvas: { position: "absolute", width: CANVAS_WIDTH, height: CANVAS_HEIGHT, overflow: "hidden" },
});
