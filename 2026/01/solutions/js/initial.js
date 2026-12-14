console.clear();

// Convert input into an array of string IDs.
// Note that this might include an empty string, which we'll filter later.
const ID_LIST = document.querySelector("pre").innerText.split("\n");

// Construct a Map from ID (as a number) -> count.
const idCountMap = new Map();
for (const id of ID_LIST) {
    // Only include actual IDs (no empty string!).
    if (id) {
        const idVal = parseInt(id);
        const count = idCountMap.getOrInsert(idVal, 0);
        idCountMap.set(idVal, count + 1);
    }
}

// Sort entries by count.
const sortedIdCountTuples = [...idCountMap].sort((lhsEntry, rhsEntry) => lhsEntry[1] - rhsEntry[1]);

// Multiply together the 3 most frequent IDs.
let mostFrequentProduct = 1;
for (let index = sortedIdCountTuples.length - 1; index > sortedIdCountTuples.length - 4 && index >= 0; index--) {
    mostFrequentProduct *= sortedIdCountTuples[index][0];
}
console.log("Part 1 answer:", mostFrequentProduct);



// Multiply together the 3 least frequent IDs.
let leastFrequentProduct = 1;
for (let index = 0; index < 3 && index < sortedIdCountTuples.length; index++) {
    leastFrequentProduct *= sortedIdCountTuples[index][0];
}
console.log("Part 2 answer:", leastFrequentProduct);
