import { getRandomPiece, getRandomPieceWorklet } from "./Piece";

export function createRandomHand(size, maxHeight) {
	const hand = new Array(size);
	for (let i = 0; i < size; i++) {
		let piece = getRandomPiece();
		while (piece.matrix.length > maxHeight) {
			piece = getRandomPiece();
		}
		hand[i] = piece;
	}
	return hand;
}

export function fitPieceHeight(piece, maxHeight) {
	if (piece.matrix.length <= maxHeight) {
		return piece;
	}
	return createRandomHand(1, maxHeight)[0];
}

export function fillBag(bag, blocks, maxHeight) {
	const newBag = [...bag];
	let shown = newBag.filter((piece) => piece != null).length;
	for (let i = 0; i < newBag.length; i++) {
		if (newBag[i] == null && shown < blocks) {
			newBag[i] = createRandomHand(1, maxHeight)[0];
			shown++;
		}
	}
	return newBag;
}

export function rerollBag(bag, maxHeight) {
	return bag.map((piece) => (piece == null ? null : createRandomHand(1, maxHeight)[0]));
}

export function createRandomHandWorklet(size, maxHeight) {
	"worklet";
	const hand = new Array(size);
	for (let i = 0; i < size; i++) {
		let piece = getRandomPieceWorklet();
		while (piece.matrix.length > maxHeight) {
			piece = getRandomPieceWorklet();
		}
		hand[i] = piece;
	}
	return hand;
}