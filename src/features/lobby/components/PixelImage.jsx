// src/features/lobby/components/PixelImage.jsx
// 픽셀아트 이미지: 웹에서 확대해도 뭉개지지 않게(imageRendering: pixelated) 그린다
// box({ x, y, width, height })를 주면 부모 기준 절대 위치로 놓는다
import { Image, Platform } from "react-native";

export const PIXELATED = Platform.OS === "web" ? { imageRendering: "pixelated" } : null;

export function absoluteBox(box) {
	return { position: "absolute", left: box.x, top: box.y, width: box.width, height: box.height };
}

export default function PixelImage({ source, box, width, height, style, resizeMode = "stretch" }) {
	const size = box ? absoluteBox(box) : { width, height };
	return (
		<Image
			source={source}
			resizeMode={resizeMode}
			style={[size, PIXELATED, style]}
			pointerEvents="none"
			accessibilityIgnoresInvertColors
		/>
	);
}
