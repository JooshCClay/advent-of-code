console.clear();

// Convert input into an array of string IDs.
// Note that this might include an empty string, which we'll filter later.
const ID_LIST = document.querySelector("pre").innerText.split("\n");

// Construct an array mapping from ID (as a numeric index) -> [ID (as a number), count].
// Note that, in order to use the built-in Array.prototype.sort() method later,
//  we need to store entries containing the corresponding ID at each index;
//  otherwise, after sorting, we'd lose the ID's association with its count!
// Also note that, since IDs can only go up to 999, we can pre-allocate
//  the array's size as 1000 (and if somehow it needs more, it'll still
//  grow as needed). But for this small of a problem, this has no observable
//  effect on performance as opposed to assigning `const idCountArr = [];`.
const idCountArr = new Array(1000);
for (const id of ID_LIST) {
    // Only include actual IDs (no empty string!).
    if (id) {
        const idVal = parseInt(id);
        const entry = idCountArr[idVal];
        if (entry) {
            entry[1]++;
        } else {
            idCountArr[idVal] = [idVal, 1];
        }
    }
}

// Sort entries by count.
// Note that this is intentionally *less* efficient that it could be!
//  This constructs a new array to sort (`[...idCountArr].sort()`)
//  rather than just sort the existing array (`idCountArr.sort()`).
//  This is to avoid giving this approach an unfair performance advantage over
//  the alternatives, since they can mitigate the unnecessary array too
//  but with a much more involved implementation; see `alt1.js`.
const sortedIdCountTuples = [...idCountArr].sort((lhsEntry, rhsEntry) => lhsEntry[1] - rhsEntry[1]);

// Multiply together the 3 most frequent IDs.
let mostFrequentProduct = 1;
let idCount = 0;
for (let index = sortedIdCountTuples.length - 1; idCount < 3 && index >= 0; index--) {
    const tuple = sortedIdCountTuples[index];
    if (tuple) {
        idCount++;
        mostFrequentProduct *= sortedIdCountTuples[index][0];
    }
}
console.log("Part 1 answer:", mostFrequentProduct);



// Multiply together the 3 least frequent IDs.
let leastFrequentProduct = 1;
idCount = 0;
for (let index = 0; idCount < 3 && index < sortedIdCountTuples.length; index++) {
    const tuple = sortedIdCountTuples[index];
    if (tuple) {
        idCount++;
        leastFrequentProduct *= sortedIdCountTuples[index][0];
    }
}
console.log("Part 2 answer:", leastFrequentProduct);
