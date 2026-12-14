import { useState, useEffect } from "react";
import { useRecoilState, useRecoilValue } from "recoil";
import { currentDiceState, currentPlayerState } from "../recoil/atoms";
import diceRollSound from "../assets/diceRoll2.mp3";

/**
 * Component for DICE.
 * @returns JSX
 */
function Dice({socket}) {
  const [isAnimating, setIsAnimating] = useState(false);
  const [diceState, setDiceState] = useRecoilState(currentDiceState);
  const currentPlayer = useRecoilValue(currentPlayerState);

  // Generates random dice value between 1 and 6
  const rotateDice = () => {
    let random = Math.ceil(Math.random() * 6);
    setDiceState({
      num: random,
      isLocked: true,
      lastRolledBy: currentPlayer,
    })
    socket.emit('rollDice',{
      num: random,
      isLocked: true,
      lastRolledBy: currentPlayer,
    })
  }
  // Event handler for dice onClick
  const onClick = () => {
    let diceNum = { num: 0, isLocked: false, lastRolledBy: currentPlayer }
    if (!isAnimating && !diceState.isLocked) {
      setDiceState(diceNum);
      setIsAnimating(true);

      new Audio(diceRollSound).play();

      setTimeout(() => {
        rotateDice();
          socket.emit('rollDice', { roomId, diceValue });
        setIsAnimating(false);
      }, 1000);
    }
  };
  return (
    <div
      className={"dice" + (isAnimating ? " dice-animation" : "")}
      onClick={onClick}
      style={{
        gridTemplateColumns: diceState.num > 1 ? "repeat(2, 1fr)" : "1fr",
        backgroundColor: currentPlayer === 'tomato' ? 'red' : currentPlayer === 'yellow' ? '#ffdf1a' : currentPlayer
      }}
    >
      {Array(diceState.num)
        .fill()
        .map((_, i) => (
          <div key={i}>
            <div style={{ backgroundColor: currentPlayer === 'tomato' ? 'white' : 'black', fontSize: '50px' }}></div>
          </div>
        ))}
    </div>
  );
}

export default Dice;
