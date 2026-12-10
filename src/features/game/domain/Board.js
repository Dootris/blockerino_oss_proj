import { getRandomPieceColor } from "./Piece";

export const GRID_BLOCK_SIZE = 36;
export const HAND_BLOCK_SIZE = 22;
export const HITBOX_SIZE = 12;
export const DRAG_JUMP_LENGTH = 116;
export const START_VISIBLE_HEIGHT = 3;
export const START_EMPTY_ROWS = 2;
export const MAX_TERRAIN_ROWS = 3;
export const FALL_ANIMATION_TIME = 500;
export const BREAK_ANIMATION_TIME = 500;
export const STAGE_DEPTH = 12;
export const STAGE_BANNER_TIME = 2000;
export const COMBO_WINDOW = 3;
export const GOLD_BLOCK_REWARD = 100;

const TERRAIN_COLORS = {
  dirt: { r: 134, g: 89, b: 55 },
  stone: { r: 120, g: 120, b: 128 },
  gold: { r: 240, g: 190, b: 40 },
};

export const BoardBlockType = {
  EMPTY: 0,
  HOVERED: 1,
  HOVERED_BREAK_FILLED: 2,
  HOVERED_BREAK_EMPTY: 3,
  FILLED: 4,
};

export function newEmptyBoard(boardWidth, boardHeight) {
  return new Array(boardHeight).fill(null).map(() => {
    return new Array(boardWidth).fill(null).map(() => {
      return {
        blockType: BoardBlockType.EMPTY,
        color: getRandomPieceColor(), // used in the load up animation where blocks show on the grid
        hoveredBreakColor: { r: 0, g: 0, b: 0 },
        terrain: null,
        moveId: 0,
        moveFrom: 0,
        breakId: 0,
      };
    });
  });
}

export function createTerrainBlock(depth) {
  "worklet";
  let terrain = "dirt";
  if (depth >= 10) {
    terrain = "stone";
  }
  if (Math.random() < 0.1) {
    terrain = "gold";
  }
  return {
    blockType: BoardBlockType.FILLED,
    color: TERRAIN_COLORS[terrain],
    hoveredBreakColor: { r: 0, g: 0, b: 0 },
    terrain: terrain,
    moveId: 0,
    moveFrom: 0,
    breakId: 0,
  };
}

export function createTerrainRow(boardWidth, depth) {
  "worklet";
  const row = [];
  for (let x = 0; x < boardWidth; x++) {
    row.push(createTerrainBlock(depth));
  }
  const holeCount = 1 + Math.floor(Math.random() * 3);
  let madeHoles = 0;
  while (madeHoles < holeCount) {
    const x = Math.floor(Math.random() * boardWidth);
    if (row[x].blockType == BoardBlockType.FILLED) {
      row[x].blockType = BoardBlockType.EMPTY;
      row[x].terrain = null;
      madeHoles++;
    }
  }
  return row;
}

export function newStartBoard(boardWidth, boardHeight) {
  const board = newEmptyBoard(boardWidth, boardHeight);
  for (let y = START_EMPTY_ROWS; y < boardHeight; y++) {
    board[y] = createTerrainRow(boardWidth, y - START_EMPTY_ROWS);
  }
  return board;
}

export function emptyPossibleBoardSpots(
  boardWidth,
  boardHeight,
) {
  "worklet";
  return new Array(boardHeight).fill(null).map(() => {
    return new Array(boardWidth).fill(null).map(() => {
      return 0;
    });
  });
}

