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



// Prep an offset mapping from instruction -> offset if it's the
//  last-appearing instruction in optimal ordering (Violet to Orange).
// Again, could shape this object manually, but it's nice to generalize!
const offsetMap = {};
offsetMap[INSTRUCTION_SET[0]] = 0; // Starting instruction causes no offset.
for (let index = 1; index < BASIS; index++) {
    offsetMap[INSTRUCTION_SET[index]] = BASIS - index;
}

// Identify the maximum offset based on our input.
let maxOffset = 0;
for (const instruction of PROGRAM) {
    if (offsetMap[instruction] > maxOffset) {
        maxOffset = offsetMap[instruction];
        if (maxOffset === BASIS - 1) break;
    }
}

// Calculate maximum distance. Almost all instructions contribute a distance of
//  6 each, so we start with that. The subtraction accounts for the total offset
//  from sub-maximal instruction transitions, which ignores missing instructions
//  from the sequence of missing trailing instructions in optimal ordering.
const maximumDistance = BASIS * PROGRAM.length - maxOffset;
console.log("Part 2 answer:", maximumDistance);
