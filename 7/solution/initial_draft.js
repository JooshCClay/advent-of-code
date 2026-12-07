console.clear();

const INPUT = document.querySelector("pre").innerText.trim().split("\n");

// Oh darn there can be multiple rules per location...
const locations = new Map();
const knownLocs = new Set();

function pushRule(locOrArr, locObj) {
    // Normalize order of "bet" type because it is symmetrical.
    if (locObj.type === "bet" && locObj.A > locObj.B) {
        const temp = locObj.A;
        locObj.A = locObj.B;
        locObj.B = temp;
    }

    const locObjs = typeof locOrArr === "string" ? locations.getOrInsert(locOrArr, []) : locOrArr;
    for (const rule of locObjs) {
        let duplicate = true;
        for (const key of Object.keys(rule)) {
            if (rule[key] !== locObj[key]) {
                duplicate = false;
                break;
            }
        }
        if (duplicate) return false;
    }
    locObjs.push(locObj);

    // I forgot to consider that this is another avenue for locations to become known... I had the answer for AT LEAST AN HOUR
    if (locObj.type === "abs") {
        if (typeof locOrArr === "string") {
            knownLocs.add(locOrArr);
        } else {
            for (const [loc, arr] of locations) {
                if (arr === locOrArr) {
                    knownLocs.add(loc);
                    break;
                }
            }
        }
    }

    return true;
}

function replaceLocAWithB(A, B) {
    locations.delete(A);
    knownLocs.delete(A);
    for (const rules of locations.values()) {
        for (const rule of rules) {
            for (const key of ["A", "B", "M"]) {
                if (key in rule && rule[key] === A) rule[key] = B;
            }
        }
        // Avoid creating duplicate rules.
        for (let ruleI = 0; ruleI < rules.length - 1; ruleI++) {
            for (let ruleJ = ruleI + 1; ruleJ < rules.length; ruleJ++) {
                let duplicate = true;
                for (const key of Object.keys(rules[ruleI])) {
                    if (rules[ruleI][key] !== rules[ruleJ][key]) {
                        duplicate = false;
                        break;
                    }
                }
                if (duplicate) {
                    rules.pop(ruleJ);
                    ruleJ--;
                    continue;
                }
            }
        }
    }
}

for (let line of INPUT) {
    line = line.trim();
    if (line.includes(" is at ")) {
        const [loc, coords] = line.split(" is at ");
        const [x, y] = coords.split(",");

        const locObjs = locations.getOrInsert(loc.trim(), []);
        pushRule(locObjs, { type: "abs", x: parseInt(x.trim()), y: parseInt(y.trim()) });
        knownLocs.add(loc.trim());
    } else if (line.includes(" is between ")) {
        const [loc, locs] = line.split(" is between ");
        const [locA, locB] = locs.split(" and ");

        const locObjs = locations.getOrInsert(loc.trim(), []);
        pushRule(locObjs, { type: "bet", A: locA.trim(), B: locB.trim() });
    } else {
        const [loc, rest] = line.split(" is ");
        const [coords, locA] = rest.split(" from ");
        const [x, y] = coords.split(",");

        const locObjs = locations.getOrInsert(loc.trim(), []);
        pushRule(locObjs, { type: "rel", x: parseInt(x.trim()), y: parseInt(y.trim()), A: locA.trim() });
    }
}

// Part 2 was sly...
for (const [loc, locObjs] of locations) {
    for (const locObj of locObjs) {
        if (locObj.type === "rel") {
            const relLoc = locObj.A;

            const relLocObjs = locations.getOrInsert(relLoc, []);
            pushRule(relLocObjs, { type: "rel", x: -locObj.x, y: -locObj.y, A: loc }); // Forgot to add A here for a while, caused an infinite loop.
        } else if (locObj.type === "bet") {
            const relLocA = locObj.A;
            const relLocB = locObj.B;

            const relLocAObjs = locations.getOrInsert(relLocA, []);
            const relLocBObjs = locations.getOrInsert(relLocB, []);
            
            pushRule(relLocAObjs, { type: "mir", A: relLocB, M: loc });
            pushRule(relLocBObjs, { type: "mir", A: relLocA, M: loc });
        }
    }
}

