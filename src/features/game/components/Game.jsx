import { getBlockCount } from '@/src/features/game/domain/Piece';
import { DndProvider } from '@mgcrea/react-native-dnd';
import React, { useEffect } from 'react';
import { Platform, SafeAreaView, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView, State } from 'react-native-gesture-handler';
import { ReduceMotion, runOnJS, useSharedValue } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { BoardBlockType, GRID_BLOCK_SIZE, JS_emptyPossibleBoardSpots, START_EMPTY_ROWS, START_VISIBLE_HEIGHT, applyGravity, breakLines, clearHoverBlocks, countEmptyTopRows, createPossibleBoardSpots, digDown, emptyPossibleBoardSpots, newStartBoard, placePieceOntoBoard, updateHoveredBreaks } from '@/src/features/game/domain/Board';
import { StatsGameHud, StickyGameHud } from '@/src/features/game/components/GameHud';
import BlockGrid from '@/src/features/game/components/BlockGrid';
import { createRandomHand, createRandomHandWorklet } from '@/src/features/game/domain/Hand';
import HandPieces from '@/src/features/game/components/HandPieces';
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
	const handSize = gameMode == GameModeType.Chaos ? 5 : 3;
	const board = useSharedValue(newStartBoard(boardWidth, boardHeight));
	const visibleHeight = useSharedValue(START_VISIBLE_HEIGHT);
	const depth = useSharedValue(0);
	const draggingPiece = useSharedValue(null);
	const possibleBoardDropSpots = useSharedValue(JS_emptyPossibleBoardSpots(boardWidth, boardHeight));
	const hand = useSharedValue(createRandomHand(handSize, START_EMPTY_ROWS));
	const score = useSharedValue(0);
	const combo = useSharedValue(0);
	// How many moves ago was the last broken line?
	const lastBrokenLine = useSharedValue(0);

	const scoreStorageId = useSharedValue(undefined);

	useEffect(() => {
		if (scoreStorageId.value != undefined)
			return;
		createHighScore({score: score.value, date: new Date().getTime(), type: gameMode}).then((id) => {
			scoreStorageId.value = id;
		});
	}, [scoreStorageId]);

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

			let linesBroken = 0;
			let brokenRows = breakLines(newBoard, visibleHeight.value);
			while (brokenRows.length > 0) {
				linesBroken += brokenRows.length;
				depth.value += brokenRows.length;
				visibleHeight.value = digDown(newBoard, brokenRows, visibleHeight.value, depth.value);
				applyGravity(newBoard, visibleHeight.value);
				brokenRows = breakLines(newBoard, visibleHeight.value);
			}

			// add score from placing block
			const pieceBlockCount = getBlockCount(piece);
			score.value += pieceBlockCount;
			if (linesBroken > 0) {
				lastBrokenLine.value = 0;
				combo.value += linesBroken;
				// line break score + combo multiplier stuff
				score.value += linesBroken * boardWidth * (combo.value / 2) * pieceBlockCount;
			} else {
				lastBrokenLine.value++;
				if (lastBrokenLine.value >= handSize) {
					combo.value = 0;
				}
			}
			if (scoreStorageId)
				runOnJS(updateHighScore)(scoreStorageId.value, {score: score.value, date: new Date().getTime(), type: gameMode});
			
			const newHand = [...hand.value];
			newHand[draggingPiece.value] = null;

			// is hand empty?
			let empty = true
			for (let i = 0; i < handSize; i++) {
				if (newHand[i] != null) {
					empty = false;
					break;
				}
			}
			if (empty) {
				const maxPieceHeight = Math.max(1, countEmptyTopRows(newBoard, visibleHeight.value));
				hand.value = createRandomHandWorklet(handSize, maxPieceHeight);
			} else {
				hand.value = newHand;
			}
			board.value = newBoard;
		} else {
			board.value = clearHoverBlocks([...board.value]);
		}
		draggingPiece.value = null;
		possibleBoardDropSpots.value = emptyPossibleBoardSpots(boardWidth, boardHeight);
	};

	const handleBegin = (event, meta) => {
		"worklet";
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
				<View style={styles.root}>
					<StickyGameHud gameMode={gameMode} score={score}></StickyGameHud>
					<DndProvider shouldDropWorklet={pieceOverlapsRectangle} springConfig={SPRING_CONFIG_MISSED_DRAG} onBegin={handleBegin} onFinalize={handleFinalize} onDragEnd={handleDragEnd} onUpdate={handleUpdate}>
						<StatsGameHud score={score} combo={combo} lastBrokenLine={lastBrokenLine} hand={hand} depth={depth}></StatsGameHud>
						<BlockGrid board={board} possibleBoardDropSpots={possibleBoardDropSpots} hand={hand} draggingPiece={draggingPiece} visibleHeight={visibleHeight}></BlockGrid>
						<HandPieces hand={hand}></HandPieces>
					</DndProvider>
				</View>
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
	}
})

export default Game;