// src/features/lobby/components/PixelImageButton.jsx
// 픽셀아트 프레임(png) + 아이콘 + 글자. 로비 버튼·상태 칸 공통
// - 프레임은 box 크기로 그린다 (box는 원본 비율에 맞춘 값을 넘길 것: 한 방향으로만 늘리지 않기)
// - 글자·아이콘은 이미지에 없으므로 위에 얹는다. inner: { iconX, iconSize, textCenterX, fontSize }
//   iconX가 없으면 아이콘을 가운데에 둔다, textCenterX가 없으면 글자를 가운데에 둔다
// - 눌림 상태 이미지가 없어서 코드로 표현: 2px 아래로 + 살짝 어둡게
// - onPress가 없으면 눌리지 않는 패널(상태 칸)로 그린다
// - tone: "light"(크림색 글자 + 진한 갈색 그림자) | "dark"(진한 갈색 글자, 밝은 프레임 위)
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { pixelColors as C } from "@/src/shared/utils/Color";
import PixelImage, { absoluteBox } from "./PixelImage";

const PRESSED_DARKEN = Platform.OS === "web" ? { filter: "brightness(0.85)" } : { opacity: 0.85 };
const DIMMED = Platform.OS === "web" ? { filter: "grayscale(0.6) brightness(0.8)" } : { opacity: 0.6 };

export default function PixelImageButton({
	source,
	box,
	icon,
	inner = {},
	label,
	tone = "light",
	dimmed = false,
	onPress,
	accessibilityLabel,
	accessibilityRole = "button",
	accessibilityState,
	children,
}) {
	const { width, height } = box;
	const content = (pressed) => (
		<View
			style={[StyleSheet.absoluteFill, pressed && s.pressedShift, pressed && PRESSED_DARKEN, dimmed && DIMMED]}
			pointerEvents="none"
		>
			<PixelImage source={source} width={width} height={height} />
			{icon && <FrameIcon icon={icon} inner={inner} width={width} height={height} />}
			{label != null && <FrameLabel label={label} inner={inner} width={width} height={height} tone={tone} />}
		</View>
	);

	if (!onPress) {
		return (
			<View style={absoluteBox(box)} accessibilityLabel={accessibilityLabel} pointerEvents="box-none">
				{content(false)}
				{children}
			</View>
		);
	}

	return (
		<Pressable
			onPress={onPress}
			accessibilityRole={accessibilityRole}
			accessibilityLabel={accessibilityLabel ?? label}
			accessibilityState={accessibilityState}
			style={absoluteBox(box)}
		>
			{({ pressed }) => (
				<>
					{content(pressed)}
					{children}
				</>
			)}
		</Pressable>
	);
}

function FrameIcon({ icon, inner, width, height }) {
	const size = inner.iconSize ?? 48;
	const left = inner.iconX ?? (width - size) / 2;
	return (
		<PixelImage
			source={icon}
			box={{ x: left, y: (height - size) / 2, width: size, height: size }}
			resizeMode="contain"
		/>
	);
}

function FrameLabel({ label, inner, width, height, tone }) {
	const center = inner.textCenterX ?? width / 2;
	// 글자 가운데를 center에 맞춘다: center 양쪽으로 같은 폭
	const half = Math.min(center, width - center);
	return (
		<View style={[s.labelBox, { left: center - half, width: half * 2, height }]}>
			<Text
				numberOfLines={1}
				style={[s.label, tone === "dark" ? s.labelDark : s.labelLight, { fontSize: inner.fontSize ?? 28 }]}
			>
				{label}
			</Text>
		</View>
	);
}

const s = StyleSheet.create({
	pressedShift: { transform: [{ translateY: 2 }] },
	labelBox: { position: "absolute", top: 0, alignItems: "center", justifyContent: "center" },
	label: { fontWeight: "900", textAlign: "center" },
	labelLight: {
		color: C.text,
		// 진한 갈색 테두리 대신 오프셋만 있는 단색 그림자 (blur 없음)
		textShadowColor: C.woodDark,
		textShadowOffset: { width: 2, height: 2 },
		textShadowRadius: 0,
	},
	labelDark: { color: C.textDark },
});
