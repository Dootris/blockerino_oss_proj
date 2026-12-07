// src/features/lobby/components/AssetSlot.jsx
// 교체 가능한 에셋 자리: source(png)가 있으면 이미지를, 없으면 children(임시 표현)을 그린다
import { Image, Platform, View } from "react-native";

// 웹에서 픽셀아트가 뭉개지지 않게
export const PIXELATED = Platform.OS === "web" ? { imageRendering: "pixelated" } : null;

export default function AssetSlot({ source, style, resizeMode = "stretch", children, pointerEvents = "none" }) {
	if (source) {
		return <Image source={source} resizeMode={resizeMode} style={[style, PIXELATED]} pointerEvents={pointerEvents} />;
	}
	return (
		<View style={style} pointerEvents={pointerEvents}>
			{children}
		</View>
	);
}
