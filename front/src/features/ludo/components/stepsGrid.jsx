import StepsBox from "./stepsBox";
import { starIndexes } from '../config/constants'

/**
 * Component for one of the 4 steps grid.
 * @param {Object} props
 * @returns JSX
 */
function StepsGrid({ style, parent, parentNew, adjacentDirection }) {
  return (
    <div style={style}>
      {Array(6)
        .fill()
        .map((_, i) => (
          <div key={i} className={"stepRow"}>
            {Array(3)
              .fill()
              .map((_, j) => (
                <StepsBox
                  key={i + "" + j}
                  index={i + "" + j}
                  parent={parent}
                  parentNew={parentNew}
                  adjacentDirection={adjacentDirection}
                  starIndexes={starIndexes}
                />
              ))}
          </div>
        ))}
    </div>
  );
}

export default StepsGrid;
