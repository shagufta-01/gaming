let devUrl = 'http://localhost:6150/';
let liveUrl = 'https://api.ncrfun.com/';
export const imageBaseUrl = devUrl;
export function winnAmount(gameAmount, addCaseSetting) {
  let profit = null;
  profit = (gameAmount * addCaseSetting) / 100;
  return gameAmount * 2 - profit * 2;
}