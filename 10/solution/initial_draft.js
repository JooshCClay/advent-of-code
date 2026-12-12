console.clear();

const INPUT = document.querySelector("pre").innerText.trim().split("\n");

const MAZE_REGIONS = [];
let currentMaze = [];
for (const line of INPUT) {
    if (line.trim().length === 0) {
        MAZE_REGIONS.push(currentMaze);
        currentMaze = [];
    } else {
        currentMaze.push(line);
    }
}
if (currentMaze.length > 0) {
    MAZE_REGIONS.push(currentMaze);
    currentMaze = [];
}

for (let regionIndex = 0; regionIndex < MAZE_REGIONS.length; regionIndex++) {
    const REGION = MAZE_REGIONS[regionIndex];
    const SUB_REGIONS = [];
    const borderIndices = [];
    xLoop: for (let xIndex = 0; xIndex < REGION[0].length; xIndex++) {
        for (let yIndex = 0; yIndex < REGION.length; yIndex++) {
            if (REGION[yIndex][xIndex] !== "#") {
                continue xLoop;
            }
        }
        borderIndices.push(xIndex);
    }
    
    for (let borderIndicesIndex = 0; borderIndicesIndex < borderIndices.length - 1; borderIndicesIndex++) {
        const subRegion = [];
        for (let yIndex = 0; yIndex < REGION.length; yIndex++) {
            subRegion.push(REGION[yIndex].substring(borderIndices[borderIndicesIndex], borderIndices[borderIndicesIndex + 1] + 1));
        }
        SUB_REGIONS.push(subRegion);
    }

    MAZE_REGIONS[regionIndex] = SUB_REGIONS;
}

function getMinInstructions(subRegion) {
    const map = [];
    const start = [-1, -1];
    const end = [-1, -1];
    for (let y = 0; y < subRegion.length; y++) {
        const subRegionRow = subRegion[y];
        const mapRow = [];
        map.push(mapRow);
        for (let x = 0; x < subRegionRow.length; x++) {
            const symbol = subRegionRow[x];
            switch (symbol) {
                case "#":
                    mapRow.push({ y, x, walkable: false });
                    break;
                case "@":
                    if (start[0] !== -1 || start[1] !== -1) {
                        throw new Error(`Failed to parse input; multiple robots found in subregion at (${start[0]},${start[1]}) and (${y},${x}) (row,col)`);
                    }
                    start[0] = y;
                    start[1] = x;
                    mapRow.push( { y, x, walkable: true, startDist: 0, endDist: Infinity } ); // startDist unused
                    break;
                case "S":
                    if (end[0] !== -1 || end[1] !== -1) {
                        throw new Error(`Failed to parse input; multiple shelters found in subregion at (${end[0]},${end[1]}) and (${y},${x}) (row,col)`);
                    }
                    end[0] = y;
                    end[1] = x;
                    mapRow.push( { y, x, walkable: true, startDist: Infinity, endDist: 0 } ); // startDist unused
                    break;
                case ".":
                    mapRow.push( { y, x, walkable: true, startDist: Infinity, endDist: Infinity } ); // startDist unused
                    break;
                default:
                    throw new Error(`Unrecognized input symbol "${symbol}"`);
            }
        }
    }

    // Perform Dijkstra's to assign distances to all walkable tiles.
    let searchQueue = [map[end[0]][end[1]]];
    while (searchQueue.length > 0) {
        const queue = searchQueue;
        searchQueue = [];
        for (const tile of queue) {
            if (tile.walkable) {
                const y = tile.y;
                const x = tile.x;
                const nTile = map[y - 1][x];
                const sTile = map[y + 1][x];
                const wTile = map[y][x - 1];
                const eTile = map[y][x + 1];
                const adjTiles = [nTile, sTile, wTile, eTile];
                const adjDist = tile.endDist + 1;

                for (const adjTile of adjTiles) {
                    if (adjTile.walkable && adjDist < adjTile.endDist) {
                        adjTile.endDist = adjDist;
                        searchQueue.push(adjTile);
                    }
                }
            }
        }
    }
    
    // Trace path from start to end, chasing minimal endDist.
    let moves = "";
    let currentTile = map[start[0]][start[1]];
    while (currentTile.endDist > 0) {
        const y = currentTile.y;
        const x = currentTile.x;
        const nTile = map[y - 1][x];
        const sTile = map[y + 1][x];
        const wTile = map[y][x - 1];
        const eTile = map[y][x + 1];
        const adjDist = currentTile.endDist - 1;

        if (adjDist === sTile.endDist) {
            moves += "D";
            currentTile = sTile;
        } else if (adjDist === eTile.endDist) {
            moves += "R";
            currentTile = eTile;
        } else if (adjDist === nTile.endDist) {
            moves += "U";
            currentTile = nTile;
        } else if (adjDist === wTile.endDist) {
            moves += "L";
            currentTile = wTile;
        } else {
            throw new Error(`No obvious next move! (${y},${x})`);
        }
    }

    return moves;
}

