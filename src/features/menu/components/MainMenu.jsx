// [미사용] 앱이 TODO 페이지로 시작하고 게임/TODO/상점 페이지 + 공통 헤더로 바뀌면서 더 이상 화면에 연결하지 않는다.
// 게임 시작은 GameStartPanel, 기록·설정은 공통 헤더 버튼(MainPages)으로 옮김. 참고용으로 파일만 남겨 둔다 (#44).
import { useEffect } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { BounceInUp, Easing, FadeIn, useAnimatedStyle, useDerivedValue, useSharedValue, withDelay, withRepeat, withSequence, withSpring, withTiming } from "react-native-reanimated";
import { MenuStateType, useSetAppState } from "@/src/features/state/useAppState";
import { pixelColors } from "@/src/shared/utils/Color";
import { GameModeType } from '@/src/features/state/useAppState';
import { PieceView } from "@/src/features/game/components/PieceView";

const goldTile = require("../../../../assets/images/tiles/gold.png");

const logoBPiece = {
	matrix: [
		[1, 1, 1, 0],
		[1, 0, 0, 1],
		[1, 1, 1, 0],
		[1, 0, 0, 1],
		[1, 1, 1, 0]
	],
	distributionPoints: 0,
	color: { r: 255, g: 51, b: 90 }
};
const logoNPiece = {
	matrix: [
		[1, 1, 1, 1],
		[1, 0, 0, 1],
		[1, 0, 0, 1],
		[1, 0, 0, 1]
	],
	distributionPoints: 0,
	color: { r: 255, g: 0, b: 255 }
};

function BlockerinoLogo({blockSize, style}) {
	const nTop = blockSize * 80/30
	const nLeft = blockSize * 50/30
	return <View style={[{width: blockSize * 4 + nLeft, height: blockSize * 4 + nTop}, style]}>
		<PieceView style={{boxShadow: '5px 5px 50px #000000', backgroundColor: 'rgba(0, 0, 0, 0.6)'}} piece={logoBPiece} blockSize={blockSize}></PieceView>
		<PieceView style={{transform: [{ translateX: nLeft }, { translateY: nTop }], position: 'absolute', zIndex: -1}} piece={logoNPiece} blockSize={blockSize}></PieceView>
	</View>
}

export default function MainMenu() {
	const [ _, appendAppState ] = useSetAppState();
	
	return <View style={styles.container}>

		<BlockerinoLogo style={{position: 'absolute', bottom: 10, left: 10}} blockSize={5}></BlockerinoLogo>
		<Animated.View entering={BounceInUp.duration(800)} style={styles.logoRow}>
			<Image source={goldTile} style={styles.logoIcon} />
			<Text style={styles.logo}>DOOTRIS</Text>
		</Animated.View>

		<MainButton
			onClick={() => {
				appendAppState(GameModeType.Classic);
			}}
			backgroundColor={pixelColors.gold}
			title={"클래식 ∞"}
			flavorText={"줄을 채워 깨는 기본 모드"}
			idleBounce={true}
		/>
		<MainButton
			onClick={() => {
				appendAppState(GameModeType.Chaos);
			}}
			backgroundColor={pixelColors.inset}
			title={"카오스 !?"}
			flavorText={"10x10 판, 손패 5개!?"}
			style={{ borderColor: pixelColors.line }}
			textStyle={{ color: pixelColors.text }}
			idleBounceRotate={true}
		/>
		<MainButton onClick = {() => {
			appendAppState(MenuStateType.TODO)
		}} backgroundColor={pixelColors.green} title={"오늘의 할 일"} />
		<MainButton onClick = {() => {
			appendAppState(MenuStateType.HIGH_SCORES)
		}} backgroundColor={pixelColors.woodMid} title={"최고 기록"} textStyle={{ color: pixelColors.text }} />
		<MainButton onClick = {() => {
			appendAppState(MenuStateType.OPTIONS)
		}} backgroundColor={pixelColors.woodMid} title={"설정"} textStyle={{ color: pixelColors.text }} />

		<Animated.Text entering={FadeIn} style={styles.footer}>
			베타 버전
		</Animated.Text>
	</View>
}

