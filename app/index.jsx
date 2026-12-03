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
import Game from "@/src/features/game/components/Game";
import React from "react";
import OptionsMenu from "@/src/features/menu/components/OptionsMenu";
import { MenuStateType, useAppState } from "@/src/features/state/useAppState";
import MainMenu from "@/src/features/menu/components/MainMenu";
import HighScores from "@/src/features/menu/components/HighScoresMenu";
import { PieceParticle } from "@/src/features/game/components/PieceParticle";
import TodoScreen from "@/src/features/todo/components/TodoScreen";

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

	const [ appState, , , popAppState ] = useAppState();

	if (!loaded) return null;

	const gameModeSearch = appState.containsGameMode();
	const gameMode = gameModeSearch ? gameModeSearch.current : undefined;
	const isTodo = appState.current === MenuStateType.TODO;

	const onTodoNavigate = (tab) => {
		if (tab === "game") popAppState();
		// "record": 아직 연결 안 함
	};

	return (
		<Animated.View entering={FadeIn} exiting={FadeOut} style={styles.container}>
			<ReducedMotionConfig mode={ReduceMotion.Never} />
			{[...Array(25)].map((_, i) => (
				<PieceParticle key={`particle${i}`} />
			))}

			{ (appState.containsState(MenuStateType.MENU) && !gameMode && !isTodo) && <MainMenu></MainMenu> }
			{ isTodo && (
				<View style={styles.fullScreen}>
					<TodoScreen onNavigate={onTodoNavigate} />
				</View>
			) }
			{ gameMode && <Game gameMode={gameMode}></Game> }
			{ appState.containsState(MenuStateType.OPTIONS) && <OptionsMenu></OptionsMenu> }
			{ appState.containsState(MenuStateType.HIGH_SCORES) && <HighScores></HighScores>}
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
	}
});
