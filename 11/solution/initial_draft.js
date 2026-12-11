console.clear();

const INPUT = document.querySelector("pre").innerText.trim().split("\n");

const INSTRUCTIONS = [];
for (const line of INPUT) {
    const [expr, cond] = line.substring(5).split(" if acc ");
    let val = Infinity;
    let neg = false;
    let condition = null;

    if (expr.includes(" - acc")) {
        val = parseInt(expr);
        neg = true;
    } else {
        const [lhs, rhs] = expr.split(" + ");
        val = rhs === "acc" ? parseInt(lhs) : parseInt(rhs);
    }

    if (cond) {
        const condVal = parseInt(cond.substring(1));
        const condOpGreater = cond[0] === ">";
        condition = {
            greater: condOpGreater,
            val: condVal,
        };
    }

    INSTRUCTIONS.push({
        condition,
        neg,
        val,
    });
}
console.log(INSTRUCTIONS);

let acc = 2026;
for (const instruction of INSTRUCTIONS) {
    if (!instruction.condition || (instruction.condition.greater ? acc > instruction.condition.val : acc < instruction.condition.val)) {
        if (instruction.neg) acc = -acc;
        acc += instruction.val;
    }
}
console.log("Part 1 answer:", acc);



/*

acc = acc - 26
acc = acc + 2000 if acc < 2001 # Must have acc = 2000 to not take this, acc = 4000 to take this
acc = acc - 1974

*/

let accRanges = [[2026, 2026]];
for (let i = INSTRUCTIONS.length - 1; i >= 0; i--) {
    console.log(i, accRanges.length);
    const instruction = INSTRUCTIONS[i];
    const prevAccRanges = accRanges;
    accRanges = [];
    for (const accRange of prevAccRanges) {
        const newAccRange = [...accRange];
        newAccRange[0] -= instruction.val;
        newAccRange[1] -= instruction.val;
        if (instruction.neg) {
            newAccRange[0] = -newAccRange[0];
            newAccRange[1] = -newAccRange[1];
        }
        if (newAccRange[1] < newAccRange[0]) {
            const temp = newAccRange[0];
            newAccRange[0] = newAccRange[1];
            newAccRange[1] = temp;
        }

        if (instruction.condition) {
            const greater = instruction.condition.greater;
            const pivotVal = instruction.condition.val;

            // Would any portion of the pre-instruction acc have even been able to pass the condition?
            if (greater) {
                const rangeMax = newAccRange[1];
                newAccRange[0] = Math.max(newAccRange[0], pivotVal + 1);
                newAccRange[1] = Math.max(newAccRange[1], pivotVal + 1);
                if (rangeMax === newAccRange[1]) {
                    accRanges.push(newAccRange);
                }
            } else {
                const rangeMin = newAccRange[0];
                newAccRange[0] = Math.min(newAccRange[0], pivotVal - 1);
                newAccRange[1] = Math.min(newAccRange[1], pivotVal - 1);
                if (rangeMin === newAccRange[0]) {
                    accRanges.push(newAccRange);
                }
            }

            // Would any portion of the no-instruction accRange have even been able to NOT pass the condition?
            if (greater) {
                const rangeMin = accRange[0];
                accRange[0] = Math.min(accRange[0], pivotVal);
                accRange[1] = Math.min(accRange[1], pivotVal);
                if (rangeMin === accRange[0]) {
                    accRanges.push(accRange);
                }
            } else {
                const rangeMax = accRange[1];
                accRange[0] = Math.max(accRange[0], pivotVal);
                accRange[1] = Math.max(accRange[1], pivotVal);
                if (rangeMax === accRange[1]) {
                    accRanges.push(accRange);
                }
            }
        } else {
            accRanges.push(newAccRange);
        }
    }

    // Now merge accRanges.
    // This is the *really* inefficient part of this initial solution, but it's tolerable enough to pass!
    for (let i = accRanges.length - 1; i >= 1; i--) {
        for (let j = i - 1; j >= 0; j--) {
            let rangeA = accRanges[j];
            let rangeB = accRanges[i];
            if (rangeA[0] > rangeB[0]) {
                const temp = rangeA;
                rangeA = rangeB;
                rangeB = temp;
            }

            if (rangeA[1] >= rangeB[0] - 1) {
                rangeA[0] = Math.min(rangeA[0], rangeB[0]);
                rangeA[1] = Math.max(rangeA[1], rangeB[1]);
                accRanges[i] = rangeA;
                accRanges.splice(j, 1);
                i--;
            }
        }
    }
}

let numAnswers = 0;
for (const accRange of accRanges) {
    numAnswers += accRange[1] - accRange[0] + 1;
}
console.log("Part 2 answer:", numAnswers);



// Individual values solution. Just produces too many values, taking forever and running out of memory. :(
//  Tried throwing a BoundlessSet class I'd made at it, and that got about ~63% of the way through
//  with ~100 million values before the page ran out of memory anyway.
//  The answer ended up being on the order of hundreds of trillions so there's NO way this could've ever worked!

// let accs = new Set([2026]);
// for (let i = INSTRUCTIONS.length - 1; i >= 0; i--) {
//     console.log(i, accs.size);
//     const instruction = INSTRUCTIONS[i];
//     if (i < 145 && instruction.condition) {
//         debugger;
//         throw null;
//     }
//     const prevAccs = accs;
//     accs = new Set();
//     for (const acc of prevAccs) {
//         let newAcc = acc;
//         newAcc -= instruction.val;
//         if (instruction.neg) newAcc = -newAcc;

//         if (instruction.condition) {
//             // Would the pre-instruction acc have even been able to pass the condition?
//             if (instruction.condition.greater ? newAcc > instruction.condition.val : newAcc < instruction.condition.val) {
//                 accs.add(newAcc);
//             }

//             // Would the no-instruction acc have even been able to NOT pass the condition?
//             if (!(instruction.condition.greater ? acc > instruction.condition.val : acc < instruction.condition.val)) {
//                 accs.add(acc);
//             }
//         } else {
//             accs.add(newAcc);
//         }
//     }
// }
// console.log("Part 2 answer:", accs.size, accs);
