import { useEffect, useState } from "react"
import { Pressable, StyleSheet, Text, View } from "react-native"
import Animated, { interpolateColor, runOnJS, useAnimatedReaction, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withSpring, withTiming } from "react-native-reanimated"
import { MenuStateType, useAppState } from "@/src/features/state/useAppState";
import { getHighScores } from "@/src/infrastructure/Storage";
import { colorToHex } from "@/src/shared/utils/Color";
import { COMBO_WINDOW, getStage } from "@/src/features/game/domain/Board";
import { useAtomValue } from "jotai";
import { goldAtom } from "@/src/state/useGold";

const comboBarGoodColor = colorToHex({r: 0, g: 255, b: 0});
const comboBarBadColor = colorToHex({r: 255, g: 51, b: 51});

export function StatsGameHud({ score, combo, lastBrokenLine, hand, depth, showPush }) {
	const [scoreText, setScoreText] = useState("0");
	const scoreAnimValue = useSharedValue(0); // stores the score, used to interpolate the number for animation
	const [depthText, setDepthText] = useState("0");
	const gold = useAtomValue(goldAtom);

	useAnimatedReaction(() => {
		return depth.value;
	}, (current, _prev) => {
		runOnJS(setDepthText)(String(current));
	})

	useAnimatedReaction(() => {
		return score.value;
	}, (current, prev) => {
		scoreAnimValue.value = withTiming(current, { duration: 200 });
	})
	
	useAnimatedReaction(() => {
		return scoreAnimValue.value
	}, (current, _prev) => {
		runOnJS(setScoreText)(String(Math.floor(current)));
	})

	return <>
		<View style={styles.hudContainer}>
			<View style={styles.scoreContainer}>
				<Text style={{
					color: 'white',
					fontFamily: 'Silkscreen',
					fontSize: 50,
					fontWeight: '100',
					textShadowColor: 'rgb(0, 0, 0)',
					textShadowOffset: { width: 3, height: 3 },
					textShadowRadius: 10,
					alignSelf: 'center'
				}}>{scoreText}</Text>
				<Text style={styles.depthText}>STAGE {getStage(Number(depthText))} · 깊이 {depthText}m · <Text style={styles.goldText}>{gold ?? 0}G</Text></Text>
			</View>
			<ComboBar lastBrokenLine={lastBrokenLine} handSize={COMBO_WINDOW} showPush={showPush}></ComboBar>
		</View>
	</>
};

function ComboBar({ lastBrokenLine, handSize, showPush }) {
	const fillPercentage = useSharedValue(100);
	const [pushLeft, setPushLeft] = useState(handSize);
	
	useAnimatedReaction(() => {
		return lastBrokenLine.value
	}, (_cur, _prev) => {
		'worklet';
		runOnJS(setPushLeft)(handSize - lastBrokenLine.value);
		fillPercentage.value = withSpring((1 - lastBrokenLine.value / handSize) * 100, {
			duration: 800,
			overshootClamping: true
		})
	})
	const animatedStyle = useAnimatedStyle(() => {
		return {
			width: `${fillPercentage.value}%`,
			backgroundColor: interpolateColor(fillPercentage.value / 100, [0, 1/5, 1], ['transparent', comboBarBadColor, comboBarGoodColor]),
			transform: [
				{
					scale: lastBrokenLine.value == handSize - 1 ? withRepeat(
						withDelay(500, withRepeat(withSequence(withTiming(1.1), withTiming(1)), 2))
					, 1000) : 1
				}
			]
		};
	}, [fillPercentage]);

	return (
		<View style={styles.pushGauge}>
			<View style={styles.comboBarParent}>
				<Animated.View style={[styles.comboBar, animatedStyle]} />
			</View>
			{showPush && <Text style={styles.pushText}>지형 밀림까지 {pushLeft}턴</Text>}
		</View>
	);
};

export function StickyGameHud({gameMode, score}) {
	const [ highestScore, setHighestScore ] = useState(0);
	const [ scoreState, setScoreState ] = useState(score.value);

	useEffect(() => {
		getHighScores(gameMode, true, true).then((highScores) => {
			if (highScores.length == 0)
				return;
			setHighestScore(highScores[0].score);
		});
	}, [setHighestScore]);
	
	useAnimatedReaction(() => {
		return score.value;
	}, (cur, prev) => {
		runOnJS(setScoreState)(score.value);
	});

	return <>
		<Text style={styles.highScoreLabel}>{"👑" + Math.max(scoreState, highestScore)}</Text>
		<SettingsButton></SettingsButton>
	</>
}

function SettingsButton() {
	const [_appState, _setAppState, appendAppState ] = useAppState();

	return <Pressable onPress={() => {appendAppState(MenuStateType.OPTIONS)}} style={styles.settingsButton}>
		<Text style={styles.settingsEmoji}>
			{"⚙️"}
		</Text>
	</Pressable>
}

const styles = StyleSheet.create({
		depthText: {
		color: 'white',
		fontFamily: 'Silkscreen',
		fontSize: 20,
		alignSelf: 'center'
	},
	goldText: {
		color: '#F2B93B'
	},
	settingsButton: {
		width: 50,
		height: 50,
		borderRadius: 18,
		backgroundColor: 'rgba(20, 20, 20, 0.8)',
		justifyContent: 'center',
		alignItems: 'center',
		position: 'absolute',
		alignSelf: 'flex-end',
		zIndex: 1000,
		top: 50,
		right: 50
	},
	settingsEmoji: {
		color: 'white',
		fontSize: 30
	},
	highScoreLabel: {
		color: 'rgb(240, 175, 12)',
		fontFamily: 'Silkscreen',
		fontSize: 35,
		fontWeight: '100',
		position: 'absolute',
		top: 50,
		left: 50
	},
	hudContainer: {
		width: '100%',
		height: 120,
		justifyContent: 'center',
		alignItems: 'center',
	},
	scoreContainer: {
		width: '100%',
		height: 54,
		justifyContent: 'center',
		alignItems: 'center',
		marginTop: 14,
		marginBottom: 14,
	},
		pushGauge: {
		width: '100%',
		alignItems: 'center',
	},
	pushText: {
		color: 'white',
		fontSize: 12,
		fontWeight: '900',
		marginTop: 2,
	},

	comboBarParent: {
		width: '100%',
		height: 16,
		borderWidth: 2,
		borderRadius: 10,
		borderColor: 'gray',
		zIndex: 100,
	},
	comboBar: {
		height: 12,
		borderRadius: 10,
		backgroundColor: 'blue',
		zIndex: 99,
		position: 'absolute'
	},
	hudLabel: {
		color: 'white',
		fontFamily: 'Silkscreen',
		fontWeight: '900',
		fontSize: 30,
		marginLeft: 2,
		alignSelf: 'flex-start',
		position: 'absolute',
	}
})