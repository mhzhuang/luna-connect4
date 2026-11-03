import { useMemo, useState } from 'react'
import './sudoku.css'

type SudokuProps = { onBack: () => void }
type Cell = number | null
type Difficulty = 'easy' | 'medium' | 'hard'

const SOLUTION = [
  [5, 3, 4, 6, 7, 8, 9, 1, 2],
  [6, 7, 2, 1, 9, 5, 3, 4, 8],
  [1, 9, 8, 3, 4, 2, 5, 6, 7],
  [8, 5, 9, 7, 6, 1, 4, 2, 3],
  [4, 2, 6, 8, 5, 3, 7, 9, 1],
  [7, 1, 3, 9, 2, 4, 8, 5, 6],
  [9, 6, 1, 5, 3, 7, 2, 8, 4],
  [2, 8, 7, 4, 1, 9, 6, 3, 5],
  [3, 4, 5, 2, 8, 6, 1, 7, 9],
]

// Easy mode: 61 clues, so children mostly practice filling the missing places.
const EASY_PUZZLE: Cell[][] = [
  [5, 3, null, 6, null, 8, null, 1, 2],
  [6, null, 2, 1, 9, null, 3, null, 8],
  [1, 9, 8, null, 4, 2, 5, 6, null],
  [8, 5, null, 7, 6, 1, null, 2, 3],
  [4, null, 6, 8, 5, null, 7, 9, 1],
  [7, 1, 3, null, 2, 4, 8, null, 6],
  [9, 6, null, 5, 3, 7, null, 8, 4],
  [2, null, 7, 4, 1, 9, 6, 3, null],
  [null, 4, 5, 2, null, 6, 1, 7, 9],
]

// Medium has 45 clues. Hard uses a classic unique 30-clue Sudoku.
const MEDIUM_PUZZLE: Cell[][] = [
  [5, 3, 4, null, 7, null, 9, null, null],
  [6, 7, null, 1, 9, 5, null, null, null],
  [1, 9, 8, null, 4, null, null, 6, null],
  [8, 5, null, 7, 6, null, null, null, 3],
  [4, 2, null, 8, null, 3, null, null, 1],
  [7, null, 3, null, 2, 4, null, null, 6],
  [9, 6, null, 5, null, null, 2, 8, null],
  [2, null, 7, 4, 1, 9, null, null, 5],
  [3, 4, null, null, 8, null, null, 7, 9],
]

const HARD_PUZZLE: Cell[][] = [
  [5, 3, null, null, 7, null, null, null, null],
  [6, null, null, 1, 9, 5, null, null, null],
  [null, 9, 8, null, null, null, null, 6, null],
  [8, null, null, null, 6, null, null, null, 3],
  [4, null, null, 8, null, 3, null, null, 1],
  [7, null, null, null, 2, null, null, null, 6],
  [null, 6, null, null, null, null, 2, 8, null],
  [null, null, null, 4, 1, 9, null, null, 5],
  [null, null, null, null, 8, null, null, 7, 9],
]

const LEVELS: Record<Difficulty, { name: string; shortName: string; puzzle: Cell[][]; hints: number; copy: string }> = {
  easy: { name: '简单', shortName: '简单', puzzle: EASY_PUZZLE, hints: 3, copy: '数字给得多一点，慢慢补空格吧！' },
  medium: { name: '中等', shortName: '中等', puzzle: MEDIUM_PUZZLE, hints: 2, copy: '空格多了一些，仔细看每一行和每一列。' },
  hard: { name: '挑战', shortName: '挑战', puzzle: HARD_PUZZLE, hints: 1, copy: '这次空格更多，Luna 可以慢慢想。' },
}

const clonePuzzle = (difficulty: Difficulty) => LEVELS[difficulty].puzzle.map((row) => [...row])
const sameCell = (first: [number, number] | null, row: number, col: number) => first?.[0] === row && first?.[1] === col

