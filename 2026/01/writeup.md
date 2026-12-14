# Day 1

## Part 1

First, to get the input into code, we can just grab the text content from the page and split it on newlines:

```js
// Convert input into an array of string IDs.
const ID_LIST = document.querySelector("pre").innerText.split("\n");
```

Then we need some way of associating IDs with their counts, which is most easily (and efficiently\*) done with a Map:

```js
// Construct a Map from ID -> count.
const idCountMap = new Map();
for (const id of ID_LIST) {
    const count = idCountMap.getOrInsert(id, 0);
    idCountMap.set(id, count + 1);
}
```

(\*After seeing some other people's solutions using an array with the ID as index, I got to thinking if this was actually true. A formal Map would certainly be fairly efficient and likely be the most efficient for a large problem, but this isn't a large problem. Turns out, the Map's the *least* efficient choice for this small of a problem! Using a plain object instead (see `alt2.js`) is ~0.005ms faster on average on my machine, and using a sparse array (see `alt3.js`) is ~0.007ms faster on average on my machine. Also, `alt3.js` could easily be ~0.021ms faster by sorting the existing array rather than constructing a new one to sort, but that gives it an unfair advantage in the comparison since that slowness can be addressed via the approach used in `alt1.js` (see below).)

Now we need the 3 most frequent IDs. We *could* just iterate once for the most frequent item, and again for the second most frequent item, and again for a third, but I'm not a fan of that solution. I know, I know, it doesn't matter when we're only doing it 3 times, but it's the principle!

Another approach (and probably the most efficient one) would be to remember the top 3 most frequent IDs as we iterate through the map's entries. This'd take only one iteration, but it's rather cumbersome to maintain a revolving set of top 3 IDs (and when I tried to implement it, it ended up slightly *slower* because of the overhead of rotating even just 3 IDs), and at that point we're essentially sorting the list by most to least frequent. So why don't we just sort the list? Quicksort is slightly less efficient than the single iteration approach (*O(n\*log(n))* vs. *O(n)*), but it's still highly efficient and definitely better than the repeated iteration approach (*O(n\*k)*). Let's do it!

```js
// Sort entries by count.
const sortedIdCountTuples = [...idCountMap].sort((lhsEntry, rhsEntry) => lhsEntry[1] - rhsEntry[1]);

// Multiply together the 3 most frequent IDs.
let mostFrequentProduct = 1;
for (let index = sortedIdCountTuples.length - 1; index > sortedIdCountTuples.length - 4 && index >= 0; index--) {
    mostFrequentProduct *= sortedIdCountTuples[index][0];
}
console.log("Part 1 answer:", mostFrequentProduct);
```

And that gets us our answer to Part 1!

Note that the conversion from the Map's entries into an array with `[...idCountMap]` adds an iteration over the Map, but this is a marginal slowdown compared to the sort. We'd have to implement an AVL Tree in order to do it more efficiently, which is unnecessarily complicated; see `alt1.js` for the implementation, it's way more cluttered! Also note that, for a problem this small, using the AVL Tree is only fractions of a millisecond faster (~0.003ms faster on average on my machine). That's so small that I couldn't even define the AVL Tree implementation as an actual class, as that'd make it ~0.017ms *slower* than the simple array approach!

## Part 2

Now we just need the 3 *least* frequent IDs. Since we've already got the sorted entries, we just need to go from the other end!

```js
// Multiply together the 3 least frequent IDs.
let leastFrequentProduct = 1;
for (let index = 0; index < 3 && index < sortedIdCountTuples.length; index++) {
    leastFrequentProduct *= sortedIdCountTuples[index][0];
}
console.log("Part 2 answer:", leastFrequentProduct);
```

And running this reveals the answer to be... 0? I wouldn't imagine an ID of 0 is in the answer, so we must've done something wrong. Let's log the IDs we're multiplying:

```js
// Multiply together the 3 least frequent IDs.
let leastFrequentProduct = 1;
for (let index = 0; index < 3 && index < sortedIdCountTuples.length; index++) {
    console.log(sortedIdCountTuples[index][0]); // Let's see...                 // <---- (add)
    leastFrequentProduct *= sortedIdCountTuples[index][0];
}
console.log("Part 2 answer:", leastFrequentProduct);
```

```txt
667
706
<empty string>
```

Ah. Looks like my quick and easy method for grabbing the data is introducing an empty string into the ID list! Let's fix that, and while we're at it let's also convert the IDs into numbers. JavaScript was parsing them from strings because we happened to be doing a numeric-only operation (multiplication), but we really should be explicit that they are numbers:

```js
// Construct a Map from ID (as a number) -> count.
const idCountMap = new Map();
for (const id of ID_LIST) {
    // Only include actual IDs (no empty string!).      // <---- (replace)
    if (id) {                                           // <----
        const idVal = parseInt(id);                     // <----
        const count = idCountMap.getOrInsert(idVal, 0); // <----
        idCountMap.set(idVal, count + 1);               // <----
    }                                                   // <----
}
```

And that gets us our answer to Part 2!
