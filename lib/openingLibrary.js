import { Chess } from 'chess.js';
import { OPENING_STUDIES } from '../data/openingStudies.js';
export { OPENING_STUDIES };
export { OPENING_FAMILIES } from './openingFamilies.js';
const pieces = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
export function openingLine(study) {
  const game = new Chess();
  game.loadPgn(study.pgn);
  const moves = game.history({ verbose: true });
  return { moves, fens: [moves[0].before, ...moves.map(move => move.after)] };
}
export function describeOpeningMove(move) {
  const side = move.color === 'w' ? 'White' : 'Black';
  const game = new Chess(move.after);
  const attacked = game.board().flat().filter(piece => piece && piece.color !== move.color && game.attackers(piece.square, move.color).includes(move.to)).map(piece => `${pieces[piece.type]} on ${piece.square}`);
  let text = `${side} moves the ${pieces[move.piece]} from ${move.from} to ${move.to}`;
  if (move.captured) text += `, capturing a ${pieces[move.captured]}`;
  text += '.';
  if (move.isKingsideCastle() || move.isQueensideCastle()) text += ' Castling also develops the rook toward the centre.';
  if (game.isCheck()) text += ' This gives check: the next move must remove the check.';
  if (attacked.length) text += ` From ${move.to}, it attacks the ${attacked.join(' and the ')}. An attacked piece is not necessarily free to capture; count defenders first.`;
  if (move.piece === 'p') text += ` Compare the newly opened lines with the squares this pawn no longer controls from ${move.from}.`;
  return text;
}
export function openingPgn(study) {
  return `[Event "ChessNexa opening study"]\n[Opening "${study.name.replaceAll('"', '')}"]\n[ECO "${study.eco}"]\n[Result "*"]\n\n${study.pgn} *`;
}
