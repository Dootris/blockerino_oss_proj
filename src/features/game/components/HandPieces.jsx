import { DRAG_JUMP_LENGTH, GRID_BLOCK_SIZE, HAND_BLOCK_SIZE } from "@/src/features/game/domain/Board";
import { createFilledBlockStyle } from "@/src/features/game/domain/Piece";
import { useDraggable } from "@mgcrea/react-native-dnd";
import { StyleSheet, Text, View } from "react-native";
import Animated, { runOnJS, useAnimatedStyle } from "react-native-reanimated";
import { pixelColors as C } from "@/src/shared/utils/Color";

export default function HandPieces({ hand, extraCount, message }) {
	const handSize = hand.value.length;
	const handPieces = [];
	for (let i = 0; i < handSize; i++) {
		// we'll make a 5x5 grid to store the piece data to come
		const pieceBlocks = [];
		// create all blocks
		for (let y = 0; y < 5; y++) {
			for (let x = 0; x < 5; x++) {
				const animatedStyle = useAnimatedStyle(() => {
					const piece = hand.value[i];
					if (piece == null) {
						return {
							// default
							opacity: 0
						};
					}
					const pieceHeight = piece.matrix.length;
					const pieceWidth = piece.matrix[0].length;

					let style = {};
					if (x > pieceWidth - 1 || y > pieceHeight - 1 || piece.matrix[y][x] == 0) {
						style = {
							opacity: 0
						}
					} else {
						style = {
							top: y * GRID_BLOCK_SIZE,
							left: x * GRID_BLOCK_SIZE,
							width: GRID_BLOCK_SIZE,
							height: GRID_BLOCK_SIZE,
							...createFilledBlockStyle(piece.color),
							opacity: 1
						}
					}

					return style;
				})
				pieceBlocks.push(<Animated.View key={`p${x},${y}`} style={[styles.emptyBlock, animatedStyle]}></Animated.View>)
			}
		}

		const id = String(i)

		// style of the piece div
		const animatedStyle = (sleeping, dragging, acting, offset, hand) => {
			"worklet";
			const piece = hand[i];
			if (piece == null) {
				return {
					bottom: 0,
					transform: [
						{
							translateX: 0
						},
						{
							translateY: 0
						},
						{
							scale: HAND_BLOCK_SIZE / GRID_BLOCK_SIZE
						}
					]
				}
			}
			const zIndex = dragging ? 999 : acting ? 998 : 1;

			const pieceHeight = piece.matrix.length;
			const pieceWidth = piece.matrix[0].length;

			const style = {
				width: pieceWidth * GRID_BLOCK_SIZE,
				height: pieceHeight * GRID_BLOCK_SIZE,
				opacity: 1,
				zIndex,
				bottom: dragging ? DRAG_JUMP_LENGTH : 0,
				transform: [
					{
						translateX:
							dragging || acting
								? offset.x.value
								: 0,
					},
					{
						translateY:
							dragging || acting
								? offset.y.value
								: 0,
					},
					{
						scale: dragging ? 1 : HAND_BLOCK_SIZE / GRID_BLOCK_SIZE
					},
				]
			};

			return style;
		};

		handPieces.push(
			<View key={"v" + i} style={styles.piece}>
				<PieceDraggable id={id} key={`${i}`} createStyle={animatedStyle} hand={hand}>
					{pieceBlocks}
				</PieceDraggable>
			</View>
		)
	}

		return (
		<View style={[styles.bag, { width: Math.max(240, handSize * HAND_BLOCK_SIZE * 5 + 40) }]}>
			<Text style={styles.bagLabel}>BAG</Text>
			{extraCount > 0 && <Text style={styles.extraText}>+{extraCount}개</Text>}
			<View style={[styles.hand, { width: handSize * HAND_BLOCK_SIZE * 5 }]}>{handPieces}</View>
			{message != null && <Text style={styles.message}>{message}</Text>}
		</View>
	);
}

function PieceDraggable({ children, id, createStyle, hand, ...otherProps }) {
	const { props, offset, state, setNodeLayout } = useDraggable({
		id,
	});

	// internally of react-native-dnd, the cache of this draggable's layout is only updated in onLayout
	// reanimated styles/animated styles do not call onLayout
	// because of above, react-native-dnd does not see width or height changes and collisions become off
	// below is a very hacky fix
	const updateLayout = () => {
		setNodeLayout(null);
	}

	const animatedStyle = useAnimatedStyle(() => {
		runOnJS(updateLayout)();
		const isSleeping = state.value === "sleeping"; // Should not animate if sleeping
		const isActive = state.value === "dragging";
		const isActing = state.value === "acting";
		return createStyle(isSleeping, isActive, isActing, offset, hand.value);
	}, [state, hand]);

	return <Animated.View {...props} style={animatedStyle} {...otherProps}>
		{children}
	</Animated.View>
}

const styles = StyleSheet.create({
	emptyBlock: {
		width: GRID_BLOCK_SIZE,
		height: GRID_BLOCK_SIZE,
		margin: 0,
		borderWidth: 1,
		borderRadius: 0,
		position: 'absolute',
		justifyContent: 'center',
		alignItems: 'center',
	},
		bag: {
		marginTop: 16,
		width: 240,
		height: HAND_BLOCK_SIZE * 5 + 36,
		justifyContent: 'center',
		alignItems: 'center',
		alignSelf: 'center',
		backgroundColor: C.woodMid,
		borderWidth: 4,
		borderColor: C.woodDark,
		borderRadius: 6,
	},
	bagLabel: {
		position: 'absolute',
		top: 4,
		left: 8,
		color: C.stud,
		fontFamily: 'Silkscreen',
		fontSize: 11,
	},
	extraText: {
		position: 'absolute',
		top: 4,
		right: 8,
		color: C.gold,
		fontFamily: 'Silkscreen',
		fontSize: 13,
	},
	message: {
		position: 'absolute',
		color: C.text,
		fontSize: 15,
		fontWeight: '900',
		textAlign: 'center',
	},
	hand: {
			flexDirection: 'row',
		justifyContent: 'center',
		alignItems: 'center',
		width: HAND_BLOCK_SIZE * 5,
		height: HAND_BLOCK_SIZE * 5,
	},
	piece: {
		width: HAND_BLOCK_SIZE * 5,
		height: HAND_BLOCK_SIZE * 5,
		position: 'relative',
		justifyContent: 'center',
		alignItems: 'center'
	}
})