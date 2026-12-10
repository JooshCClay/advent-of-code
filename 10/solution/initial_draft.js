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

    function getState(prevState, move) {
        const newState = prevState
            ? {...prevState}
            : (() => {
                const result = {
                    stateStr: "",
                    currentTiles: (() => {
                        const result = [];
                        for (const { map, start, end } of definitions) {
                            result.push(map[start[0]][start[1]]);
                        }
                        return result;
                    })(),
                    endDist: 0,
                };
                for (const currentTile of result.currentTiles) {
                    result.stateStr += `${currentTile.y},${currentTile.x};`;
                    result.endDist += currentTile.endDist;
                }
                return result;
            })();
    }

    // Perform A* to search for a path for combined robot movement, heuristically preferring steps which look better by Dijkstra's results.
    // TODO - Implement Part 2 from here!
    const stateMap = new Map();

    console.log(definitions);

    return "todo";
    
    // // Trace path from start to end, chasing minimal endDist.
    // let moves = "";
    // let currentTile = map[start[0]][start[1]];
    // while (currentTile.endDist > 0) {
    //     const y = currentTile.y;
    //     const x = currentTile.x;
    //     const nTile = map[y - 1][x];
    //     const sTile = map[y + 1][x];
    //     const wTile = map[y][x - 1];
    //     const eTile = map[y][x + 1];
    //     const adjDist = currentTile.endDist - 1;

    //     if (adjDist === sTile.endDist) {
    //         moves += "D";
    //         currentTile = sTile;
    //     } else if (adjDist === eTile.endDist) {
    //         moves += "R";
    //         currentTile = eTile;
    //     } else if (adjDist === nTile.endDist) {
    //         moves += "U";
    //         currentTile = nTile;
    //     } else if (adjDist === wTile.endDist) {
    //         moves += "L";
    //         currentTile = wTile;
    //     } else {
    //         throw new Error(`No obvious next move! (${y},${x})`);
    //     }
    // }

    // return moves;
}

console.log(getCombinedMinInstructions(MAZE_REGIONS[0]));

console.log("Part 2 answer:", "TODO");