let distProd = 1;
for (const region of MAZE_REGIONS) {
    let distSum = 0;
    for (const subRegion of region) {
        const minMoves = getMinInstructions(subRegion);
        console.log(minMoves.length, minMoves);
        distSum += minMoves.length;
    }
    console.log("Region total:", distSum);
    distProd *= distSum;
}
console.log("Part 1 answer:", distProd);



function getCombinedMinInstructions(region) {
    const definitions = [];
    for (const subRegion of region) {
        const map = [];
        const start = [-1, -1];
        const end = [-1, -1];
        definitions.push({ map, start, end });
        for (let y = 0; y < subRegion.length; y++) {
            const subRegionRow = subRegion[y];
            const mapRow = [];
            map.push(mapRow);
            for (let x = 0; x < subRegionRow.length; x++) {
                const symbol = subRegionRow[x];
                switch (symbol) {
                    case "#":
                        mapRow.push({ y, x, walkable: false });
                        break;
                    case "@":
                        if (start[0] !== -1 || start[1] !== -1) {
                            throw new Error(`Failed to parse input; multiple robots found in subregion at (${start[0]},${start[1]}) and (${y},${x}) (row,col)`);
                        }
                        start[0] = y;
                        start[1] = x;
                        mapRow.push( { y, x, walkable: true, startDist: 0, endDist: Infinity } ); // startDist unused
                        break;
                    case "S":
                        if (end[0] !== -1 || end[1] !== -1) {
                            throw new Error(`Failed to parse input; multiple shelters found in subregion at (${end[0]},${end[1]}) and (${y},${x}) (row,col)`);
                        }
                        end[0] = y;
                        end[1] = x;
                        mapRow.push( { y, x, walkable: true, startDist: Infinity, endDist: 0 } ); // startDist unused
                        break;
                    case ".":
                        mapRow.push( { y, x, walkable: true, startDist: Infinity, endDist: Infinity } ); // startDist unused
                        break;
                    default:
                        throw new Error(`Unrecognized input symbol "${symbol}"`);
                }
            }
        }
    }

    // Perform Dijkstra's to assign distances to all walkable tiles.
    for (const { map, start, end } of definitions) {
        let searchQueue = [map[end[0]][end[1]]];
        while (searchQueue.length > 0) {
            const queue = searchQueue;
            searchQueue = [];
            for (const tile of queue) {
                if (tile.walkable) {
                    const y = tile.y;
                    const x = tile.x;
                    const nTile = map[y - 1][x];
                    const sTile = map[y + 1][x];
                    const wTile = map[y][x - 1];
                    const eTile = map[y][x + 1];
                    const adjTiles = [nTile, sTile, wTile, eTile];
                    const adjDist = tile.endDist + 1;

                    for (const adjTile of adjTiles) {
                        if (adjTile.walkable && adjDist < adjTile.endDist) {
                            adjTile.endDist = adjDist;
                            searchQueue.push(adjTile);
                        }
                    }
                }
            }
        }
    }

    // Partial AVL Tree implementation (we don't need full traversal).
    //
    // This is a direct JavaScript translation of the implementation described
    //  [here](https://www.w3schools.com/dsa/dsa_data_avltrees.php),
    //  EXCEPT that each node's data is an entry which needs
    //  to "bucket" together multiple states for the same cost.
    //
    // This is NOT implemented as a class because it's a micro-optimization,
    //  and even a single class definition slows this down by ~0.02 milliseconds
    //  on average (on my machine). (And this is copy-pasted from Day 1.)
    function getHeight(node) {
        if (node) {
            return node.height;
        } else {
            return 0;
        }
    }

    function getBalance(node) {
        if (node) {
            return getHeight(node.left) - getHeight(node.right);
        } else {
            return 0;
        }
    }

    function rightRotate(y) {
        const x = y.left;
        const T2 = x.right;
        x.right = y;
        y.left = T2;
        y.height = 1 + Math.max(getHeight(y.left), getHeight(y.right));
        x.height = 1 + Math.max(getHeight(x.left), getHeight(x.right));
        return x;
    }

    function leftRotate(x) {
        const y = x.right;
        const T2 = y.left;
        y.left = x;
        x.right = T2;
        x.height = 1 + Math.max(getHeight(x.left), getHeight(x.right));
        y.height = 1 + Math.max(getHeight(y.left), getHeight(y.right));
        return y;
    }

    function insert(node, state) {
        if (node) {
            if (state.pathCost + state.heuristicCost < node.data.cost) {
                node.left = insert(node.left, state);
            } else if (state.pathCost + state.heuristicCost > node.data.cost) {
                node.right = insert(node.right, state);
            } else {
                // AVL Trees can only hold one node per point of comparison, but we can have multiple states with the same cost.
                // So, in the event of a collision such as this, we need to add the state to the same node.
                node.data.statesArr.push(state);
            }

            // Update the balance factor and balance the tree.
            node.height = 1 + Math.max(getHeight(node.left), getHeight(node.right));
            const balance = getBalance(node);

            // Balancing the tree.
            if (balance > 1) {
                if (getBalance(node.left) < 0) {
                    // Left Right
                    node.left = leftRotate(node.left);
                } else {
                    // Left Left
                }
                return rightRotate(node);
            } else if (balance < -1) {
                if (getBalance(node.right) > 0) {
                    // Right Left
                    node.right = rightRotate(node.right);
                } else {
                    // Right Right
                }
                return leftRotate(node);
            }

            return node;
        } else {
            return {
                data: {
                    statesArr: [state],
                    cost: state.pathCost + state.heuristicCost,
                },
                left: null,
                right: null,
                height: 1,
            };
        }
    }

    function deleteState(node, targetState) {
        let current = node;
        const targetCost = targetState.pathCost + targetState.heuristicCost;
        while (current && targetCost !== current.data.cost) {
            current = targetCost < current.data.cost ? current.left : current.right;
        }
        if (current) {
            for (let index = current.data.statesArr.length - 1; index >= 0; index--) {
                if (current.data.statesArr[index] === targetState) {
                    current.data.statesArr.splice(index, 1);
                }
                if (current.data.statesArr.length === 0) {
                    return deleteNode(node, current);
                }
            }
        }
        return node;
    }

    function minValueNode(node) {
        let current = node;
        while (current.left) {
            current = current.left;
        }
        return current;
    }

    function deleteNode(node, targetNode) {
        if (!node) {
            return node;
        }

        if (targetNode.data.cost < node.data.cost) {
            node.left = deleteNode(node.left, targetNode);
        } else if (targetNode.data.cost > node.data.cost) {
            node.right = deleteNode(node.right, targetNode);
        } else {
            if (!node.left) {
                return node.right;
            } else if (!node.right) {
                return node.left;
            }

            const temp = minValueNode(node.right);
            node.data = temp.data;
            node.right = deleteNode(node.right, temp);
        }

        if (!node) {
            return node;
        }

        // Update the balance factor and balance the tree.
        node.height = 1 + Math.max(getHeight(node.left), getHeight(node.right));
        const balance = getBalance(node);

        // Balancing the tree.
        // Left Left
        if (balance > 1 && getBalance(node.left) >= 0) {
            return rightRotate(node);
        }

        // Left Right
        if (balance > 1 && getBalance(node.left) < 1) {
            node.left = leftRotate(node.left);
            return rightRotate(node);
        }

        // Right Right
        if (balance < -1 && getBalance(node.right) <= 0) {
            return leftRotate(node);
        }

        // Right Left
        if (balance < -1 && getBalance(node.right) > 0) {
            node.right = rightRotate(node.right);
            return leftRotate(node);
        }

        return node;
    }

    function getState(prevState, move) {
        const newState = {
            id: "",
            positions: [],
            prevStateId: prevState.id,
            directionFromPrevState: move,
            pathCost: 6 + prevState.pathCost, // Boosted pathCost so the cost of a single step alone outweighs the worst possible additional heuristic cost. (For some reason needs to be at least 6 for my second region to get the right answer...)
            heuristicCost: 0,
        };
        for (let index = 0; index < definitions.length; index++) {
            const definition = definitions[index];
            const position = prevState.positions[index];
            const newPosition = [...position];
            switch (move) {
                case "U":
                    if (definition.map[position[0] - 1][position[1]].walkable) {
                        newPosition[0]--;
                    }
                    break;
                case "D":
                    if (definition.map[position[0] + 1][position[1]].walkable) {
                        newPosition[0]++;
                    }
                    break;
                case "L":
                    if (definition.map[position[0]][position[1] - 1].walkable) {
                        newPosition[1]--;
                    }
                    break;
                case "R":
                    if (definition.map[position[0]][position[1] + 1].walkable) {
                        newPosition[1]++;
                    }
                    break;
                default:
                    throw new Error(`Unrecognized move type "${move}"`);
            }
            newState.id += `${newPosition[0]},${newPosition[1]};`;
            newState.positions.push(newPosition);
            newState.heuristicCost += definition.map[newPosition[0]][newPosition[1]].endDist;
        }
        return newState;
    }

    // Perform A* to search for a path for combined robot movement, heuristically preferring steps which look better by Dijkstra's results.
    const stateMap = new Map();

    const initState = {
        id: "",
        positions: [],
        prevStateId: null,
        directionFromPrevState: null,
        pathCost: 0, // At first, I neglected to implement these costs separately and as a sum of total cost from the start state.
        heuristicCost: 0,
    };
    for (const definition of definitions) {
        initState.id += `${definition.start[0]},${definition.start[1]};`;
        initState.positions.push([...definition.start]);
        initState.heuristicCost += definition.map[definition.start[0]][definition.start[1]].endDist;
    }
    stateMap.set(initState.id, initState);

    let endId = "";
    for (const definition of definitions) {
        endId += `${definition.end[0]},${definition.end[1]};`;
    }

    let iterationAllowance = 1000000;

    let priorityQueueRoot = insert(null, initState);
    while (priorityQueueRoot) {
        if (iterationAllowance-- <= 0) {
            console.warn("Might be looping infinitely...");
            debugger;
            throw new Error("Might be looping infinitely...");
        }

        const minNode = minValueNode(priorityQueueRoot);
        const minState = minNode.data.statesArr.shift();
        if (minNode.data.statesArr.length === 0) {
            priorityQueueRoot = deleteNode(priorityQueueRoot, minNode);
        }

        const mapState = stateMap.get(minState.id);
        if (mapState) {
            if (mapState.pathCost + mapState.heuristicCost > minState.pathCost + minState.heuristicCost) {
                throw new Error("Might have an inadmissable heuristic! Or, you know, a bug.");
            }
        }

        const nState = getState(minState, "U");
        const sState = getState(minState, "D");
        const wState = getState(minState, "L");
        const eState = getState(minState, "R");

        if (nState.id !== minState.id && nState.id !== minState.prevStateId) {
            const existingState = stateMap.get(nState.id);
            if (!existingState || existingState.pathCost > nState.pathCost) {
                if (existingState) {
                    priorityQueueRoot = deleteState(priorityQueueRoot, existingState);
                    existingState.prevStateId = minState.id;
                    existingState.directionFromPrevState = "U";
                    existingState.pathCost = nState.pathCost;
                } else {
                    stateMap.set(nState.id, nState);
                }
                priorityQueueRoot = insert(priorityQueueRoot, existingState ?? nState);
            }
        }
        if (sState.id !== minState.id && sState.id !== minState.prevStateId) {
            const existingState = stateMap.get(sState.id);
            if (!existingState || existingState.pathCost > sState.pathCost) {
                if (existingState) {
                    priorityQueueRoot = deleteState(priorityQueueRoot, existingState);
                    existingState.prevStateId = minState.id;
                    existingState.directionFromPrevState = "U";
                    existingState.pathCost = sState.pathCost;
                } else {
                    stateMap.set(sState.id, sState);
                }
                priorityQueueRoot = insert(priorityQueueRoot, existingState ?? sState);
            }
        }
        if (wState.id !== minState.id && wState.id !== minState.prevStateId) {
            const existingState = stateMap.get(wState.id);
            if (!existingState || existingState.pathCost > wState.pathCost) {
                if (existingState) {
                    priorityQueueRoot = deleteState(priorityQueueRoot, existingState);
                    existingState.prevStateId = minState.id;
                    existingState.directionFromPrevState = "U";
                    existingState.pathCost = wState.pathCost;
                } else {
                    stateMap.set(wState.id, wState);
                }
                priorityQueueRoot = insert(priorityQueueRoot, existingState ?? wState);
            }
        }
        if (eState.id !== minState.id && eState.id !== minState.prevStateId) {
            const existingState = stateMap.get(eState.id);
            if (!existingState || existingState.pathCost > eState.pathCost) {
                if (existingState) {
                    priorityQueueRoot = deleteState(priorityQueueRoot, existingState);
                    existingState.prevStateId = minState.id;
                    existingState.directionFromPrevState = "U";
                    existingState.pathCost = eState.pathCost;
                } else {
                    stateMap.set(eState.id, eState);
                }
                priorityQueueRoot = insert(priorityQueueRoot, existingState ?? eState);
            }
        }

        if (minState.id === endId) {
            break;
        }
    }

    let moves = "";
    let currentState = stateMap.get(endId);
    while (currentState.prevStateId) {
        moves = `${currentState.directionFromPrevState}${moves}`;
        currentState = stateMap.get(currentState.prevStateId);
    }
    return moves;
}