export function JS_emptyPossibleBoardSpots(
  boardWidth,
  boardHeight,
) {
  return new Array(boardHeight).fill(null).map(() => {
    return new Array(boardWidth).fill(null).map(() => {
    });
  });
}
export function createPossibleBoardSpots(
  board,
  piece,
  visibleHeight,
) {
  "worklet";
  const boardHeight = board.length;
  const boardWidth = board[0].length;

  if (piece == null) {
    return [];
  }
  const pieceHeight = piece.matrix.length;
  const pieceWidth = piece.matrix[0].length;
  const fitPositions = emptyPossibleBoardSpots(boardWidth, boardHeight);

   for (let boardY = 0; boardY <= visibleHeight - pieceHeight; boardY++) {
    for (let boardX = 0; boardX <= boardWidth - pieceWidth; boardX++) {
      let canFit = true;

      for (let pieceY = 0; pieceY < pieceHeight; pieceY++) {
        for (let pieceX = 0; pieceX < pieceWidth; pieceX++) {
          if (
            piece.matrix[pieceY][pieceX] === 1 &&
            board[boardY + pieceY][boardX + pieceX].blockType ==
              BoardBlockType.FILLED
          ) {
            canFit = false;
            break;
          }
        }
        if (!canFit) break;
      }

      if (canFit) {
        fitPositions[boardY][boardX] = 1;
      }
    }
  }

  return fitPositions;
}

export function clearHoverBlocks(board) {
  "worklet";
  const boardHeight = board.length;
  const boardWidth = board[0].length;

  for (let y = 0; y < boardHeight; y++) {
    for (let x = 0; x < boardWidth; x++) {
      const blockType = board[y][x].blockType;
      if (
        blockType == BoardBlockType.HOVERED ||
        blockType == BoardBlockType.HOVERED_BREAK_EMPTY
      ) {
        board[y][x].blockType = BoardBlockType.EMPTY;
      } else if (blockType == BoardBlockType.HOVERED_BREAK_FILLED) {
        board[y][x].blockType = BoardBlockType.FILLED;
      }
    }
  }
  return board;
}

export function placePieceOntoBoard(
  board,
  piece,
  dropX,
  dropY,
  blockType,
) {
  "worklet";
  for (let y = 0; y < piece.matrix.length; y++) {
    for (let x = 0; x < piece.matrix[0].length; x++) {
      if (piece.matrix[y][x] == 1) {
        board[dropY + y][dropX + x].blockType = blockType;
        board[dropY + y][dropX + x].color = piece.color;
      }
    }
  }
}

export function applyGravity(board, visibleHeight) {
  "worklet";
  const boardWidth = board[0].length;
  for (let x = 0; x < boardWidth; x++) {
    let landingY = -1;
    for (let y = visibleHeight - 1; y >= 0; y--) {
      const block = board[y][x];
      if (block.terrain != null) {
        landingY = -1;
      } else if (block.blockType == BoardBlockType.EMPTY) {
        if (landingY == -1) {
          landingY = y;
        }
      } else if (landingY != -1) {
        board[landingY][x].blockType = block.blockType;
        board[landingY][x].color = block.color;
                if (block.blockType == BoardBlockType.FILLED) {
          board[landingY][x].moveId = Math.random() + 1;
          board[landingY][x].moveFrom = landingY - y;
        }
        block.blockType = BoardBlockType.EMPTY;
        landingY--;
      }
    }
  }
}

export function updateHoveredBreaks(
  board,
  piece,
  dropX,
  dropY,
  visibleHeight,
) {
  "worklet";
  const boardWidth = board[0].length;
  placePieceOntoBoard(board, piece, dropX, dropY, BoardBlockType.HOVERED);
  applyGravity(board, visibleHeight);

  const rowsToClear = [];

  for (let row = 0; row < visibleHeight; row++) {
    if (
      board[row].every(
        (cell) =>
          cell.blockType == BoardBlockType.FILLED ||
          cell.blockType == BoardBlockType.HOVERED,
      )
    ) {
      rowsToClear.push(row);
    }
  }

  for (let i = 0; i < rowsToClear.length; i++) {
    const row = rowsToClear[i];
    for (let col = 0; col < boardWidth; col++) {
      if (board[row][col].blockType == BoardBlockType.FILLED) {
        board[row][col].blockType = BoardBlockType.HOVERED_BREAK_FILLED;
        board[row][col].hoveredBreakColor = piece.color;
      } else {
        board[row][col].blockType = BoardBlockType.HOVERED_BREAK_EMPTY;
      }
    }
  }
}

