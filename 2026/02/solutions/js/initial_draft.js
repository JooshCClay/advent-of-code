console.clear();

const PROGRAM = document.querySelector("pre").innerText.trim();

// Very first thought is to just simulate through the program and total the step sizes.
//  I wonder if there'd be a way to derive the distance more generically from
//  something like the total numbers of each instruction... but regardless,
//  we still have to iterate over the entire program. And simulating the steps
//  one by one scales linearly with the input anyway. Let's just simulate it.

// First thought was to pre-define a 2D dictionary from current (current, target) waypoint pairs to step sizes,
//  but even that is unnecessary because of the cyclical pattern. But how, exactly, can we get the pattern otherwise?

// mod = dist % 6.
//  mod is... 0 for r, 1 for o, 2 for y, 3 for g, 4 for b, 5 for v

// if mod == 0: 
//  r: +6, or +(0 - mod) -ish
//  o: +1, or +(1 - mod) -ish
//  y: +2, or +(2 - mod) -ish
//  g: +3, or +(3 - mod) -ish
//  b: +4, or +(4 - mod) -ish
//  v: +5, or +(5 - mod) -ish

// if mod == 1: 
//  r: +5, or +(0 - mod) -ish
//  o: +6, or +(1 - mod) -ish
//  y: +1, or +(2 - mod) -ish
//  g: +2, or +(3 - mod) -ish
//  b: +3, or +(4 - mod) -ish
//  v: +4, or +(5 - mod) -ish

// etc.

// All the -ish's are because the result can be 0 or fewer, but needs to wrap back up to 6.
//
// The next step's distance can be expressed as: 
//  step = ([roygbv] - (distance % 6) + 6) % 6 || 6
//  where [roygbv] converts the next instruction to a number 0-5, where r is 0, o is 1, etc.
//
// The +6 is because JavaScript's modulo operator can return negatives, and the `|| 6` converts 0 (a falsy value) into 6.
// But those combined are a symptom of structuring this slightly wrong; nesting modulos like this is a bit redundant!
// If we let the expression return 0 or negative step distances and correct for those afterward, it simplifies: 
//  step = ([roygbv] - distance) % 6
//  if step <= 0: step += 6

const STEP_MAP = {r: 0, o: 1, y: 2, g: 3, b: 4, v: 5};

let totalDistance = 0;
for (const instruction of PROGRAM) {
    const stepDistance = (STEP_MAP[instruction] - totalDistance) % 6;
    totalDistance += stepDistance + (stepDistance <= 0 ? 6 : 0);
}
console.log("Part 1 answer:", totalDistance);



// For part 2, first thought is I can refactor my solution into a simulate() function
//  that both parts use to get the resulting distance. For Part 2, that'd look like
//  constructing the optimized program and passing it to simulate() to get the answer.
// But... I don't think we need to construct the optimized program at all. :)
//  NOW we can just count!

// Any chain of optimal instructions (same-color instructions) will generally always provide
//  a total distance of 6 times the number of instructions. The only exception is the
//  very first instruction of each new color, transitioning from one color to the next.

// Is there a good pattern at the transitions, too?
//  vbg = +5 (v), +5 (b), +5 (g)
//  vg = +5 (v), +4 (g)
//  bg = +4 (b), +5 (g)
//
// I'm looking for a one-shot numeric pattern that doesn't require simulating through those 5 steps.
//  vbgyo = +5, +5, +5, +5, +5
//  vbgy = +5, +5, +5, +5
//  vbgo = +5, +5, +5, +4
//  vbo = +5, +5, +3
//  vgo = +5, +4, +4
//  bo = +4, +3
//  vbg = +5, +5, +5
//  vby = +5, +5, +4
//
// Interestingly, it looks like this can almost be modeled by considering each missing instruction as subtracting steps?
//  vbgyo = 25
//  vbgy = 25 - 5? = 20
//  vbgo = 25 - 6 = 19
//  vbo = 25 - 6 - 6 = 13
//  vgo = 25 - 6 - 6 = 13
//  bo = 25 - 6 - 6 - 6 = 7
//  vbg = 25 - 5? - 5? = 15
//  vby = 25 - 6 - 5? = 14
//
// So consecutive missing instructions from the end of the optimized sequence lose 5 steps each from the maximum 25,
//  and any other missing instructions lose 6 steps each. Alternatively, every missing instruction loses 6 steps each,
//  and the final sequence of missing instructions add back 1 step each.
//
// ...Is this any better than just doing the additions sequentually?
//  I'm thinking I could maybe do a bitwise-like operation to figure out how many sequential instructions are missing: 
//   If we have o: 1**** -> 16-31, +0 steps
//   If we're missing o but have y: 01*** -> 8-15, +1 step
//   If we're missing o and y but have g: 001** -> 4-7, +2 steps
//   If we're missing o, y, and g but have b: 0001* -> 2-3, +3 steps
//   If we're missing o, y, g, and b, but have v: 00001 -> 1, +4 steps
//   If we're missing all of them: 00000 -> 0, +5 steps
// Added-back steps: 5 - ceil(log2([bitwiseSum + 1]))
//  (Usually we might floor the result of a log, but we can't log(0), so we need to add first and ceiling the result.)

const instructionCounts = {r: 0, o: 0, y: 0, g: 0, b: 0, v: 0};
for (const instruction of PROGRAM) {
    instructionCounts[instruction]++;
}

// Sequential (and generic) approach: 
{
    const COUNTS = Object.values(instructionCounts); // Note that this relies on value being in order, where r's value is first.
    let maximumDistance = COUNTS[0] * COUNTS.length + (COUNTS.length - 1)**2;
    let missingEnd = true;
    for (let index = 0; index < COUNTS.length - 1; index++) {
        const count = COUNTS[index + 1];
        maximumDistance += (count - 1) * COUNTS.length;
        if (missingEnd) {
            if (count) {
                missingEnd = false;
            } else {
                missingEnd++;
            }
        }
    }
    console.log("Part 2 answer (generic sequential):", maximumDistance);
}

// One-shot approach: 
{
    const maximumDistance = 6 * instructionCounts.r
        + 6 * (instructionCounts.o - 1)
        + 6 * (instructionCounts.y - 1)
        + 6 * (instructionCounts.g - 1)
        + 6 * (instructionCounts.b - 1)
        + 6 * (instructionCounts.v - 1)
        + 30
        - Math.ceil(Math.log2(
            1
            + (instructionCounts.o && 16)
            + (instructionCounts.y && 8)
            + (instructionCounts.g && 4)
            + (instructionCounts.b && 2)
            + (instructionCounts.v && 1)
        ));
    console.log("Part 2 answer (one-shot):", maximumDistance);
}
