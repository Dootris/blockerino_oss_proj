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

	const gameModeSearch = appState.containsGameMode();
	const gameMode = gameModeSearch ? gameModeSearch.current : undefined;
	const isTodo = appState.current === MenuStateType.TODO;
	const isRecord = appState.current === MenuStateType.RECORD;

	// 하단 탭 이동: 게임은 메인메뉴로 돌아가고, TODO/기록은 서로 맨 위 화면만 바꿔 끼운다
	const TAB_STATES = { todo: MenuStateType.TODO, record: MenuStateType.RECORD };
	const onTabNavigate = (tab) => {
		if (tab === "game") {
			popAppState();
			return;
		}
		const target = TAB_STATES[tab];
		if (!target || target === appState.current) return;
		popAppState();
		appendAppState(target);
	};

	return (
		<Animated.View entering={FadeIn} exiting={FadeOut} style={styles.container}>
			<ReducedMotionConfig mode={ReduceMotion.Never} />
			{[...Array(25)].map((_, i) => (
				<PieceParticle key={`particle${i}`} />
			))}

			{ (appState.containsState(MenuStateType.MENU) && !gameMode && !isTodo && !isRecord) && <MainMenu></MainMenu> }
			{ isTodo && (
				<View style={styles.fullScreen}>
					<TodoScreen onNavigate={onTabNavigate} />
				</View>
			) }
			{ isRecord && (
				<View style={styles.fullScreen}>
					<RecordScreen onNavigate={onTabNavigate} />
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
