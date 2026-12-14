# Day 2

Hope you're ready for some math!

## Part 1

First, let's get our input into a string: 

```js
// Convert input program into a string.
const PROGRAM = document.querySelector("pre").innerText.trim();
```

Something I'd like to do for this solution is make it generic, so if the order or set of color waypoints were to change, our solution would still work. This'll removes some "magic numbers" from our code! Start by defining the instruction set and a more readable name for its size: 

```js
const INSTRUCTION_SET = "roygbv";
const BASIS = INSTRUCTION_SET.length;
```

For solving Part 1, no matter what, we have to iterate through the whole input at least once. So if we're going to be iterating, why don't we just keep a running total of the distance covered as we see each step? This'll get us our answer in *O(n)* linear time, and we've already established there's no faster way of getting all the input, so it's already optimal!

Now we need a way of determining how far each subsequent instruction takes us. Of note is that the index of each instruction in our instruction set is *almost* the distance it'd take us if we are on Red: Red takes us 6 steps (though its index is 0), and Orange through Violet take us 1 through 5 steps (same as their indices), respectively. The only snag is we need to also consider which color we're stepping from.

The most straightforward solution is probably to track which color we're on and have some mapping from `(CurrentColor, NextColor) -> Distance`. But we don't need to even keep track of our current color! The modulus `TotalDistance % InstructionSetSize` yields 0 through 5, again an index, this time representing the color we're currently on... which happens to also represent how much *less* distance we can cover based on an instruction's index (e.g., where Red (index 0) to Violet (index 5) travels 5, Orange (index 1) to Violet travels 4 like `EndIndex - StartIndex`).

So vaguely (as long as we wrap 0's to 6's), we can represent our step size as `StepSize = (StepIndex - CurrentIndex) % InstructionSetSize`, again using a modulus to wrap negative values to positive. Combined, that's: `StepSize = (StepIndex - (TotalDistance % InstructionSetSize)) % InstructionSetSize`. But when it comes to moduli, doing it twice is redundant, so this simplifies to: `StepSize = (StepIndex - TotalDistance) % InstructionSetSize`.

