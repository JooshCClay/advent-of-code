console.clear();

const INPUT = document.querySelector("pre").innerText.trim().split("\n");

const SEED = INPUT[0].split(" ")[1].trim();
const PASSWORD_START = parseInt(INPUT[1].split(" ")[2]);
const PASSWORD_LENGTH = parseInt(INPUT[2].split(" ")[2]);

let p1Pattern = SEED;
let p1N = 1;
for (let N = 1; p1Pattern.length < PASSWORD_START + PASSWORD_LENGTH - 1; N++) {
    for (let i = 2*(N - 1); i > 2*(N - 1) - N && i >= 0; i--) {
        p1Pattern += p1Pattern[i];
    }
}

console.log("Part 1 answer:", p1Pattern.substring(PASSWORD_START - 1, PASSWORD_START - 1 + PASSWORD_LENGTH));



const P2_PASSWORD_START = PASSWORD_START + 100000000000000;

// There should be a better way, but this'll do.
function getCharAtIndex(index) {
    // Each newly-added N-length segment to the pattern, in the example input,
    //  needs to step over the recursive sum of N from N - 2 down,
    //  plus the SEED length, minus N, plus 1. This reaches the end
    //  of the previous step's contributions.
    // I would've thought the "N - 2" was dependent on the SEED length,
    //  but trying a length of 10, it works the same...
    //  Ah, I see. It's minus an N because that's the contribution
    //  of the current segment, and an N - 1 because that's the
    //  contribution of the previous segment.
    // That's the baseline, and index I in that N-length segment
    //  specifically needs to step to the left that many characters
    //  plus 2*I (for the reversal).
    // We can then recursively get the character at that lower index.
    if (index < 0) {
        throw new RangeError(`Index ${index} out of bounds!`);
    } else if (index < SEED.length) {
        return SEED[index];
    } else {
        let N = 1;
        let summationN = 0;
        for (let nOnlyIndex = index - SEED.length; nOnlyIndex >= 0; nOnlyIndex -= N++) {
            summationN += N;
        }
        N -= 1; // The loop adds an extra one from its final increment step.

        // Make a summation from N - 2 down.
        let summationNLess2 = summationN;
        for (let i = 0; i < 2; i++) {
            summationNLess2 -= N - i;
        }

        const localIndex = index - SEED.length - summationN + N;
        const baseOffsetToPreviousSegment = summationNLess2 + SEED.length - N + 1;
        const prevSegmentIndex = index - baseOffsetToPreviousSegment - 2*localIndex;

        return getCharAtIndex(prevSegmentIndex);
    }
}

/*
Step 1:
abcdefghij
^         v
abcdefghija

Step 2:
abcdefghija
 ^^        vv
abcdefghijacb

Step 3:
abcdefghijacb
  ^^^        vvv
abcdefghijacbedc

Step 4:
abcdefghijacbedc
   ^^^^         vvvv
abcdefghijacbedcgfed

Step 5:
abcdefghijacbedcgfed
    ^^^^^           vvvvv
abcdefghijacbedcgfedihgfe

Step 6:
abcdefghijacbedcgfedihgfe
     ^^^^^^              vvvvvv
abcdefghijacbedcgfedihgfeajihgf

Step 7:
abcdefghijacbedcgfedihgfeajihgf
      ^^^^^^^                  vvvvvvv
abcdefghijacbedcgfedihgfeajihgfbcajihg

Step 8:
abcdefghijacbedcgfedihgfeajihgfbcajihg
       ^^^^^^^^                       vvvvvvvv
abcdefghijacbedcgfedihgfeajihgfbcajihgdebcajih

Step 9:
abcdefghijacbedcgfedihgfeajihgfbcajihgdebcajih
        ^^^^^^^^^                             vvvvvvvvv
abcdefghijacbedcgfedihgfeajihgfbcajihgdebcajihgcdebcaji
*/

let p2Answer = "";
for (let i = P2_PASSWORD_START - 1; p2Answer.length < PASSWORD_LENGTH; i++) {
    p2Answer += getCharAtIndex(i);
}

console.log("Part 2 answer:", p2Answer);
