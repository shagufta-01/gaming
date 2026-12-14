let devUrl = 'http://localhost:6150/';
let liveUrl = 'https://gaming-1-0wbz.onrender.com/';
export const imageBaseUrl = liveUrl;
export function winnAmount(gameAmount, addCaseSetting) {
  let profit = null;
  profit = (gameAmount * addCaseSetting) / 100;
  return gameAmount * 2 - profit * 2;
}