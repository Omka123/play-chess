"use client";
import { useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import Board from './Board';
import { openingLine, openingPgn } from '@/lib/openingLibrary';

export default function OpeningStudy({ study }) {
  const { moves, fens } = useMemo(() => openingLine(study), [study]);
  const [ply, setPly] = useState(moves.length);
  const [practice, setPractice] = useState(false);
  const [orient, setOrient] = useState('w');
  const [message, setMessage] = useState('Step through the reference line, or test your recall.');
  const game = useMemo(() => new Chess(fens[ply]), [fens, ply]);
  function play(from, to, promotion) {
    let move;
    try { move = new Chess(fens[ply]).move({ from, to, promotion: promotion || 'q' }); } catch { return; }
    const expected = moves[ply];
    if (move.from !== expected.from || move.to !== expected.to || move.promotion !== expected.promotion) {
      setMessage(`${move.san} is legal, but this study follows a different reference move. This is a recall exercise, not an engine judgment.`);
      return;
    }
    setPly(ply + 1);
    setMessage(ply + 1 === moves.length ? 'Reference line completed. Explain the resulting position before starting again.' : 'Reference move recalled. Continue for the other side.');
  }
  async function copyFen() {
    try { await navigator.clipboard.writeText(fens[ply]); setMessage('FEN copied. Paste it into Analysis to investigate alternatives.'); }
    catch { setMessage('Copy the FEN from the text field below.'); }
  }
  function download() {
    const url = URL.createObjectURL(new Blob([openingPgn(study)], { type: 'application/x-chess-pgn' }));
    const link = document.createElement('a'); link.href = url; link.download = `${study.slug}.pgn`; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return <section className="opening-tool" aria-label="Interactive opening study">
    <div className="opening-board"><Board game={game} orient={orient} lastMove={ply ? moves[ply - 1] : null} canMove={practice && ply < moves.length} myColor={game.turn()} onMove={play} /></div>
    <div className="opening-controls"><h2>{practice ? 'Recall the reference line' : 'Explore the move order'}</h2><p>Move {ply} of {moves.length} half-moves · {game.turn() === 'w' ? 'White' : 'Black'} to move</p>
      <div className="opening-buttons"><button onClick={() => { setPractice(false); setPly(0); }}>Start position</button><button disabled={ply === 0} onClick={() => { setPractice(false); setPly(ply - 1); }}>Previous</button><button disabled={ply === moves.length} onClick={() => { setPractice(false); setPly(ply + 1); }}>Next</button><button onClick={() => { setPractice(false); setPly(moves.length); }}>Final position</button></div>
      <div className="opening-buttons"><button className="primary" onClick={() => { setPly(0); setPractice(true); setMessage('Play the reference moves for both sides. Use Hint whenever needed.'); }}>Practise this line</button><button disabled={!practice || ply === moves.length} onClick={() => setMessage(`Reference move: ${moves[ply].san}`)}>Hint</button><button onClick={() => setOrient(orient === 'w' ? 'b' : 'w')}>Flip board</button></div>
      <p role="status" aria-live="polite">{message}</p><p>Other legal moves can be playable. These catalogue lines are examples, not forced solutions or engine recommendations.</p>
      <div className="opening-buttons"><button onClick={copyFen}>Copy FEN</button><button onClick={download}>Download PGN</button></div><label>Current position FEN<textarea readOnly value={fens[ply]} rows={3} /></label>
    </div>
  </section>;
}