distProd = 1;
for (const region of MAZE_REGIONS) {
    const minMoves = getCombinedMinInstructions(region);
    console.log("Region:", minMoves.length, minMoves);
    distProd *= minMoves.length;
}
console.log("Part 2 answer:", distProd);

/*

My wrong results (added pathCost < 6):
Region: 29 DDRRDDRRDLLDDRRRRUUUURRDDDDRR
Region: 28 DDDDRRRUULLUURRUUUULDDUUUUUU
 Above should be: 26 DDRRDLLDDRRRUULLUURRRRDDDD
Region: 31 DDRDDRDDRUUUURRDDRRDDLLDDRRRDDR
Region: 74 RRDDRRRLLLLDDDDRRUURRRRRRRRRDDLLDDLLLLDDRRRRDDLLLLDDRRDDRRRRUURRRRRRDDRRDD
Region: 425 DDDURURDDRRUURRRDDDDDDDDLLUUUULLLLDDRRDDDDRRRRRRUURRDDDDLLLLLLLLLLUDRRDDDDDRRRRRRDDRRDDLLDDRRDDRRRLULLLUUUULLDDLLLLUULLUURRDDRUULLLLLLLLDDRRRRDDLLDDLLDDRRRRRRUULLLLUUUURRRRDDRRDDRRURURDDLUULLUULDDLLUUUULLUULLDDDDLLDDDDDURRULLUURRRRUURRDDRRDDLLLLDDRRUURRDDRRRRRRDDDDRRDDRRUURRDDLLLLDDRRDDLLDDLLLLDRRDDDRRUURRDDRRRRUURRUULLUURRUURRDDDDDDDDDDRRRRRRRLUULLLLLUUUULRRDLLLDRRDDRRRRRRDDDDDRRUUUURRRRDDLLDDDDLLLLLLLLLLDDRRRRRRRRRRRRRR
Part 2 answer: 791659400

*/
