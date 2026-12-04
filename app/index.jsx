import {
	StyleSheet,
	View,
} from "react-native";
import { useFonts } from "expo-font";
import Animated, {
	FadeIn,
	FadeOut,
	ReanimatedLogLevel,
	configureReanimatedLogger,
	ReducedMotionConfig,
	ReduceMotion,
} from "react-native-reanimated";
import React from "react";
import OptionsMenu from "@/src/features/menu/components/OptionsMenu";
import { MenuStateType, useAppState } from "@/src/features/state/useAppState";
import HighScores from "@/src/features/menu/components/HighScoresMenu";
import { PieceParticle } from "@/src/features/game/components/PieceParticle";
import MainPages from "@/src/features/pages/components/MainPages";
import RecordScreen from "@/src/features/record/components/RecordScreen";

configureReanimatedLogger({
	level: ReanimatedLogLevel.warn,
	strict: false,
});

export default function App() {
	const [loaded] = useFonts({
		"Press-Start-2P": require("../assets/fonts/PressStart2P-Regular.ttf"),
		SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
		Silkscreen: require("../assets/fonts/Silkscreen-Regular.ttf"),
		SilkscreenBold: require("../assets/fonts/Silkscreen-Bold.ttf"),
	});

	const [ appState, , appendAppState, popAppState ] = useAppState();

	if (!loaded) return null;

	return (
		<Animated.View entering={FadeIn} exiting={FadeOut} style={styles.container}>
			<ReducedMotionConfig mode={ReduceMotion.Never} />
			{[...Array(25)].map((_, i) => (
				<PieceParticle key={`particle${i}`} />
			))}

			{/* 기본 화면: 게임 / TODO / 상점 페이지 (TODO로 시작) */}
			<View style={styles.fullScreen}>
				<MainPages />
			</View>

			{/* 페이지 위에 겹치는 화면 (AppState 스택): 기록 → 최고 기록 → 설정 순으로 위에 그림 */}
			{ appState.containsState(MenuStateType.RECORD) && (
				<View style={styles.overlay}>
					<RecordScreen
						onClose={popAppState}
						onOpenHighScores={() => appendAppState(MenuStateType.HIGH_SCORES)}
					/>
				</View>
			) }
			{ appState.containsState(MenuStateType.HIGH_SCORES) && <HighScores></HighScores>}
			{ appState.containsState(MenuStateType.OPTIONS) && <OptionsMenu></OptionsMenu> }
		</Animated.View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: "black",
		alignItems: "center",
		justifyContent: "center",
		width: '100%',
		height: '100%'
	},
	fullScreen: {
		width: '100%',
		height: '100%',
	},
	overlay: {
		position: 'absolute',
		top: 0,
		left: 0,
		right: 0,
		bottom: 0,
		zIndex: 50,
		backgroundColor: 'rgba(0, 0, 0, 0.6)',
	}
});