Again note that we still need to wrap 0's up to 6's (or generically, `InstructionSetSize`'s), which is most cleanly done by imperatively handling that case separately: `if StepSize <= 0: StepSize = StepSize + InstructionSetSize`. (This also handles the JavaScript-specific modulo behavior where it can return negative values -5 through -0 if the LHS is negative.)

One note about getting `StepIndex`: We could repeatedly search for an instruction's index in our instruction set, but that's a little wasteful! Let's establish a direct mapping from instruction to index / step size: 

```js
// Prep a mapping from instruction -> step size.
// Could just write this out manually, but it's nice to generalize!
// In this case, step size is also the 0-based index of the
//  instruction color in the repeating "roygbv" pattern.
const stepSizeMap = {};
for (let index = 0; index < BASIS; index++) {
    stepSizeMap[INSTRUCTION_SET[index]] = index;
}
```

And with that, we can apply our math to tally up our total distance: 

```js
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
```

And that gets us our answer to Part 1!

## Part 2

Hoo boy, buckle up for a *bunch* of over-analysis! Now we need to optimize the order of our given program's instructions to maximize the distance covered. Thankfully, the problem explains overtly how to do this: Do all Red instructions first, then all Violet, then all Blue, then all Green, then all Yellow, and then all Orange. By repeating colors as much as possible (starting with Red because we start on Red), almost all steps go the maximal 6 distance. And by going in reverse order when changing instructions, all non-repeating steps go as far around the repeating "roygbv" pattern as possible at their transitions (usually a distance of 5).

[Joshua Chen's](https://joshcena.com/notes/aoc/2026/2/) writeup on his solution points out that this is a greedy algorithm, and interestingly the problem just tells you how to apply it without you needing to work it out yourself. Easier for us!

Now for Part 2, notice that we don't *actually* need to find the optimal instruction set, we just need to find the maximum distance we can go. This let's us do some math. :)

Almost all instructions can contribute their maximal distance of 6 when applied back-to-back, so at least all but one of each instruction's occurrences will add 6. However, when switching from one instruction to the next (e.g., Red to Violet), that transition step is slightly less than 6. But *how much* less? We didn't rely on tracking our current colored waypoint before, so we're sure not going to start now!

In general, we can assume that we'll have at least 1 of each instruction, and the first of each non-starting instruction will have to make a transition contributing a distance of 5 instead of 6. But if there's a gap from an instruction not appearing at all in the input, the next transition will be 1 less for each missing instruction. For example:
1. If we're only missing Violets, the transition from Reds has to be a step size of 4 from Red to Blue. That's 1 less than the maximal step size of 5 if we had a Violet.
2. If we're missing Violets and Blues, the transition from Reds will be a step size of 3 from Red to Green instead. That's 1 less for *each* missing instruction!

So, for all non-starting instructions that we need to transition to, we can prematurely assume they will contribute their optimal 5 distance. That is, we start by adding `5 * (InstructionSetSize - 1)` to the total. ...But that 5 also happens to be defined as one less than the instruction set size, so even more generically, we add `(InstructionSetSize - 1)^2`.

Then, for each non-starting instruction we find 0 occurrences of, we remove that assumed 5 distance, plus another because it contributes to a later sub-maximal transition. That is, we subtract 6 (which is `InstructionSetSize`).

But doing this, you might find an answer that's 1-5 fewer than correct. Why? When subtracting 6 for a missing non-starting instruction, we assumed that the 6th extra distance would *always* come before a later instruction. But what if we've already factored all of the instructions? Then the current missing instruction should just remove 5 instead.

To do that though, we'd have to look ahead if there are no upcoming instructions, or keep a rolling count of how many trailing instructions are missing. But there's a slightly easier way.

All this arithmetic works identically no matter what order we handle the non-starting instructions in, so we could go the other way (i.e., Orange through Violet rather than Violet through Orange)! This way, we can start by only removing 5 for each missing non-starting instruction, but after we've seen our first non-starting instruction, remove 6 for any missing instructions later on. And once more, note that 5 and 6 here are derived from `InstructionSetSize - 1` and `InstructionSetSize`, so we'll be using those for generality.

...Hopefully that all makes sense! Now let's apply it.

We'll need to count the occurrences of each color waypoint instruction, again iterating the input:

```js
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
```

(We could modify our Part 1's iteration to do this at the same time, but for the sake of keeping Parts 1 and 2 cleanly separated, I'm choosing not to. This could also be written a little more concisely by jumping directly to constructing the `instructionCounts` array or by omitting the `for (const instruction of INSTRUCTION_SET)` loop and doing conditional addition in the `for (const instruction of PROGRAM)` loop, but as-is should be best for minimizing the work the biggest loop has to do each iteration.)

Now, let's apply our math and get our answer to Part 2!

```js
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
```

## Part 2: Part 2

This was admittedly a little circuitous of a solution, *but* I think it works well for explaining the chain-of-thought that led me to a working solution; I know fully simplified solutions look like pure dark magic to me, so here's hoping the explanation can help demystify how I got to mine. :)

So now with this as a foundation, let's do a little more simplification!

We should be able to eliminate the need to add `(BASIS - 1)**2` at the start if we just add `BASIS * count` (instead of `BASIS * (count - 1)`) in the loop. But now we can't always assume a missing instruction needs to subtract a value off to compensate for overcounting, and the logic flips. Now each *present* instruction needs to remove 1 to at least compensate for overcounting its own transition, *and* missing instructions only need to remove 1 if they are not part of the trailing sequence of missing instructions (meaning they have instruction(s) that follow them that they offset by being missing).

Doing all of that looks like this to replace the end of Part 2:

```js
// Immediately add the starting instruction's contribution and step through
//  the non-starting instruction's contributions in reverse optimal order
//  (forwards, Orange through Violet), calculating the maximum possible distance.
let maximumDistance = BASIS * instructionCounts[0]; // Starting instruction's contribution.
let yetToSeeNonStartingInstruction = true;
for (let index = 1; index < BASIS; index++) {
    const count = instructionCounts[index];

    // Because we no longer assume transition contributions, this counts all
    //  occurrences of the instruction as providing the maximal 6 distance.
    maximumDistance += BASIS * count;

    // The above is mostly correct, but if count >= 1, it overcounts the first
    //  transition step; to compensate, we need to subtract off one.
    if (count) {
        maximumDistance--;
        if (yetToSeeNonStartingInstruction) {
            yetToSeeNonStartingInstruction = false;
        }
    }
    // Additionally, if count < 1 but we're past all trailing missing instructions,
    //  we can remove 1 distance to post-emptively compensate for the offset this
    //  caused to a previously-seen instruction's transition.
    else if (!yetToSeeNonStartingInstruction) {
        maximumDistance--;
    }
}
console.log("Part 2 answer:", maximumDistance);
```

And after doing that step, notice that for every instruction, regardless of its count, we're adding `BASIS * count` to the total. As far as that part is concerned, it doesn't matter how many instructions we have of each type, they all get multiplied by `BASIS`! (I can't take credit for this next observation since I first saw it from [other people's discussion](https://discord.com/channels/415207508303544321/1577549707172122684) (link goes to a side discussion in the public Bitburner Discord server), but this means we can actually just multiply `BASIS * PROGRAM.length` and subtract off up to 5 to get to the answer. Huh.)

That simplifies our answer a little bit, but we can also eliminate the messy if-else-if by stepping *forward* through the non-starting instructions' optimal ordering. That way, we don't have to separately check if we're past the trailing missing instructions and if an instruction is active, because we can instead keep track of the last active instruction's index and account for a gap based on that. That looks like this to replace the end of Part 2:

```js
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
```

And that's about as clean as I think I can make this approach! See `alt1.js` for all of it together.

...Although, there's probably a way to avoid the final for loop if we take a different approach. See `alt2.js` for what that looks like all together, and here's the final calculation done in one go:

```js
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
    if (offsetMap[instruction] > maxOffset) { ``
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
```

This might be best understood as an improvement upon my original go at such a solution in `initial_draft.js` (which has comments tracing my chain-of-thought through Part 2 and constructing a single equation at the end to calculate the answer):

```js
const instructionCounts = {r: 0, o: 0, y: 0, g: 0, b: 0, v: 0};
for (const instruction of PROGRAM) {
    instructionCounts[instruction]++;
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
```

You'll see that the new version improves upon the original in two ways:
1. First, I'd unnecessarily added 30 into the equation so all the non-starting instructions could be something like `BASIS * (count - 1)`; notice that 30 happens to be `BASIS * 5` (the number of non-starting instructions I was subtracting 1 off of), so that could be removed by just doing `BASIS * count`, which overall simplifies to `BASIS * PROGRAM.length` as per above.

2. Second, I'd also unnecessarily used a logarithm and a bitwise-like equation to subtract off sub-maximal losses from instruction transitions. Now, if there's at least one "o" in the input, it can skip reading the input and immediately know it needs to subtract 5. If there are no o's, with at least one "y" it can subtract 4. And so on.

   How does this work? Why doesn't it need to determine if there are gaps between other instructions? Well, turns out it doesn't matter if there's a gap or not. If only Violet is missing, it still takes a loss of 2 (compared to the maximal 6 from repeating colors) to transition to Blue just as it would if it stepped through Violet. The only difference is when it needs to stop transitioning, which is solely determined by the length of the consecutive sequence of missing trailing instructions in optimal ordering (Violet to Orange). See an Orange? You immediately know there are no missing trailing instructions, so getting to Orange will always introduce a loss of exactly 5 distance from one or more transitions. See no Oranges, but at least one Yellow? It'll take 4 to get to Yellow, and no 5th afterwards because there are no Oranges to transition to.
