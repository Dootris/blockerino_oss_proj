import { getBlockCount } from '@/src/features/game/domain/Piece';
import { DndProvider } from '@mgcrea/react-native-dnd';
import React, { useEffect, useRef, useState } from 'react';
import { Platform, SafeAreaView, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView, State } from 'react-native-gesture-handler';
import Animated, { interpolateColor, ReduceMotion, runOnJS, useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { BREAK_ANIMATION_TIME, COMBO_WINDOW, GOLD_BLOCK_REWARD, STAGE_BANNER_TIME, BoardBlockType, FALL_ANIMATION_TIME, GRID_BLOCK_SIZE, JS_emptyPossibleBoardSpots, START_EMPTY_ROWS, START_VISIBLE_HEIGHT, applyGravity, breakLines, canPlacePiece, clearHoverBlocks, countEmptyTopRows, createPossibleBoardSpots, digDown, emptyPossibleBoardSpots, findGoldInFullRows, getStage, isTopRowFilled, newStartBoard, placePieceOntoBoard, pushUpTerrain, updateHoveredBreaks } from '@/src/features/game/domain/Board';
import { StatsGameHud, StickyGameHud } from '@/src/features/game/components/GameHud';
import BlockGrid from '@/src/features/game/components/BlockGrid';
import { createRandomHand, fitPieceHeight } from '@/src/features/game/domain/Hand';
import HandPieces from '@/src/features/game/components/HandPieces';
import StageBanner from '@/src/features/game/components/StageBanner';
import StageBackground from '@/src/features/game/components/StageBackground';
import NextPiece from '@/src/features/game/components/NextPiece';
import GameOverPanel from '@/src/features/game/components/GameOverPanel';
import GoldPopup, { GOLD_POPUP_TIME } from '@/src/features/game/components/GoldPopup';
import { useGold } from '@/src/state/useGold';
import { GameModeType } from '@/src/features/state/useAppState';
import { createHighScore, updateHighScore } from '@/src/infrastructure/Storage';

// layout = active/dragging
const pieceOverlapsRectangle = (layout, other) => {
	"worklet";
	if (other.width == 0 && other.height == 0) {
		return false;
	}

	return (
		layout.x < other.x + other.width &&
		layout.x + GRID_BLOCK_SIZE > other.x &&
		layout.y < other.y + other.height &&
		layout.y + GRID_BLOCK_SIZE > other.y
	);
};

const SPRING_CONFIG_MISSED_DRAG = {
	mass: 1,
	damping: 1,
	stiffness: 500,
	overshootClamping: true,
	restDisplacementThreshold: 0.01,
	restSpeedThreshold: 0.01,
	reduceMotion: ReduceMotion.Never,
}

const STAGE_COLORS = [
	'rgba(80, 52, 30, 0.5)',
	'rgba(60, 60, 66, 0.5)',
	'rgba(28, 30, 52, 0.5)',
	'rgba(70, 18, 10, 0.5)',
	'rgba(58, 28, 82, 0.5)'
];

function decodeDndId(id) {
	"worklet";
	const parts = id.split(",");
	return {x: Number(parts[0]), y: Number(parts[1])}
}

function impactAsyncHelper(style) {
	Haptics.impactAsync(style);
}

function runPiecePlacedHaptic() {
	"worklet";
	runOnJS(impactAsyncHelper)(Haptics.ImpactFeedbackStyle.Light);
}

export const Game = (({gameMode}) => {
	const boardWidth = gameMode == GameModeType.Chaos ? 10 : 8;
	const boardHeight = gameMode == GameModeType.Chaos ? 16 : 14;
	const board = useSharedValue(newStartBoard(boardWidth, boardHeight));
	const visibleHeight = useSharedValue(START_VISIBLE_HEIGHT);
	const depth = useSharedValue(0);
	const draggingPiece = useSharedValue(null);
	const possibleBoardDropSpots = useSharedValue(JS_emptyPossibleBoardSpots(boardWidth, boardHeight));
	const hand = useSharedValue(createRandomHand(1, START_EMPTY_ROWS));
	const nextPiece = useSharedValue(createRandomHand(1, START_EMPTY_ROWS)[0]);
	const score = useSharedValue(0);
	const combo = useSharedValue(0);
	// How many moves ago was the last broken line?
	const lastBrokenLine = useSharedValue(0);

	const scoreStorageId = useSharedValue(undefined);
	const isBusy = useSharedValue(false);
	const [bannerStage, setBannerStage] = useState(null);
	const [gameOver, setGameOver] = useState(null);
	const [goldPopups, setGoldPopups] = useState([]);
	const { addGold } = useGold();
	const pendingStage = useRef(null);
	const shakeX = useSharedValue(0);
	const stageColor = useSharedValue(0);
	const shakeStyle = useAnimatedStyle(() => {
		return {
			transform: [{ translateX: shakeX.value }]
		};
	});

	const showGoldPopups = (golds) => {
		const popups = golds.map((gold) => {
			return { id: Math.random(), x: gold.x, y: gold.y };
		});
		setGoldPopups(popups);
		setTimeout(() => setGoldPopups([]), GOLD_POPUP_TIME);
	};
	const showStageUp = (stage) => {
		setBannerStage(stage);
		stageColor.value = withTiming(Math.min(stage - 1, STAGE_COLORS.length - 1), { duration: 1000 });
		shakeX.value = withSequence(
			withTiming(-10, { duration: 50 }),
			withTiming(10, { duration: 50 }),
			withTiming(-8, { duration: 50 }),
			withTiming(8, { duration: 50 }),
			withTiming(0, { duration: 50 })
		);
		setTimeout(() => {
			setBannerStage(null);
			finishTurn();
		}, STAGE_BANNER_TIME);
	};


	const dealNextPiece = () => {
		const maxPieceHeight = Math.max(1, countEmptyTopRows(board.value, visibleHeight.value));
		hand.value = [fitPieceHeight(nextPiece.value, maxPieceHeight)];
		nextPiece.value = createRandomHand(1, maxPieceHeight)[0];
	};

	const finishTurn = () => {
		if (!canPlacePiece(board.value, hand.value[0], visibleHeight.value)) {
			setGameOver({ score: Math.floor(score.value), depth: depth.value, reason: "가방 블록을 놓을 곳이 없어요" });
			return;
		}
		isBusy.value = false;
	};

		const backgroundStyle = useAnimatedStyle(() => {
		return {
			backgroundColor: interpolateColor(
				stageColor.value,
				[0, 1, 2, 3, 4],
				STAGE_COLORS
			)
		};
	});
	
	useEffect(() => {
		if (scoreStorageId.value != undefined)
			return;
		createHighScore({score: score.value, date: new Date().getTime(), type: gameMode}).then((id) => {
			scoreStorageId.value = id;
		});
	}, [scoreStorageId]);

		const copyBoard = (source) => {
		return source.map((row) => row.map((block) => ({ ...block })));
	};

	const checkBreaks = (pieceBlockCount, isFirstCheck) => {
		const golds = findGoldInFullRows(board.value, visibleHeight.value);
		if (golds.length > 0) {
			addGold(golds.length * GOLD_BLOCK_REWARD);
			showGoldPopups(golds);
		}
		const newBoard = copyBoard(board.value);
		const brokenRows = breakLines(newBoard, visibleHeight.value);
		board.value = newBoard;

		if (brokenRows.length > 0) {
			lastBrokenLine.value = 0;
			combo.value += brokenRows.length;
			score.value += brokenRows.length * boardWidth * (combo.value / 2) * pieceBlockCount;
			setTimeout(() => digAfterBreak(brokenRows, pieceBlockCount), BREAK_ANIMATION_TIME);
			return;
		}

		if (isFirstCheck) {
			lastBrokenLine.value++;
			if (lastBrokenLine.value >= COMBO_WINDOW) {
				combo.value = 0;
			}
		}
		if (scoreStorageId.value != undefined) {
			updateHighScore(scoreStorageId.value, {score: score.value, date: new Date().getTime(), type: gameMode});
		}
				if (lastBrokenLine.value >= COMBO_WINDOW) {
			lastBrokenLine.value = 0;
			pushTerrain();
			return;
		}
		endTurn();
	};

	const pushTerrain = () => {
		if (isTopRowFilled(board.value, visibleHeight.value)) {
			setGameOver({ score: Math.floor(score.value), depth: depth.value, reason: "지형에 밀려 블록이 넘쳤어요" });
			return;
		}
		const newBoard = copyBoard(board.value);
		visibleHeight.value = pushUpTerrain(newBoard, visibleHeight.value, depth.value);
		board.value = newBoard;
		setTimeout(endTurn, FALL_ANIMATION_TIME);
	};

	const endTurn = () => {
		dealNextPiece();
		if (pendingStage.current != null) {
			showStageUp(pendingStage.current);
			pendingStage.current = null;
			return;
		}
		finishTurn();
	};

	const digAfterBreak = (brokenRows, pieceBlockCount) => {
		const newBoard = copyBoard(board.value);
		const oldStage = getStage(depth.value);
		depth.value += brokenRows.length;
		if (getStage(depth.value) > oldStage) {
			pendingStage.current = getStage(depth.value);
		}
		visibleHeight.value = digDown(newBoard, brokenRows, visibleHeight.value, depth.value);
		applyGravity(newBoard, visibleHeight.value);
		board.value = newBoard;
		setTimeout(() => checkBreaks(pieceBlockCount, false), FALL_ANIMATION_TIME);
	};

	const startBreakCheck = (pieceBlockCount) => {
		setTimeout(() => checkBreaks(pieceBlockCount, true), FALL_ANIMATION_TIME);
	};

	const handleDragEnd = ({ active, over }) => {
		"worklet";
		if (over) {
			if (draggingPiece.value == null) {
				return;
			}

			const dropIdStr = over.id.toString();
			const {x: dropX, y: dropY} = decodeDndId(dropIdStr);
			const piece = hand.value[draggingPiece.value];

			// the block is gonna fit, let's place the block
			// we'll do the haptics now
			if (Platform.OS != 'web')
				runPiecePlacedHaptic();

			const newBoard = clearHoverBlocks([...board.value]);

			placePieceOntoBoard(newBoard, piece, dropX, dropY, BoardBlockType.FILLED);
			applyGravity(newBoard, visibleHeight.value);

			const pieceBlockCount = getBlockCount(piece);
			score.value += pieceBlockCount;
			
			hand.value = [null];

			board.value = newBoard;
			isBusy.value = true;
			runOnJS(startBreakCheck)(pieceBlockCount);

		} else {
			board.value = clearHoverBlocks([...board.value]);
		}
		draggingPiece.value = null;
		possibleBoardDropSpots.value = emptyPossibleBoardSpots(boardWidth, boardHeight);
	};

	const handleBegin = (event, meta) => {
		"worklet";
		if (isBusy.value) {return;}
		const handIndex = Number(meta.activeId.toString());
		if (hand.value[handIndex] != null) {
			draggingPiece.value = handIndex;
			possibleBoardDropSpots.value = createPossibleBoardSpots(board.value, hand.value[handIndex], visibleHeight.value);
		}
	};

	const handleFinalize = ({ state }) => {
		"worklet";
		if (state !== State.END) {
			draggingPiece.value = null;
		}
	};

	const handleUpdate = (event, {activeId, activeLayout, droppableActiveId}) => {
		"worklet";
		if (isBusy.value) {return;}

		if (!droppableActiveId) {
			board.value = clearHoverBlocks([...board.value]);
			return;
		}

		if (draggingPiece.value == null) {
			return;
		}

		const dropIdStr = droppableActiveId.toString();
		const {x: dropX, y: dropY} = decodeDndId(dropIdStr);
		const piece = hand.value[draggingPiece.value];

		const newBoard = clearHoverBlocks([...board.value]);
		updateHoveredBreaks(newBoard, piece, dropX, dropY, visibleHeight.value);

		board.value = newBoard
	}
	
	return (        
		<SafeAreaView style={styles.root}>
			<GestureHandlerRootView style={styles.root}>
				<Animated.View style={styles.root}>
					<StageBackground stageColor={stageColor} depth={depth}></StageBackground>
					<Animated.View style={[styles.tint, backgroundStyle]} pointerEvents="none"></Animated.View>
					<StickyGameHud gameMode={gameMode} score={score}></StickyGameHud>
					<DndProvider shouldDropWorklet={pieceOverlapsRectangle} springConfig={SPRING_CONFIG_MISSED_DRAG} onBegin={handleBegin} onFinalize={handleFinalize} onDragEnd={handleDragEnd} onUpdate={handleUpdate}>
						<StatsGameHud score={score} combo={combo} lastBrokenLine={lastBrokenLine} hand={hand} depth={depth}></StatsGameHud>
						<View style={styles.playRow}>
							<Animated.View style={shakeStyle}>
								<BlockGrid board={board} possibleBoardDropSpots={possibleBoardDropSpots} hand={hand} draggingPiece={draggingPiece} visibleHeight={visibleHeight} stageColor={stageColor}></BlockGrid>
									{goldPopups.map((popup) => (
									<GoldPopup key={popup.id} x={popup.x} y={popup.y} amount={GOLD_BLOCK_REWARD}></GoldPopup>
								))}
							</Animated.View>
							<NextPiece nextPiece={nextPiece}></NextPiece>
						</View>
						<HandPieces hand={hand}></HandPieces>
					</DndProvider>
					{bannerStage != null && <StageBanner stage={bannerStage}></StageBanner>}
					{gameOver != null && <GameOverPanel result={gameOver} gameMode={gameMode}></GameOverPanel>}
				</Animated.View>
			</GestureHandlerRootView>
		</SafeAreaView>
	);
})

const styles = StyleSheet.create({
	root: {
		width: '100%',
		flex: 1,
		justifyContent: 'center',
		alignItems: 'center',
		padding: 0,
		overflow: 'hidden',
		backgroundColor: 'rgba(0, 0, 0, 0.4)' 
	},
	playRow: {
		flexDirection: 'row',
		alignItems: 'flex-start',
	},
		tint: {
		position: 'absolute',
		top: 0,
		left: 0,
		right: 0,
		bottom: 0
	}
})

export default Game;