let madeChange = true;
while (madeChange) {
    madeChange = false;
    for (const [loc, locObjs] of locations) {
        // Check for singleton derivations.
        for (const locObj of locObjs) {
            if (locObj.type === "rel") {
                const relLoc = locObj.A;

                const relLocObjs = locations.getOrInsert(relLoc, []);
                if (pushRule(relLocObjs, { type: "rel", x: -locObj.x, y: -locObj.y, A: loc })) madeChange = true;
            } else if (locObj.type === "bet") {
                const relLocA = locObj.A;
                const relLocB = locObj.B;

                const relLocAObjs = locations.getOrInsert(relLocA, []);
                const relLocBObjs = locations.getOrInsert(relLocB, []);
                
                if (pushRule(relLocAObjs, { type: "mir", A: relLocB, M: loc })) madeChange = true;
                if (pushRule(relLocBObjs, { type: "mir", A: relLocA, M: loc })) madeChange = true;
            }
        }

        // Check for pairwise derivations.
        for (let i = 0; i < locObjs.length - 1; i++) {
            for (let j = i + 1; j < locObjs.length; j++) {
                let locObj1 = locObjs[i];
                let locObj2 = locObjs[j];
                
                // Normalize "type" order so later checks don't have to check both directions.
                if (locObj1.type > locObj2.type) { // Got THESE mixed up...
                    const temp = locObj1;
                    locObj1 = locObj2;
                    locObj2 = temp;
                }

                // TODO - Probably need more rules here!

                // If a location mirrors the same point A over two distinct point Ms, then those Ms are identical; replace every instance of M2 with M1 (unless it's X or SHOVEL).
                if (locObj1.type === "mir" && locObj2.type === "mir" && locObj1.A === locObj2.A && locObj1.M !== locObj2.M) {
                    if (locObj2.M === "X" || locObj2.M === "SHOVEL") {
                        console.warn("Almost did a bad!");
                        const temp = locObj1;
                        locObj1 = locObj2;
                        locObj2 = temp;
                        if (locObj2.M === "X" || locObj2.M === "SHOVEL") {
                            debugger;
                            throw new Error("SHOVEL and X are apparently the same point?");
                        }
                    }

                    // Did not do this at first, and accidentally mutated my own replacement string...
                    const M1 = locObj1.M;
                    const M2 = locObj2.M;

                    madeChange = true;
                    const m1LocObjs = locations.getOrInsert(M1, []);
                    for (const rule of locations.getOrInsert(M2, [])) {
                        pushRule(m1LocObjs, rule);
                    }

                    replaceLocAWithB(M2, M1);
                }
                // If a location mirrors two distinct point As over the same point M, then those As are identical; replace every instance of A2 with A1 (unless it's X or SHOVEL).
                if (locObj1.type === "mir" && locObj2.type === "mir" && locObj1.A !== locObj2.A && locObj1.M === locObj2.M) {
                    if (locObj2.A === "X" || locObj2.A === "SHOVEL") {
                        console.warn("Almost did a bad!");
                        const temp = locObj1;
                        locObj1 = locObj2;
                        locObj2 = temp;
                        if (locObj2.A === "X" || locObj2.A === "SHOVEL") {
                            debugger;
                            throw new Error("SHOVEL and X are apparently the same point?");
                        }
                    }

                    const A1 = locObj1.A;
                    const A2 = locObj2.A;

                    madeChange = true;
                    const a1LocObjs = locations.getOrInsert(A1, []);
                    for (const rule of locations.getOrInsert(A2, [])) {
                        pushRule(a1LocObjs, rule);
                    }

                    replaceLocAWithB(A2, A1);
                }

                // If a location is between the same point B for two distinct point As, then those As are identical; replace every instance of A2 with A1 (unless it's X or SHOVEL).
                if (locObj1.type === "bet" && locObj2.type === "bet" && locObj1.B === locObj2.B && locObj1.A !== locObj2.A) {
                    if (locObj2.A === "X" || locObj2.A === "SHOVEL") {
                        console.warn("Almost did a bad!");
                        const temp = locObj1;
                        locObj1 = locObj2;
                        locObj2 = temp;
                        if (locObj2.A === "X" || locObj2.A === "SHOVEL") {
                            debugger;
                            throw new Error("SHOVEL and X are apparently the same point?");
                        }
                    }

                    const A1 = locObj1.A;
                    const A2 = locObj2.A;

                    madeChange = true;
                    const a1LocObjs = locations.getOrInsert(A1, []);
                    for (const rule of locations.getOrInsert(A2, [])) {
                        pushRule(a1LocObjs, rule);
                    }

                    replaceLocAWithB(A2, A1);
                }
                // If a location is between the same point A for two distinct point Bs, then those Bs are identical; replace every instance of B2 with B1 (unless it's X or SHOVEL).
                if (locObj1.type === "bet" && locObj2.type === "bet" && locObj1.A === locObj2.A && locObj1.B !== locObj2.B) {
                    if (locObj2.B === "X" || locObj2.B === "SHOVEL") {
                        console.warn("Almost did a bad!");
                        const temp = locObj1;
                        locObj1 = locObj2;
                        locObj2 = temp;
                        if (locObj2.B === "X" || locObj2.B === "SHOVEL") {
                            debugger;
                            throw new Error("SHOVEL and X are apparently the same point?");
                        }
                    }

                    const B1 = locObj1.B;
                    const B2 = locObj2.B;

                    madeChange = true;
                    const b1LocObjs = locations.getOrInsert(B1, []);
                    for (const rule of locations.getOrInsert(B2, [])) {
                        pushRule(b1LocObjs, rule);
                    }

                    replaceLocAWithB(B2, B1);
                }
                // If a location is between the same point A1 and B2 for two distinct points A2 and B1, then those A2 and B1 are identical; replace every instance of A2 with B1 (unless it's X or SHOVEL).
                if (locObj1.type === "bet" && locObj2.type === "bet" && locObj1.A === locObj2.B && locObj1.B !== locObj2.A) {
                    if (locObj2.A === "X" || locObj2.A === "SHOVEL") {
                        console.warn("Almost did a bad!");
                        const temp = locObj1;
                        locObj1 = locObj2;
                        locObj2 = temp;
                        if (locObj2.A === "X" || locObj2.A === "SHOVEL") {
                            debugger;
                            throw new Error("SHOVEL and X are apparently the same point?");
                        }
                    }

                    const B1 = locObj1.B;
                    const A2 = locObj2.A;

                    madeChange = true;
                    const b1LocObjs = locations.getOrInsert(B1, []);
                    for (const rule of locations.getOrInsert(A2, [])) {
                        pushRule(b1LocObjs, rule);
                    }

                    replaceLocAWithB(A2, B1);
                }
                // If a location is between the same point A2 and B1 for two distinct points A1 and B2, then those A1 and B2 are identical; replace every instance of B2 with A1 (unless it's X or SHOVEL).
                if (locObj1.type === "bet" && locObj2.type === "bet" && locObj1.B === locObj2.A && locObj1.A !== locObj2.B) {
                    if (locObj2.B === "X" || locObj2.B === "SHOVEL") {
                        console.warn("Almost did a bad!");
                        const temp = locObj1;
                        locObj1 = locObj2;
                        locObj2 = temp;
                        if (locObj2.B === "X" || locObj2.B === "SHOVEL") {
                            debugger;
                            throw new Error("SHOVEL and X are apparently the same point?");
                        }
                    }

                    const A1 = locObj1.A;
                    const B2 = locObj2.B;

                    madeChange = true;
                    const a1LocObjs = locations.getOrInsert(A1, []);
                    for (const rule of locations.getOrInsert(B2, [])) {
                        pushRule(a1LocObjs, rule);
                    }

                    replaceLocAWithB(B2, A1);
                }

                // If a location is relative the same offset from two distinct point As, then those As are identical; replace every instance of A2 with A1 (unless it's X or SHOVEL).
                if (locObj1.type === "rel" && locObj2.type === "rel" && locObj1.x === locObj2.x && locObj1.y === locObj2.y && locObj1.A !== locObj2.A) {
                    if (locObj2.A === "X" || locObj2.A === "SHOVEL") {
                        console.warn("Almost did a bad!");
                        const temp = locObj1;
                        locObj1 = locObj2;
                        locObj2 = temp;
                        if (locObj2.A === "X" || locObj2.A === "SHOVEL") {
                            debugger;
                            throw new Error("SHOVEL and X are apparently the same point?");
                        }
                    }

                    const A1 = locObj1.A;
                    const A2 = locObj2.A;

                    madeChange = true;
                    const a1LocObjs = locations.getOrInsert(A1, []);
                    for (const rule of locations.getOrInsert(A2, [])) {
                        pushRule(a1LocObjs, rule);
                    }

                    replaceLocAWithB(A2, A1);
                }

                // If a location is directly relative (but not with the same offset) to two distinct point As, then those As are directly relative to each other; add rules to them.
                if (locObj1.type === "rel" && locObj2.type === "rel" && (locObj1.x !== locObj2.x || locObj1.y !== locObj2.y) && locObj1.A !== locObj2.A) {
                    const locA1 = locObj1.A;
                    const locA2 = locObj2.A;
                    const locA1NewRule = { type: "rel", x: locObj2.x - locObj1.x, y: locObj2.y - locObj1.y, A: locA2 }; // Got this math mixed up...
                    const locA2NewRule = { type: "rel", x: -locA1NewRule.x, y: -locA1NewRule.y, A: locA1 }; // Accidentally added a "locA1" property instead of "A"...
                    
                    // Was using ||= here... and it was SHORT CIRCUITING >:(
                    if (pushRule(locA1, locA1NewRule)) madeChange = true;
                    if (pushRule(locA2, locA2NewRule)) madeChange = true;
                }

                // Check for mirror-compounding. If this location X has a mirror rule with some A1 and M1 and a relative rule with some location Y,
                //  and Y has a mirror rule with some A2 and M2 (with distinct M1 and M2), check if A2 from A1 (note the order) have a relative rule with each other
                //  matching the offsets between X from Y. If so, then M1 and M2 are identical; replace every instance of M2 with M1 (unless it's X or SHOVEL).
                // This turned out to be a useless rule, I think... I got my coordinates flipped when I thought I saw an example of this. :(
                if (locObj1.type === "mir" && locObj2.type === "rel") {
                    const A1 = locObj1.A;
                    let M1 = locObj1.M;
                    const Y = locObj2.A;
                    outerLoop: for (const locObjY of locations.getOrInsert(Y, [])) {
                        if (locObjY.type === "mir") {
                            const A2 = locObjY.A;
                            let M2 = locObjY.M;
                            if (M1 !== M2) {
                                for (const locObjA2 of locations.getOrInsert(A2, [])) {
                                    if (locObjA2.type === "rel" && locObjA2.A === A1 && locObjA2.x === locObj2.x && locObjA2.y === locObj2.y) {
                                        // M1 and M2 are identical.
                                        if (M2 === "X" || M2 === "SHOVEL") {
                                            console.warn("Almost did a bad!");
                                            const temp = M1;
                                            M1 = M2;
                                            M2 = temp;
                                            if (M2 === "X" || M2 === "SHOVEL") {
                                                debugger;
                                                throw new Error("SHOVEL and X are apparently the same point?");
                                            }
                                        }
                                        madeChange = true;
                                        replaceLocAWithB(M2, M1);
                                        break outerLoop;
                                    }
                                }
                            }
                        }
                    }
                }

                // Check for mirror-aligning. If this location X has a mirror rule with some A1 and M1 and a relative rule with some location Y,
                //  and Y has a mirror rule with some A2 and M2 (with distinct M1 and M2), check if A1 from A2 (note the order) have a relative rule with each other
                //  matching the offsets between X from Y. If so, then M1 from M2 have the same offset; add rules to them.
                if (locObj1.type === "mir" && locObj2.type === "rel") {
                    const A1 = locObj1.A;
                    const M1 = locObj1.M;
                    const Y = locObj2.A;
                    for (const locObjY of locations.getOrInsert(Y, [])) {
                        if (locObjY.type === "mir") {
                            const A2 = locObjY.A;
                            const M2 = locObjY.M;
                            if (M1 !== M2) {
                                for (const locObjA1 of locations.getOrInsert(A1, [])) {
                                    if (locObjA1.type === "rel" && locObjA1.A === A2 && locObjA1.x === locObj2.x && locObjA1.y === locObj2.y) {
                                        // M1 has the same offset from M2.
                                        const locM1NewRule = { type: "rel", x: locObj2.x, y: locObj2.y, A: M2 };
                                        const locM2NewRule = { type: "rel", x: -locM1NewRule.x, y: -locM1NewRule.y, A: M1 };
                                        
                                        if (pushRule(M1, locM1NewRule)) {
                                            localMadeChange = true;
                                            madeChange = true;
                                        }
                                        if (pushRule(M2, locM2NewRule)) {
                                            localMadeChange = true;
                                            madeChange = true;
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

// Original Part 1 solution, back when I assumed each location had only one piece of information, and didn't use inferencing.
//  Also before the pushRule() utility.
if (false) {
    const depsSet = new Set();
    const depsResolutionQueue = [];
    let depsQueue = ["X"];
    while (depsQueue.length > 0) {
        const queue = depsQueue;
        depsQueue = [];
        for (const dep of queue) {
            if (!knownLocs.has(dep) && !depsSet.has(dep)) {
                depsSet.add(dep);
                depsResolutionQueue.push(dep);
                const locObj = locations.get(dep);
                try {
                    depsQueue.push(locObj.A);
                } catch (err) {
                    console.warn(queue, depsQueue, JSON.stringify(dep), locObj);
                    throw err;
                }
                if ("B" in locObj) depsQueue.push(locObj.B);
            }
        }
    }

    for (let i = depsResolutionQueue.length - 1; i >= 0; i--) {
        const locObj = locations.get(depsResolutionQueue[i]);
        const newLocObj = { type: "abs", x: -1, y: -1 };
        if (locObj.type === "rel") {
            const relALocObj = locations.get(locObj.A);
            newLocObj.x = relALocObj.x + locObj.x;
            newLocObj.y = relALocObj.y + locObj.y;
        } else {
            const relALocObj = locations.get(locObj.A);
            const relBLocObj = locations.get(locObj.B);
            newLocObj.x = (relALocObj.x + relBLocObj.x) / 2;
            newLocObj.y = (relALocObj.y + relBLocObj.y) / 2;
        }
        knownLocs.add(depsResolutionQueue[i]); // Forgot this at first! Shouldn't strictly be necessary, though.
        locations.set(depsResolutionQueue[i], newLocObj);
    }
}

let depsSet = new Set();
let depsResolutionQueue = [];
let depsQueue = ["SHOVEL"];
while (depsQueue.length > 0) {
    const queue = depsQueue;
    depsQueue = [];
    for (const dep of queue) {
        if (!knownLocs.has(dep) && !depsSet.has(dep)) {
            depsSet.add(dep);
            depsResolutionQueue.push(dep);
            const locObjs = locations.get(dep);
            for (const locObj of locObjs) {
                if ("A" in locObj) depsQueue.push(locObj.A);
                if ("B" in locObj) depsQueue.push(locObj.B);
                if ("M" in locObj) depsQueue.push(locObj.M);
            }
        }
    }
}

let redoSet = new Set();
for (let i = depsResolutionQueue.length - 1; i >= 0; i--) {
    const loc = depsResolutionQueue[i];
    const locObjs = locations.get(loc);
    const newLocObj = { type: null, x: -1, y: -1 };
    for (const locObj of locObjs) {
        if (locObj.type === "rel" && knownLocs.has(locObj.A)) {
            let relALocObj = {};
            for (const subLocObj of locations.get(locObj.A)) {
                if (subLocObj.type === "abs") {
                    relALocObj = subLocObj;
                    break;
                }
            }
            newLocObj.type = "abs";
            newLocObj.x = relALocObj.x + locObj.x;
            newLocObj.y = relALocObj.y + locObj.y;
        } else if (locObj.type === "bet" && knownLocs.has(locObj.A) && knownLocs.has(locObj.B)) {
            let relALocObj = {};
            for (const subLocObj of locations.get(locObj.A)) {
                if (subLocObj.type === "abs") {
                    relALocObj = subLocObj;
                    break;
                }
            }
            let relBLocObj = {};
            for (const subLocObj of locations.get(locObj.B)) {
                if (subLocObj.type === "abs") {
                    relBLocObj = subLocObj;
                    break;
                }
            }
            newLocObj.type = "abs";
            newLocObj.x = (relALocObj.x + relBLocObj.x) / 2;
            newLocObj.y = (relALocObj.y + relBLocObj.y) / 2;
        } else if (locObj.type === "mir" && knownLocs.has(locObj.A) && knownLocs.has(locObj.M)) {
            let relALocObj = {};
            for (const subLocObj of locations.get(locObj.A)) {
                if (subLocObj.type === "abs") {
                    relALocObj = subLocObj;
                    break;
                }
            }
            let relMLocObj = {};
            for (const subLocObj of locations.get(locObj.M)) {
                if (subLocObj.type === "abs") {
                    relMLocObj = subLocObj;
                    break;
                }
            }
            newLocObj.type = "abs";
            newLocObj.x = 2 * relMLocObj.x - relALocObj.x;
            newLocObj.y = 2 * relMLocObj.y - relALocObj.y;
        } else if (locObj.type === "abs") {
            newLocObj.type = "_SKIP";
        }
        if (newLocObj.type !== null) break;
    }
    if (newLocObj.type === null) {
        redoSet.add(loc);
    } else if (newLocObj.type !== "_SKIP") {
        knownLocs.add(loc); // Forgot this at first! Shouldn't strictly be necessary, though.
        pushRule(locObjs, newLocObj);
    }
}

console.warn(redoSet);

let resLocObjs = locations.get("SHOVEL");
let resLocObj = {};
for (const locObj of resLocObjs) {
    if (locObj.type === "abs") {
        resLocObj = locObj;
        break;
    }
}
console.log("Part 1 answer:", `${resLocObj.x},${resLocObj.y}`);

depsSet = new Set();
depsResolutionQueue = [];
depsQueue = ["X"];
while (depsQueue.length > 0) {
    const queue = depsQueue;
    depsQueue = [];
    for (const dep of queue) {
        if (!knownLocs.has(dep) && !depsSet.has(dep)) {
            depsSet.add(dep);
            depsResolutionQueue.push(dep);
            const locObjs = locations.get(dep);
            try {
                for (const locObj of locObjs) {
                    if ("A" in locObj) depsQueue.push(locObj.A);
                    if ("B" in locObj) depsQueue.push(locObj.B);
                    if ("M" in locObj) depsQueue.push(locObj.M);
                }
            } catch (err) {
                debugger;
                throw err;
            }
        }
    }
}

redoSet = new Set();
for (let i = depsResolutionQueue.length - 1; i >= 0; i--) {
    const loc = depsResolutionQueue[i];
    const locObjs = locations.get(loc);
    const newLocObj = { type: null, x: -1, y: -1 };
    for (const locObj of locObjs) {
        if (locObj.type === "rel" && knownLocs.has(locObj.A)) {
            let relALocObj = {};
            for (const subLocObj of locations.get(locObj.A)) {
                if (subLocObj.type === "abs") {
                    relALocObj = subLocObj;
                    break;
                }
            }
            newLocObj.type = "abs";
            newLocObj.x = relALocObj.x + locObj.x;
            newLocObj.y = relALocObj.y + locObj.y;
        } else if (locObj.type === "bet" && knownLocs.has(locObj.A) && knownLocs.has(locObj.B)) {
            let relALocObj = {};
            for (const subLocObj of locations.get(locObj.A)) {
                if (subLocObj.type === "abs") {
                    relALocObj = subLocObj;
                    break;
                }
            }
            let relBLocObj = {};
            for (const subLocObj of locations.get(locObj.B)) {
                if (subLocObj.type === "abs") {
                    relBLocObj = subLocObj;
                    break;
                }
            }
            newLocObj.type = "abs";
            newLocObj.x = (relALocObj.x + relBLocObj.x) / 2;
            newLocObj.y = (relALocObj.y + relBLocObj.y) / 2;
        } else if (locObj.type === "mir" && knownLocs.has(locObj.A) && knownLocs.has(locObj.M)) {
            let relALocObj = {};
            for (const subLocObj of locations.get(locObj.A)) {
                if (subLocObj.type === "abs") {
                    relALocObj = subLocObj;
                    break;
                }
            }
            let relMLocObj = {};
            for (const subLocObj of locations.get(locObj.M)) {
                if (subLocObj.type === "abs") {
                    relMLocObj = subLocObj;
                    break;
                }
            }
            newLocObj.type = "abs";
            newLocObj.x = 2 * relMLocObj.x - relALocObj.x;
            newLocObj.y = 2 * relMLocObj.y - relALocObj.y;
        } else if (locObj.type === "abs") {
            newLocObj.type = "_SKIP";
        }
        if (newLocObj.type !== null) break;
    }
    if (newLocObj.type === null) {
        redoSet.add(loc);
    } else if (newLocObj.type !== "_SKIP") {
        knownLocs.add(loc); // Forgot this at first! This is needed to identify already-located locations as such.
        pushRule(locObjs, newLocObj);
    }
}

let iterations = 0;
outerLoop: while (redoSet.size > 0) {
    iterations++;

    // No, it probably IS working, it's just not all points are determinable.
    for (const locObj of locations.get("X")) {
        if (locObj.type === "abs") {
            console.log(iterations);
            break outerLoop;
        }
    }
    if (iterations > 100000) {
        debugger;
        throw new Error("Doesn't seem to be working...");
    } else if (iterations > 10000) {
        // Failsafe...
        for (const loc of locations.keys()) {
            if (!knownLocs.has(loc)) redoSet.add(loc);
        }
    }

    for (const loc of redoSet) {
        const locObjs = locations.get(loc);
        const newLocObj = { type: null, x: -1, y: -1 };
        for (const locObj of locObjs) {
            if (locObj.type === "rel" && knownLocs.has(locObj.A)) {
                let relALocObj = {};
                for (const subLocObj of locations.get(locObj.A)) {
                    if (subLocObj.type === "abs") {
                        relALocObj = subLocObj;
                        break;
                    }
                }
                newLocObj.type = "abs";
                newLocObj.x = relALocObj.x + locObj.x;
                newLocObj.y = relALocObj.y + locObj.y;
            } else if (locObj.type === "bet" && knownLocs.has(locObj.A) && knownLocs.has(locObj.B)) {
                let relALocObj = {};
                for (const subLocObj of locations.get(locObj.A)) {
                    if (subLocObj.type === "abs") {
                        relALocObj = subLocObj;
                        break;
                    }
                }
                let relBLocObj = {};
                for (const subLocObj of locations.get(locObj.B)) {
                    if (subLocObj.type === "abs") {
                        relBLocObj = subLocObj;
                        break;
                    }
                }
                newLocObj.type = "abs";
                newLocObj.x = (relALocObj.x + relBLocObj.x) / 2;
                newLocObj.y = (relALocObj.y + relBLocObj.y) / 2;
            } else if (locObj.type === "mir" && knownLocs.has(locObj.A) && knownLocs.has(locObj.M)) {
                let relALocObj = {};
                for (const subLocObj of locations.get(locObj.A)) {
                    if (subLocObj.type === "abs") {
                        relALocObj = subLocObj;
                        break;
                    }
                }
                let relMLocObj = {};
                for (const subLocObj of locations.get(locObj.M)) {
                    if (subLocObj.type === "abs") {
                        relMLocObj = subLocObj;
                        break;
                    }
                }
                newLocObj.type = "abs";
                newLocObj.x = 2 * relMLocObj.x - relALocObj.x;
                newLocObj.y = 2 * relMLocObj.y - relALocObj.y;
            } else if (locObj.type === "abs") {
                newLocObj.type = "_SKIP";
            }
            if (newLocObj.type !== null) break;
        }
        if (newLocObj.type === null) {
            redoSet.add(loc);
        } else if (newLocObj.type !== "_SKIP") {
            redoSet.delete(loc);
            knownLocs.add(loc);
            pushRule(locObjs, newLocObj);
        }
    }
}

resLocObjs = locations.get("X");
resLocObj = {};
for (const locObj of resLocObjs) {
    if (locObj.type === "abs") {
        resLocObj = locObj;
        break;
    }
}
console.log("Part 2 answer:", `${resLocObj.x},${resLocObj.y}`);
