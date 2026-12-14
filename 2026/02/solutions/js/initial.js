console.clear();

// Convert input program into a string.
const PROGRAM = document.querySelector("pre").innerText.trim();

const INSTRUCTION_SET = "roygbv";
const BASIS = INSTRUCTION_SET.length;

// Prep a mapping from instruction -> step size.
// Could just write this out manually, but it's nice to generalize!
// In this case, step size is also the 0-based index of the
//  instruction color in the repeating "roygbv" pattern.
const stepSizeMap = {};
for (let index = 0; index < BASIS; index++) {
    stepSizeMap[INSTRUCTION_SET[index]] = index;
}

// Step through the input program and add up the total distance covered.
// This doesn't rely on keeping track of which colored waypoint we're on at each step,
//  since the modulus of our total distance represents that information already!
// Note that JavaScript's modulo operator allows negative results, and moduli are
//  inherently 0-based, so if we're not careful we could get a step size from -5 through 0
//  (or even -0). To cover these cases, we just add another 6 if needed.
let totalDistance = 0;
for (const instruction of PROGRAM) {
    const stepSize = (stepSizeMap[instruction] - totalDistance) % BASIS;
    totalDistance += stepSize + (stepSize <= 0 ? BASIS : 0);
}
console.log("Part 1 answer:", totalDistance);



// Count the number of occurrences of each instruction.
// Again, could shape this object manually, but it's nice to generalize!
const instructionCountsMap = {};
for (const instruction of INSTRUCTION_SET) {
    instructionCountsMap[instruction] = 0;
}
for (const instruction of PROGRAM) {
    instructionCountsMap[instruction]++;
}

// We won't need to key off the instructions themselves later, just the counts
//  based on indices, so we move the counts into an array.
// We could've done this while iterating the input, but that's a *lot* more
//  repeated conversions from instruction to index, which is slightly slower.
const instructionCounts = new Array(BASIS);
for (let index = 0; index < BASIS; index++) {
    instructionCounts[index] = instructionCountsMap[INSTRUCTION_SET[index]];
}

// Immediately add the starting instruction's contribution and step through
//  the non-starting instruction's contributions in reverse optimal order
//  (forwards, Orange through Violet), calculating the maximum possible distance.
let maximumDistance =
    BASIS * instructionCounts[0] // Starting instruction's contribution.
    + (BASIS - 1)**2; // Our assumed non-starting instructions' contributions at the transitions.
let yetToSeeNonStartingInstruction = true;
for (let index = 1; index < BASIS; index++) {
    const count = instructionCounts[index];

    // Because we already assume transition contributions, this handles:
    //  1. Any repeated instructions' maximal 6 contributions (if count > 1).
    //  2. Not double-counting already-assumed transition contributions
    //     (if count >= 1).
    //  3. Removing erroneously-assumed transition contributions for missing
    //     instructions, and factoring the resulting offset effect for the
    //     next transition (if count == 0).
    maximumDistance += BASIS * (count - 1);

    // But if we do #3 and we've yet to see a non-starting instruction,
    //  we ought to have only removed 5, since there is no next transition to
    //  receive an offset effect. Let's add that back on if needed, and
    //  otherwise keep track if we've now seen a non-starting transition.
    if (yetToSeeNonStartingInstruction) {
        if (count) {
            yetToSeeNonStartingInstruction = false;
        } else {
            maximumDistance++;
        }
    }
}
console.log("Part 2 answer:", maximumDistance);
