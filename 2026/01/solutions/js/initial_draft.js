console.clear();

const ID_LIST = document.querySelector("pre").innerText.split("\n").filter((id) => id);

const idCountMap = new Map();

for (const id of ID_LIST) {
	const count = idCountMap.getOrInsert(id, 0);
	idCountMap.set(id, count + 1);
}

const countToIdsMap = new Map();

for (const entry of idCountMap) {
	const arr = countToIdsMap.getOrInsert(entry[1], []);
  arr.push(entry[0]);
}

const mostFrequentIds = [];

for (const maxCount of [...countToIdsMap.keys()].sort().reverse()) {
	const arr = countToIdsMap.get(maxCount);
  for (const id of arr) mostFrequentIds.push(id);
  if (mostFrequentIds.length >= 3) break;
}

console.log("Part 1 answer:", mostFrequentIds.reduce((acc, val) => acc * val, 1));



const leastFrequentIds = [];

for (const minCount of [...countToIdsMap.keys()].sort()) {
	const arr = countToIdsMap.get(minCount);
  for (const id of arr) leastFrequentIds.push(id);
  if (leastFrequentIds.length >= 3) break;
}

console.log("Part 2 answer:", leastFrequentIds.reduce((acc, val) => acc * val, 1));
