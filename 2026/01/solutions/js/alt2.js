console.clear();

// Convert input into an array of string IDs.
// Note that this might include an empty string, which we'll filter later.
const ID_LIST = document.querySelector("pre").innerText.split("\n");

// Construct an object mapping from from ID (as a string) -> count.
const idCountObj = {};
for (const id of ID_LIST) {
    // Only include actual IDs (no empty string!).
    if (id) {
        const count = idCountObj[id] ?? 0;
        idCountObj[id] = count + 1;
    }
}

// Sort entries by count.
const sortedIdCountTuples = [...Object.entries(idCountObj)].sort((lhsEntry, rhsEntry) => lhsEntry[1] - rhsEntry[1]);

// Multiply together the 3 most frequent IDs.
let mostFrequentProduct = 1;
for (let index = sortedIdCountTuples.length - 1; index > sortedIdCountTuples.length - 4 && index >= 0; index--) {
    mostFrequentProduct *= parseInt(sortedIdCountTuples[index][0]);
}
console.log("Part 1 answer:", mostFrequentProduct);



// Multiply together the 3 least frequent IDs.
let leastFrequentProduct = 1;
for (let index = 0; index < 3 && index < sortedIdCountTuples.length; index++) {
    leastFrequentProduct *= parseInt(sortedIdCountTuples[index][0]);
}
console.log("Part 2 answer:", leastFrequentProduct);