function Sudoku({ onBack }: SudokuProps) {
  const [difficulty, setDifficulty] = useState<Difficulty>('easy')
  const [board, setBoard] = useState<Cell[][]>(() => clonePuzzle('easy'))
  const [selected, setSelected] = useState<[number, number] | null>(null)
  const [mistake, setMistake] = useState<number | null>(null)
  const [hints, setHints] = useState(LEVELS.easy.hints)
  const [complete, setComplete] = useState(false)

  const selectedNumber = selected ? board[selected[0]][selected[1]] : null
  const level = LEVELS[difficulty]
  const completedCount = useMemo(() => board.flat().filter(Boolean).length, [board])
  const progress = Math.round((completedCount / 81) * 100)

  const chooseNumber = (number: number) => {
    if (!selected || complete) return
    const [row, col] = selected
    if (level.puzzle[row][col] !== null) return
    if (SOLUTION[row][col] !== number) {
      setMistake(number)
      window.setTimeout(() => setMistake(null), 430)
      return
    }
    const nextBoard = board.map((line) => [...line])
    nextBoard[row][col] = number
    setBoard(nextBoard)
    setMistake(null)
    if (nextBoard.every((line) => line.every(Boolean))) setComplete(true)
  }

  const useHint = () => {
    if (!selected || hints === 0 || complete) return
    const [row, col] = selected
    if (level.puzzle[row][col] !== null) return
    const nextBoard = board.map((line) => [...line])
    nextBoard[row][col] = SOLUTION[row][col]
    setBoard(nextBoard)
    setHints((value) => value - 1)
    if (nextBoard.every((line) => line.every(Boolean))) setComplete(true)
  }

  const restart = () => {
    setBoard(clonePuzzle(difficulty))
    setSelected(null)
    setMistake(null)
    setHints(level.hints)
    setComplete(false)
  }

  const changeDifficulty = (nextDifficulty: Difficulty) => {
    setDifficulty(nextDifficulty)
    setBoard(clonePuzzle(nextDifficulty))
    setSelected(null)
    setMistake(null)
    setHints(LEVELS[nextDifficulty].hints)
    setComplete(false)
  }

  return (
    <main className="sudoku-game">
      {complete && <div className="sudoku-cheer" aria-hidden="true">✦ ★ ✦ ★ ✦</div>}
      <header className="sudoku-header">
        <button type="button" className="sudoku-back" onClick={onBack}>‹ <span>游戏大厅</span></button>
        <div className="sudoku-title"><span>✦</span><div><strong>星星数独</strong><small>{level.shortName}版 · 慢慢玩</small></div></div>
        <button type="button" className="sudoku-restart" onClick={restart}>↻ <span>重新开始</span></button>
      </header>

      <section className="sudoku-layout">
        <aside className="sudoku-side">
          <div className="sudoku-friend">🦉</div>
          <h1>帮猫头鹰<br />整理星星数字</h1>
          <p>{level.copy} 每一行、每一列，还有每个小方格，都要有 1 到 9 哦！</p>
          <div className="sudoku-levels" aria-label="数独难度">
            {(Object.keys(LEVELS) as Difficulty[]).map((key) => <button type="button" className={difficulty === key ? 'active' : ''} onClick={() => changeDifficulty(key)} key={key}>{LEVELS[key].name}</button>)}
          </div>
          <div className="sudoku-progress"><span><i style={{ width: `${progress}%` }} /></span><strong>{progress}% 完成</strong></div>
          <button type="button" className="hint-button" onClick={useHint} disabled={!selected || hints === 0 || complete}>💡 提示 <small>还剩 {hints} 次</small></button>
        </aside>

        <section className="sudoku-play" aria-label="简单数独棋盘">
          {complete ? (
            <div className="sudoku-complete">
              <div>🏆</div><h2>太厉害了！</h2><p>Luna 把所有星星数字都整理好啦！</p><button type="button" onClick={restart}>再玩一次</button>
            </div>
          ) : (
            <>
              <div className="sudoku-board" role="grid" aria-label="9乘9数独">
                {board.map((row, rowIndex) => row.map((value, colIndex) => {
                  const isGiven = level.puzzle[rowIndex][colIndex] !== null
                  const isSelected = sameCell(selected, rowIndex, colIndex)
                  const isRelated = selected && (selected[0] === rowIndex || selected[1] === colIndex || (Math.floor(selected[0] / 3) === Math.floor(rowIndex / 3) && Math.floor(selected[1] / 3) === Math.floor(colIndex / 3)))
                  const isMatching = selectedNumber !== null && value === selectedNumber
                  return (
                    <button
                      type="button"
                      role="gridcell"
                      key={`${rowIndex}-${colIndex}`}
                      className={`sudoku-cell ${isGiven ? 'given' : 'empty'} ${isSelected ? 'selected' : ''} ${isRelated ? 'related' : ''} ${isMatching ? 'matching' : ''}`}
                      onClick={() => setSelected([rowIndex, colIndex])}
                      aria-label={`第 ${rowIndex + 1} 行第 ${colIndex + 1} 列${value ? `，数字 ${value}` : '，空格'}`}
                    >{value}</button>
                  )
                }))}
              </div>
              <div className="number-pad" aria-label="选择数字">
                {Array.from({ length: 9 }, (_, index) => index + 1).map((number) => (
                  <button type="button" key={number} className={mistake === number ? 'wrong' : selectedNumber === number ? 'active' : ''} onClick={() => chooseNumber(number)}>{number}</button>
                ))}
              </div>
              <p className="sudoku-tip">点一个空格，再点下面的数字。答错不会扣分！</p>
            </>
          )}
        </section>
      </section>
    </main>
  )
}

export default Sudoku
