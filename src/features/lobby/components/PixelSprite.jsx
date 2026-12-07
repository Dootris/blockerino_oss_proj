// src/features/lobby/components/PixelSprite.jsx
// 문자 격자(domain/pixelArt.js 형식)를 단색 블록으로 그리는 임시 픽셀아트
// 같은 색이 이어지면 한 블록으로 묶어서 그린다
import { StyleSheet, View } from "react-native";
import { toRuns } from "../domain/pixelArt";

export default function PixelSprite({ art, size = 4, style }) {
	const { pixels, palette } = art;
	const width = pixels[0].length * size;
	return (
		<View style={[{ width, height: pixels.length * size }, style]} pointerEvents="none">
			{pixels.map((row, y) => (
				<View key={y} style={[s.row, { height: size }]}>
					{toRuns(row).map((run, i) => (
						<View
							key={i}
							style={{ width: run.length * size, height: size, backgroundColor: run.char === "." ? "transparent" : palette[run.char] }}
						/>
					))}
				</View>
			))}
		</View>
	);
}

const s = StyleSheet.create({
	row: { flexDirection: "row" },
});
