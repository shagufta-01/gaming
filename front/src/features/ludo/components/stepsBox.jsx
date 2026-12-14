import { useRecoilValue } from "recoil";
import _ from "lodash";

import {
  markColorIndexes,
  markStarIndexes,
  colorMap,
} from "../config/constants";
import { allBlockState } from "../recoil/atoms";
import Coin from "./coin";
import StarBg from "../assets/star.png";
import StarSvg from '../assets/star.svg'

/**
 * Component that holds the single step of the entire border steps grid.
 * @param {Object} props
 * @returns JSX
 */
function StepsBox({ parent, parentNew, adjacentDirection, index, starIndexes }) {
  const blockState = useRecoilValue(allBlockState);
  const parentKey = parent[0] + index;
  const style = {
    backgroundImage: !markColorIndexes[adjacentDirection].markIndex.includes(
      index
    ) && markStarIndexes[adjacentDirection].markIndex.includes(
      index
    )
      ? `url(${StarSvg})`
      : "",
    backgroundColor: markColorIndexes[adjacentDirection].markIndex.includes(
      index
    )
      ? parentNew
      : "white",
  };

  return (
    <div className="stepBox" style={style}>
      <div style={{ position: "absolute" }}>{parent[0] + index}</div>
      {blockState[parentKey] &&
        blockState[parentKey].map((elem, i) => {
          return <Coin key={i} parent={colorMap[elem[0]]} index={elem} />;
        })}
    </div>
  );
}

export default StepsBox;
