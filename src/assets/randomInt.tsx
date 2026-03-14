export default function getRandomInt(
  min: number,
  max: number,
  inclusiveMax: boolean = false,
) {
  const minActuallyMin = min < max;
  const actualMin = minActuallyMin ? min : max;
  const actualMax = minActuallyMin ? max : min;
  const minCeiled = Math.ceil(actualMin);
  const maxFloored = Math.floor(actualMax);
  // The maximum is exclusive and the minimum is inclusive
  return Math.floor(
    Math.random() * (inclusiveMax ? 1 : 0 + maxFloored - minCeiled) + minCeiled,
  );
}
