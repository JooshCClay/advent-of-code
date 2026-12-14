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

// Almost all instructions contribute a distance of 6 each, so start with that.
let maximumDistance = BASIS * PROGRAM.length;

// Step through each non-starting instruction in optimal order (backwards,
//  Violet through Orange), subtracting off sub-maximal losses from
//  instruction transitions.
let lastActiveIndex = BASIS;
for (let index = BASIS - 1; index > 0; index--) {
    // Only if this instruction actually adds anything are its contributions
    //  sub-maximal; calculate the loss as 1 distance for *each* step we are
    //  away from the previous contributing instruction.
    const count = instructionCounts[index];
    if (count) {
        maximumDistance -= lastActiveIndex - index; // Backwards because index is decrementing.
        lastActiveIndex = index;
    }
}
console.log("Part 2 answer:", maximumDistance);