function MainButton({
	style,
	textStyle,
	backgroundColor,
	title,
	flavorText,
	idleBounce,
	idleBounceRotate,
	onClick,
}) {
	const scale = useSharedValue(1);
	const idleAnimTranslateY = useSharedValue(0);
	const hoverAnimTranslateY = useSharedValue(0);
	const translateY = useDerivedValue(() => {
		return idleAnimTranslateY.value + hoverAnimTranslateY.value; 
	});
	const rotationDeg = useSharedValue(0);

	const animatedStyle = useAnimatedStyle(() => {
		return {
			transform: [
				{ translateY: translateY.value },
				{ rotate: `${rotationDeg.value}deg` },
				{ scale: scale.value }
			]
		};
	});

	useEffect(() => {
		const idleBounceTotalTime = 3700;
		if (idleBounce) {
			idleAnimTranslateY.value = withRepeat(
				withSequence(
					withDelay(2500, withTiming(-30, { duration: 200 })),
					withTiming(0, { duration: 1000, easing: Easing.bounce }),
				),
				1000,
			);
		} else if (idleBounceRotate) {
			const amplitude = 10;
			const steps = 5;
			const stepDuration = 160;
			const anims = [];
			for (let i = 0; i < steps; i++) {
				let deg;
				if (i == steps - 1) {
					deg = 0;
				} else {
					deg = i % 2 == 0 ? -amplitude : amplitude;
				}
				anims.push(
					withTiming(deg, { duration: stepDuration, easing: Easing.cubic }),
				);
			}

			rotationDeg.value = withRepeat(
				withDelay(
					idleBounceTotalTime - stepDuration * steps,
					withSequence(...anims),
				),
				1000,
			);
		}
	}, []);

	const onPress = () => {
		scale.value = withSequence(withTiming(1.25, { duration: 200 }), withTiming(1, { duration: 200 }));
		if (onClick)
			onClick();
	}
	
	const onHoverIn = () => {
		hoverAnimTranslateY.value = withSpring(-10, {duration: 400});
	}
	
	const onHoverOut = () => {
		hoverAnimTranslateY.value = withSpring(0, {duration: 400});
	}
	
	return (
		<Pressable style={styles.buttonPressable} onPress={onPress} onHoverIn={onHoverIn} onHoverOut={onHoverOut}>
			<Animated.View
				key={title}
				style={[
					styles.button,
					{ backgroundColor },
					animatedStyle,
					style ? style : {},
				]}
			>
				<Text style={[styles.buttonText, textStyle ? textStyle : {}]}>
					{title}
				</Text>
				{flavorText && (
					<Text style={[styles.buttonFlavorText, textStyle ? textStyle : {}]}>
						{flavorText}
					</Text>
				)}
			</Animated.View>
		</Pressable>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		alignItems: "center",
		justifyContent: "center",
		width: '100%',
		height: '100%',
		backgroundColor: 'rgba(31, 23, 38, 0.88)'
	},
	logoRow: {
		flexDirection: "row",
		alignItems: "center",
		gap: 12,
		marginBottom: 50,
	},
	logoIcon: {
		width: 44,
		height: 44,
	},
	logo: {
		fontSize: 44,
		fontWeight: "900",
		letterSpacing: 2,
		color: pixelColors.text,
		textAlign: "center",
	},
	button: {
		width: "100%",
		height: "100%",
		justifyContent: "center",
		alignItems: "center",
		marginBottom: 20,
		borderWidth: 3,
		borderColor: pixelColors.woodDark
	},
	buttonPressable: {
		width: "80%",
		height: 60,
		justifyContent: "center",
		alignItems: "center",
		marginBottom: 20,
		maxWidth: 420
	},
	buttonText: {
		fontSize: 22,
		fontWeight: "900",
		color: pixelColors.textDark,
		textAlign: 'center'
	},
	buttonFlavorText: {
		fontSize: 12,
		fontWeight: "700",
		color: pixelColors.textDark,
		textAlign: 'center'
	},
	footer: {
		fontSize: 14,
		color: pixelColors.sub,
		position: "absolute",
		bottom: 20,
	},
});
