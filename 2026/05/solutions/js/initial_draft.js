console.clear();

const INPUT = document.querySelector("pre").innerText.trim().split(" ");

const S = {
    wrt: Symbol("wrt"),
    mul: Symbol("mul"),
    div: Symbol("div"),
    rep: Symbol("rep"),
    oct: Symbol("oct"),
    bksp: Symbol("bksp"),
};

const INSTRUCTIONS = new Set();
for (let input of INPUT) {
    input = input.replaceAll("[", "").replaceAll("]", "").trim();

    let A = null;
    let B = null;
    let type = S.wrt;

    if (input === "oct") {
        type = S.oct;
    } else if (input === "bksp") {
        type = S.bksp;
    } else {
        if (input.includes("->")) {
            A = parseInt(input[0]);
            B = parseInt(input[3]);
            type = S.rep;
        } else if (input[0] === "/") {
            A = parseInt(input[1]);
            type = S.div;
        } else if (input[0] === "*") {
            A = parseInt(input[1]);
            type = S.mul;
        } else {
            A = parseInt(input[0]);
            type = S.wrt;
        }
    }

    INSTRUCTIONS.add({ A, B, type });
}

// Part 1
{
    function pushButton(val, button) {
        switch (button.type) {
            case S.wrt: {
                return 10 * val + button.A;
                break;
            }
            case S.mul: {
                return val * button.A;
                break;
            }
            case S.div: {
                return Math.floor(val / button.A);
                break;
            }
            case S.rep: {
                const str = String(val);
                return parseInt(str.replaceAll(String(button.A), String(button.B)));
                break;
            }
            case S.oct: {
                let result = 0;
                let place = 1;
                let pow = 0;
                while (place < val) {
                    place *= 8;
                    pow++;
                }
                if (pow === 0) return val; // Had to add this.
                while (val > 0) {
                    place /= 8;
                    pow--;
                    while (val >= place) {
                        val -= place;
                        result += 10**pow;
                    }
                }
                return result;
                break;
            }
            case S.bksp: {
                return Math.floor(val / 10);
                break;
            }
        }
    }

    const vals = new Set();
    for (const inst1 of INSTRUCTIONS) {
        for (const inst2 of INSTRUCTIONS) {
            for (const inst3 of INSTRUCTIONS) {
                let val = 0;
                val = pushButton(val, inst1);
                val = pushButton(val, inst2);
                val = pushButton(val, inst3);
                vals.add(val);
                if (val % 1 !== 0) {
                    console.error("Uh oh!", inst1, inst2, inst3, val);
                    debugger;
                    val = 0;
                    val = pushButton(val, inst1);
                    val = pushButton(val, inst2);
                    val = pushButton(val, inst3);
                }
            }
        }
    }

    let totalVal = 0;
    for (const val of vals) totalVal += val;
    console.log("Part 1 answer:", totalVal);
}



// Part 2
{
    // const INSTRUCTION_TYPES = {};
    // for (const s of Object.values(S)) {
    //     INSTRUCTION_TYPES[s] = [];
    // }
    // for (const inst of INSTRUCTIONS) {
    //     INSTRUCTION_TYPES[inst.type].push(inst);
    // }
    // console.log(INSTRUCTION_TYPES);

    function pushButton(val, button) {
        switch (button.type) {
            case S.wrt: {
                return 10 * val + button.A;
                break;
            }
            case S.mul: {
                return val * button.A;
                break;
            }
            case S.div: {
                return Math.floor(val / button.A);
                break;
            }
            case S.rep: {
                const str = String(val);
                return parseInt(str.replaceAll(String(button.A), String(button.B)));
                break;
            }
            case S.oct: {
                return parseInt(val.toString(8)); // Yeah, my converter was wrong. I remembered toString() could use a radix, but forgot how exactly it worked, and didn't realize that Number had its own override to provide that radix parameter!
                break;
            }
            case S.bksp: {
                return Math.floor(val / 10);
                break;
            }
        }
    }

    const vals = new Set([0]);
    const newlyReachable = [];
    for (let index = 0; index < 1000; index++) {
        const newSet = new Set();
        newlyReachable.push(newSet);
        const prevSet = index === 0 ? new Set([0]) : newlyReachable[index - 1];
        for (const prevVal of prevSet) {
            for (const inst of INSTRUCTIONS) {
                let newVal = pushButton(prevVal, inst);
                newVal = newVal > 9999 ? prevVal : newVal;
                if (!vals.has(newVal)) {
                    if (newVal > 9999 || newVal < 0 || newVal % 1 !== 0) {
                        console.error("Uh oh!", ttl, inst, prevVal, newVal);
                        debugger;
                    }
                    vals.add(newVal);
                    newSet.add(newVal);
                }
            }
        }
        if (newSet.size === 0) {
            console.warn("No new additions!");
            break;
        }
    }

    // // Tried to brute-force just a bunch of instructions. Didn't work, naturally, but a man could dream.
    // const LIMIT = 12;
    // function tryAnother(val, ttl) {
    //     if (ttl <= 0) {
    //         return;
    //     } else {
    //         for (const inst of INSTRUCTIONS) {
    //             let newVal = pushButton(val, inst);
    //             newVal = newVal > 9999 ? val : newVal;
    //             vals.add(newVal);
    //             if (newVal % 1 !== 0) {
    //                 console.error("Uh oh!", ttl, inst, val);
    //                 debugger;
    //             }
    //             tryAnother(newVal, ttl - 1);
    //         }
    //     }
    // }
    // tryAnother(0, LIMIT);

    let totalVal = 0;
    for (const val of vals) totalVal += val;
    console.log("Part 2 answer:", totalVal);
}