export function breakLines(board, visibleHeight) {
  "worklet";
  const boardWidth = board[0].length;
  const brokenRows = [];

  for (let row = 0; row < visibleHeight; row++) {
    if (board[row].every((cell) => cell.blockType == BoardBlockType.FILLED)) {
      brokenRows.push(row);
    }
  }

  for (let i = 0; i < brokenRows.length; i++) {
    for (let col = 0; col < boardWidth; col++) {
      board[brokenRows[i]][col].blockType = BoardBlockType.EMPTY;
      board[brokenRows[i]][col].terrain = null;
      board[brokenRows[i]][col].breakId = Math.random() + 1;
    }
  }

  return brokenRows;
}


export function countTerrainRows(board, visibleHeight) {
  "worklet";
  let count = 0;
  for (let y = 0; y < visibleHeight; y++) {
    if (board[y].some((block) => block.terrain != null)) {
      count++;
    }
  }
  return count;
}
export function digDown(board, brokenRows, visibleHeight, depth) {
  "worklet";
  const boardHeight = board.length;
  const boardWidth = board[0].length;
   let newVisibleHeight = visibleHeight;
  const riseId = Math.random() + 1;
  for (let i = brokenRows.length - 1; i >= 0; i--) {
    if (countTerrainRows(board, newVisibleHeight) >= MAX_TERRAIN_ROWS) {
      continue;
    }
    if (newVisibleHeight < boardHeight) {
      newVisibleHeight++;
    } else {
      board.splice(brokenRows[i], 1);
      board.push(createTerrainRow(boardWidth, depth));
      for (let y = brokenRows[i]; y < boardHeight; y++) {
        for (let x = 0; x < boardWidth; x++) {
          const block = board[y][x];
          if (block.moveId == riseId) {
            block.moveFrom -= 1;
          } else {
            block.moveId = riseId;
            block.moveFrom = -1;
          }
          block.breakId = 0;
        }
      }
    }
  }
  return newVisibleHeight;
}
export function findGoldInFullRows(board, visibleHeight) {
  const golds = [];
  for (let y = 0; y < visibleHeight; y++) {
    const isFull = board[y].every((block) => block.blockType == BoardBlockType.FILLED);
    if (!isFull) {
      continue;
    }
    for (let x = 0; x < board[y].length; x++) {
      if (board[y][x].terrain == "gold") {
        golds.push({ x: x, y: y });
      }
    }
  }
  return golds;
}

export function isTopRowFilled(board, visibleHeight) {
  if (visibleHeight < board.length) {
    return false;
  }
  return board[0].some((block) => block.blockType == BoardBlockType.FILLED);
}

export function pushUpTerrain(board, visibleHeight, depth) {
  const boardHeight = board.length;
  const boardWidth = board[0].length;
  if (visibleHeight < boardHeight) {
    return visibleHeight + 1;
  }
  board.shift();
  board.push(createTerrainRow(boardWidth, depth));
  const riseId = Math.random() + 1;
  for (let y = 0; y < boardHeight; y++) {
    for (let x = 0; x < boardWidth; x++) {
      board[y][x].moveId = riseId;
      board[y][x].moveFrom = -1;
      board[y][x].breakId = 0;
    }
  }
  return visibleHeight;
}

export function countEmptyTopRows(board, visibleHeight) {
  "worklet";
  let count = 0;
  for (let y = 0; y < visibleHeight; y++) {
    if (board[y].every((cell) => cell.blockType == BoardBlockType.EMPTY)) {
      count++;
    } else {
      break;
    }
  }
  return count;
}

export function getStage(depth) {
  "worklet";
  return Math.floor(depth / STAGE_DEPTH) + 1;
}

export function canPlacePiece(board, piece, visibleHeight) {
  if (piece == null) {
    return false;
  }
  const spots = createPossibleBoardSpots(board, piece, visibleHeight);
  return spots.some((row) => row.includes(1));
}

export function forEachBoardBlock(board, each) {
  const boardHeight = board.length;
  const boardWidth = board[0].length;
  for (let y = 0; y < boardHeight; y++) {
    for (let x = 0; x < boardWidth; x++) {
      each(board[y][x], x, y);
    }
  }
}