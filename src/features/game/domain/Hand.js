import { getRandomPiece, getRandomPieceWorklet } from "./Piece";

export function createRandomHand(size) {
	const hand = new Array(size);
	for (let i = 0; i < size; i++) {
		hand[i] = getRandomPiece();
	}
	return hand;
}

export function createRandomHandWorklet(size) {
	"worklet";
	const hand = new Array(size);
	for (let i = 0; i < size; i++) {
		hand[i] = getRandomPieceWorklet();
	}
	return hand;
}