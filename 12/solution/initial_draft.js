console.clear();

const INPUT = document.querySelector("pre").innerText.trim().split("\n");

const roomMap = new Map();

let parseState = "roomName";
let currentParseObj = null;
for (let line of INPUT) {
    line = line.trim();
    switch (parseState) {
        case "roomName":
            if (line.substring(0, 6) === 'Room "') {
                currentParseObj = {
                    roomName: line.split('"')[1],
                    recursiveMap: [],
                    mundaneMap: [],
                    recursionDists: [],
                };
                parseState = "preRecursiveMode";
            }
            break;
        
        case "preRecursiveMode":
            if (line.length > 0) {
                parseState = "recursiveMode";
            } else {
                break;
            }
        case "recursiveMode":
            if (line.length > 0) {
                currentParseObj.recursiveMap.push(line);
            } else {
                parseState = "preMundaneMode";
            }
            break;
        
        case "preMundaneMode":
            if (line.length > 0) {
                parseState = "mundaneMode";
            } else {
                break;
            }
        case "mundaneMode":
            if (line.length > 0) {
                currentParseObj.mundaneMap.push(line);
            } else {
                roomMap.set(currentParseObj.roomName, currentParseObj);
                parseState = "roomName";
            }
            break;
    }
}
if (parseState === "mundaneMode") {
    roomMap.set(currentParseObj.roomName, currentParseObj);
}

const RECURSE_COUNT = 8;

const ROOM_T = roomMap.get("T");
const UNIT_SIZE = ROOM_T.mundaneMap.length;

// Holy-
// So even trying to run A* would need to least 19^10 nodes in memory, which is unfeasible...
// I don't think this would be possible at this scale if the connections were arbitrary.
// I think there needs to be some simplification possible based on the fact that
//  not all mundane rooms are fully connected (i.e., some have dead ends from an entrance).
// But I currently don't see how to conclude anything after recursion...
//  Notably, the example input seems to imply that, even when expanded from the recursive definition,
//  rooms tend to only have 4 entrances/exits which might or might not interconnect (and seems to be the same as its mundane definition's connectivity).
//  Still not sure how to use this recursively, but hm...

// Construct distances between doors for each mundane room.
for (const roomObj of roomMap.values()) {
    const dijkstraMap = [];
    for (let y = 0; y < roomObj.mundaneMap.length; y++) {
        const dijkstraRow = [];
        dijkstraMap.push(dijkstraRow);
        const mundaneRow = roomObj.mundaneMap[y];
        for (let x = 0; x < mundaneRow.length; x++) {
            if (mundaneRow[x] === "#") {
                dijkstraRow.push({ y, x, walkable: false });
            } else {
                dijkstraRow.push({ y, x, walkable: true, nDist: Infinity, sDist: Infinity, wDist: Infinity, eDist: Infinity });
            }
        }
    }

    const nDoor = dijkstraMap[0][(UNIT_SIZE - 1) / 2];
    const sDoor = dijkstraMap[UNIT_SIZE - 1][(UNIT_SIZE - 1) / 2];
    const wDoor = dijkstraMap[(UNIT_SIZE - 1) / 2][0];
    const eDoor = dijkstraMap[(UNIT_SIZE - 1) / 2][UNIT_SIZE - 1];

    nDoor.nDist = 0;
    sDoor.sDist = 0;
    wDoor.wDist = 0;
    eDoor.eDist = 0;

    // Perform Dijkstra's to assign distances from all 4 doors to all walkable tiles.
    let searchQueue = [nDoor, sDoor, wDoor, eDoor];
    while (searchQueue.length > 0) {
        const queue = searchQueue;
        searchQueue = [];
        for (const tile of queue) {
            if (tile.walkable) {
                const y = tile.y;
                const x = tile.x;

                const nTile =  y > 0 ? dijkstraMap[y - 1][x] : { y: y - 1, x, walkable: false };
                const sTile = y < UNIT_SIZE - 1 ? dijkstraMap[y + 1][x] : { y: y + 1, x, walkable: false };
                const wTile = x > 0 ? dijkstraMap[y][x - 1] : { y, x: x - 1, walkable: false };
                const eTile = x < UNIT_SIZE - 1 ? dijkstraMap[y][x + 1] : { y, x: x + 1, walkable: false };

                const adjTiles = [nTile, sTile, wTile, eTile];
                const adjNDist = tile.nDist + 1;
                const adjSDist = tile.sDist + 1;
                const adjWDist = tile.wDist + 1;
                const adjEDist = tile.eDist + 1;

                for (const adjTile of adjTiles) {
                    let queueTile = false;
                    if (adjTile.walkable && adjNDist < adjTile.nDist) {
                        adjTile.nDist = adjNDist;
                        queueTile = true;
                    }
                    if (adjTile.walkable && adjSDist < adjTile.sDist) {
                        adjTile.sDist = adjSDist;
                        queueTile = true;
                    }
                    if (adjTile.walkable && adjWDist < adjTile.wDist) {
                        adjTile.wDist = adjWDist;
                        queueTile = true;
                    }
                    if (adjTile.walkable && adjEDist < adjTile.eDist) {
                        adjTile.eDist = adjEDist;
                        queueTile = true;
                    }
                    if (queueTile) {
                        searchQueue.push(adjTile);
                    }
                }
            }
        }
    }

    // Store distances from one door to any other door.
    const mundaneDists = {
        n: {
            s: sDoor.nDist,
            w: wDoor.nDist,
            e: eDoor.nDist,
        },
        s: {
            n: nDoor.sDist,
            w: wDoor.sDist,
            e: eDoor.sDist,
        },
        w: {
            n: nDoor.wDist,
            s: sDoor.wDist,
            e: eDoor.wDist,
        },
        e: {
            n: nDoor.eDist,
            s: sDoor.eDist,
            w: wDoor.eDist,
        },
    };
    roomObj.recursionDists[-1] = mundaneDists;
}

// Check for paths between doors for each recursive room if immediately expanded into mundane.
//  Specifically, verify that centermost doors never connect to non-centermost doors,
//  and that they only connect to the same centermost doors as that room's mundane definition.
// Update: YES! Only central doors connect. This should be very feasible to do iteratively with that in mind.
if (false) {
    for (const roomObj of roomMap.values()) {
        const doorMap = [];
        for (let y = 0; y <= 2 * UNIT_SIZE; y++) {
            const doorRow = [];
            doorMap.push(doorRow);
            for (let x = 0; x <= 2 * UNIT_SIZE; x++) {
                if ((x + y) % 2 === 0) {
                    doorRow.push({ y, x, exists: false });
                } else if (y % 2 === 0) {
                    const nRoomY = y / 2 - 1;
                    const sRoomY = y / 2;
                    const roomX = (x - 1) / 2;
                    doorRow.push({
                        y,
                        x,
                        exists: true,

                        vertical: true,
                        nRoom: roomMap.get(roomObj.recursiveMap[nRoomY]?.[roomX]) ?? null,
                        sRoom: roomMap.get(roomObj.recursiveMap[sRoomY]?.[roomX]) ?? null,

                        nDist: Infinity,
                        sDist: Infinity,
                        wDist: Infinity,
                        eDist: Infinity,
                    });
                } else {
                    const wRoomX = x / 2 - 1;
                    const eRoomX = x / 2;
                    const roomY = (y - 1) / 2;
                    doorRow.push({
                        y,
                        x,
                        exists: true,

                        vertical: false,
                        wRoom: roomMap.get(roomObj.recursiveMap[roomY]?.[wRoomX]) ?? null,
                        eRoom: roomMap.get(roomObj.recursiveMap[roomY]?.[eRoomX]) ?? null,

                        nDist: Infinity,
                        sDist: Infinity,
                        wDist: Infinity,
                        eDist: Infinity,
                    });
                }
            }
        }

        const nCenterDoor = doorMap[0][UNIT_SIZE];
        const sCenterDoor = doorMap[2 * UNIT_SIZE][UNIT_SIZE];
        const wCenterDoor = doorMap[UNIT_SIZE][0];
        const eCenterDoor = doorMap[UNIT_SIZE][2 * UNIT_SIZE];

        nCenterDoor.nDist = 0;
        sCenterDoor.sDist = 0;
        wCenterDoor.wDist = 0;
        eCenterDoor.eDist = 0;

        // Perform Dijkstra's to assign distances from all 4 doors to all reachable doors.
        let searchQueue = [nCenterDoor, sCenterDoor, wCenterDoor, eCenterDoor];
        while (searchQueue.length > 0) {
            const queue = searchQueue;
            searchQueue = [];
            for (const door of queue) {
                if (door.exists) {
                    const y = door.y;
                    const x = door.x;

                    const nRoom = door.nRoom;
                    const sRoom = door.sRoom;
                    const wRoom = door.wRoom;
                    const eRoom = door.eRoom;

                    const nRoomNDoor = door.vertical && doorMap[y - 2]?.[x];
                    const nRoomNDoorDist = nRoom ? 1 + nRoom.recursionDists[0].s.n : Infinity;
                    const nRoomWDoor = door.vertical && doorMap[y - 1]?.[x - 1];
                    const nRoomWDoorDist = nRoom ? 1 + nRoom.recursionDists[0].s.w : Infinity;
                    const nRoomEDoor = door.vertical && doorMap[y - 1]?.[x + 1];
                    const nRoomEDoorDist = nRoom ? 1 + nRoom.recursionDists[0].s.e : Infinity;

                    const sRoomSDoor = door.vertical && doorMap[y + 2]?.[x];
                    const sRoomSDoorDist = sRoom ? 1 + sRoom.recursionDists[0].n.s : Infinity;
                    const sRoomWDoor = door.vertical && doorMap[y + 1]?.[x - 1];
                    const sRoomWDoorDist = sRoom ? 1 + sRoom.recursionDists[0].n.w : Infinity;
                    const sRoomEDoor = door.vertical && doorMap[y + 1]?.[x + 1];
                    const sRoomEDoorDist = sRoom ? 1 + sRoom.recursionDists[0].n.e : Infinity;

                    const wRoomWDoor = !door.vertical && doorMap[y]?.[x - 2];
                    const wRoomWDoorDist = wRoom ? 1 + wRoom.recursionDists[0].e.w : Infinity;
                    const wRoomNDoor = !door.vertical && doorMap[y - 1]?.[x - 1];
                    const wRoomNDoorDist = wRoom ? 1 + wRoom.recursionDists[0].e.n : Infinity;
                    const wRoomSDoor = !door.vertical && doorMap[y + 1]?.[x - 1];
                    const wRoomSDoorDist = wRoom ? 1 + wRoom.recursionDists[0].e.s : Infinity;

                    const eRoomEDoor = !door.vertical && doorMap[y]?.[x + 2];
                    const eRoomEDoorDist = eRoom ? 1 + eRoom.recursionDists[0].w.e : Infinity;
                    const eRoomNDoor = !door.vertical && doorMap[y - 1]?.[x + 1];
                    const eRoomNDoorDist = eRoom ? 1 + eRoom.recursionDists[0].w.n : Infinity;
                    const eRoomSDoor = !door.vertical && doorMap[y + 1]?.[x + 1];
                    const eRoomSDoorDist = eRoom ? 1 + eRoom.recursionDists[0].w.s : Infinity;

                    const adjDoorTuples = [
                        [nRoomNDoor, nRoomNDoorDist],
                        [nRoomWDoor, nRoomWDoorDist],
                        [nRoomEDoor, nRoomEDoorDist],

                        [sRoomSDoor, sRoomSDoorDist],
                        [sRoomWDoor, sRoomWDoorDist],
                        [sRoomEDoor, sRoomEDoorDist],

                        [wRoomWDoor, wRoomWDoorDist],
                        [wRoomNDoor, wRoomNDoorDist],
                        [wRoomSDoor, wRoomSDoorDist],

                        [eRoomEDoor, eRoomEDoorDist],
                        [eRoomNDoor, eRoomNDoorDist],
                        [eRoomSDoor, eRoomSDoorDist],
                    ];

                    for (const [adjDoor, adjDoorDist] of adjDoorTuples) {
                        if (adjDoor?.exists) {
                            let queueDoor = false;
                            if (door.nDist + adjDoorDist < adjDoor.nDist) {
                                adjDoor.nDist = adjDoorDist;
                                queueDoor = true;
                            }
                            if (door.sDist + adjDoorDist < adjDoor.sDist) {
                                adjDoor.sDist = adjDoorDist;
                                queueDoor = true;
                            }
                            if (door.wDist + adjDoorDist < adjDoor.wDist) {
                                adjDoor.wDist = adjDoorDist;
                                queueDoor = true;
                            }
                            if (door.eDist + adjDoorDist < adjDoor.eDist) {
                                adjDoor.eDist = adjDoorDist;
                                queueDoor = true;
                            }
                            if (queueDoor) {
                                searchQueue.push(adjDoor);
                            }
                        }
                    }
                }
            }
        }

        // Verify special case.
        //  Note that I don't think differences between mundane and recursive connectivity matter,
        //  just that non-central doors don't connect to central doors.
        if (roomObj.recursionDists[0].n.s < Infinity) {
            if (sCenterDoor.nDist === Infinity) {
                console.warn(roomObj.roomName, "Mundane connects North to South, recursive doesn't.");
            }
        } else {
            if (sCenterDoor.nDist < Infinity) {
                console.warn(roomObj.roomName, "Mundane doesn't connect North to South, recursive does.");
            }
        }
        if (roomObj.recursionDists[0].n.w < Infinity) {
            if (wCenterDoor.nDist === Infinity) {
                console.warn(roomObj.roomName, "Mundane connects North to West, recursive doesn't.");
            }
        } else {
            if (wCenterDoor.nDist < Infinity) {
                console.warn(roomObj.roomName, "Mundane doesn't connect North to West, recursive does.");
            }
        }
        if (roomObj.recursionDists[0].n.e < Infinity) {
            if (eCenterDoor.nDist === Infinity) {
                console.warn(roomObj.roomName, "Mundane connects North to East, recursive doesn't.");
            }
        } else {
            if (eCenterDoor.nDist < Infinity) {
                console.warn(roomObj.roomName, "Mundane doesn't connect North to East, recursive does.");
            }
        }

        if (roomObj.recursionDists[0].s.n < Infinity) {
            if (nCenterDoor.sDist === Infinity) {
                console.warn(roomObj.roomName, "Mundane connects South to North, recursive doesn't.");
            }
        } else {
            if (nCenterDoor.sDist < Infinity) {
                console.warn(roomObj.roomName, "Mundane doesn't connect South to North, recursive does.");
            }
        }
        if (roomObj.recursionDists[0].s.w < Infinity) {
            if (wCenterDoor.sDist === Infinity) {
                console.warn(roomObj.roomName, "Mundane connects South to West, recursive doesn't.");
            }
        } else {
            if (wCenterDoor.sDist < Infinity) {
                console.warn(roomObj.roomName, "Mundane doesn't connect South to West, recursive does.");
            }
        }
        if (roomObj.recursionDists[0].s.e < Infinity) {
            if (eCenterDoor.sDist === Infinity) {
                console.warn(roomObj.roomName, "Mundane connects South to East, recursive doesn't.");
            }
        } else {
            if (eCenterDoor.sDist < Infinity) {
                console.warn(roomObj.roomName, "Mundane doesn't connect South to East, recursive does.");
            }
        }

        if (roomObj.recursionDists[0].w.n < Infinity) {
            if (nCenterDoor.wDist === Infinity) {
                console.warn(roomObj.roomName, "Mundane connects West to North, recursive doesn't.");
            }
        } else {
            if (nCenterDoor.wDist < Infinity) {
                console.warn(roomObj.roomName, "Mundane doesn't connect West to North, recursive does.");
            }
        }
        if (roomObj.recursionDists[0].w.s < Infinity) {
            if (sCenterDoor.wDist === Infinity) {
                console.warn(roomObj.roomName, "Mundane connects West to South, recursive doesn't.");
            }
        } else {
            if (sCenterDoor.wDist < Infinity) {
                console.warn(roomObj.roomName, "Mundane doesn't connect West to South, recursive does.");
            }
        }
        if (roomObj.recursionDists[0].w.e < Infinity) {
            if (eCenterDoor.wDist === Infinity) {
                console.warn(roomObj.roomName, "Mundane connects West to East, recursive doesn't.");
            }
        } else {
            if (eCenterDoor.wDist < Infinity) {
                console.warn(roomObj.roomName, "Mundane doesn't connect West to East, recursive does.");
            }
        }

        if (roomObj.recursionDists[0].e.n < Infinity) {
            if (nCenterDoor.eDist === Infinity) {
                console.warn(roomObj.roomName, "Mundane connects East to North, recursive doesn't.");
            }
        } else {
            if (nCenterDoor.eDist < Infinity) {
                console.warn(roomObj.roomName, "Mundane doesn't connect East to North, recursive does.");
            }
        }
        if (roomObj.recursionDists[0].e.s < Infinity) {
            if (sCenterDoor.eDist === Infinity) {
                console.warn(roomObj.roomName, "Mundane connects East to South, recursive doesn't.");
            }
        } else {
            if (sCenterDoor.eDist < Infinity) {
                console.warn(roomObj.roomName, "Mundane doesn't connect East to South, recursive does.");
            }
        }
        if (roomObj.recursionDists[0].e.w < Infinity) {
            if (wCenterDoor.eDist === Infinity) {
                console.warn(roomObj.roomName, "Mundane connects East to West, recursive doesn't.");
            }
        } else {
            if (wCenterDoor.eDist < Infinity) {
                console.warn(roomObj.roomName, "Mundane doesn't connect East to West, recursive does.");
            }
        }

        for (let x = 0; x <= 2 * UNIT_SIZE; x++) {
            const topDoor = doorMap[0][x];
            const bottomDoor = doorMap[2 * UNIT_SIZE][x];

            if (
                topDoor?.exists
                && topDoor !== nCenterDoor
                && (
                    topDoor.nDist < Infinity
                    || topDoor.sDist < Infinity
                    || topDoor.wDist < Infinity
                    || topDoor.eDist < Infinity
                )
            ) {
                console.warn(roomObj.roomName, `Door (${topDoor.y}, ${topDoor.x}) (row, column) connects to a center door.`);
            }
            if (
                bottomDoor?.exists
                && bottomDoor !== sCenterDoor
                && (
                    bottomDoor.nDist < Infinity
                    || bottomDoor.sDist < Infinity
                    || bottomDoor.wDist < Infinity
                    || bottomDoor.eDist < Infinity
                )
            ) {
                console.warn(roomObj.roomName, `Door (${bottomDoor.y}, ${bottomDoor.x}) (row, column) connects to a center door.`);
            }
        }
        for (let y = 0; y <= 2 * UNIT_SIZE; y++) {
            const leftDoor = doorMap[y][0];
            const rightDoor = doorMap[y][2 * UNIT_SIZE];

            if (
                leftDoor?.exists
                && leftDoor !== wCenterDoor
                && (
                    leftDoor.nDist < Infinity
                    || leftDoor.sDist < Infinity
                    || leftDoor.wDist < Infinity
                    || leftDoor.eDist < Infinity
                )
            ) {
                console.warn(roomObj.roomName, `Door (${leftDoor.y}, ${leftDoor.x}) (row, column) connects to a center door.`);
            }
            if (
                rightDoor?.exists
                && rightDoor !== eCenterDoor
                && (
                    rightDoor.nDist < Infinity
                    || rightDoor.sDist < Infinity
                    || rightDoor.wDist < Infinity
                    || rightDoor.eDist < Infinity
                )
            ) {
                console.warn(roomObj.roomName, `Door (${rightDoor.y}, ${rightDoor.x}) (row, column) connects to a center door.`);
            }
        }
    }
}

// Mostly copy-paste of above. Derive distances for traveling across each room for each recursion level.
for (let recursionLevel = 0; recursionLevel <= RECURSE_COUNT; recursionLevel++) {
    for (const roomObj of roomMap.values()) {
        const doorMap = [];
        for (let y = 0; y <= 2 * UNIT_SIZE; y++) {
            const doorRow = [];
            doorMap.push(doorRow);
            for (let x = 0; x <= 2 * UNIT_SIZE; x++) {
                if ((x + y) % 2 === 0) {
                    doorRow.push({ y, x, exists: false });
                } else if (y % 2 === 0) {
                    const nRoomY = y / 2 - 1;
                    const sRoomY = y / 2;
                    const roomX = (x - 1) / 2;
                    doorRow.push({
                        y,
                        x,
                        exists: true,

                        vertical: true,
                        nRoom: roomMap.get(roomObj.recursiveMap[nRoomY]?.[roomX]) ?? null,
                        sRoom: roomMap.get(roomObj.recursiveMap[sRoomY]?.[roomX]) ?? null,

                        nDist: Infinity,
                        sDist: Infinity,
                        wDist: Infinity,
                        eDist: Infinity,
                    });
                } else {
                    const wRoomX = x / 2 - 1;
                    const eRoomX = x / 2;
                    const roomY = (y - 1) / 2;
                    doorRow.push({
                        y,
                        x,
                        exists: true,

                        vertical: false,
                        wRoom: roomMap.get(roomObj.recursiveMap[roomY]?.[wRoomX]) ?? null,
                        eRoom: roomMap.get(roomObj.recursiveMap[roomY]?.[eRoomX]) ?? null,

                        nDist: Infinity,
                        sDist: Infinity,
                        wDist: Infinity,
                        eDist: Infinity,
                    });
                }
            }
        }

        const nCenterDoor = doorMap[0][UNIT_SIZE];
        const sCenterDoor = doorMap[2 * UNIT_SIZE][UNIT_SIZE];
        const wCenterDoor = doorMap[UNIT_SIZE][0];
        const eCenterDoor = doorMap[UNIT_SIZE][2 * UNIT_SIZE];

        nCenterDoor.nDist = 0;
        sCenterDoor.sDist = 0;
        wCenterDoor.wDist = 0;
        eCenterDoor.eDist = 0;

        // Perform Dijkstra's to assign distances from all 4 doors to all reachable doors.
        let searchQueue = [nCenterDoor, sCenterDoor, wCenterDoor, eCenterDoor];
        while (searchQueue.length > 0) {
            const queue = searchQueue;
            searchQueue = [];
            for (const door of queue) {
                if (door.exists) {
                    const y = door.y;
                    const x = door.x;

                    const nRoom = door.nRoom;
                    const sRoom = door.sRoom;
                    const wRoom = door.wRoom;
                    const eRoom = door.eRoom;

                    const nRoomNDoor = door.vertical && doorMap[y - 2]?.[x];
                    const nRoomNDoorDist = nRoom ? 1 + nRoom.recursionDists[recursionLevel - 1].s.n : Infinity;
                    const nRoomWDoor = door.vertical && doorMap[y - 1]?.[x - 1];
                    const nRoomWDoorDist = nRoom ? 1 + nRoom.recursionDists[recursionLevel - 1].s.w : Infinity;
                    const nRoomEDoor = door.vertical && doorMap[y - 1]?.[x + 1];
                    const nRoomEDoorDist = nRoom ? 1 + nRoom.recursionDists[recursionLevel - 1].s.e : Infinity;

                    const sRoomSDoor = door.vertical && doorMap[y + 2]?.[x];
                    const sRoomSDoorDist = sRoom ? 1 + sRoom.recursionDists[recursionLevel - 1].n.s : Infinity;
                    const sRoomWDoor = door.vertical && doorMap[y + 1]?.[x - 1];
                    const sRoomWDoorDist = sRoom ? 1 + sRoom.recursionDists[recursionLevel - 1].n.w : Infinity;
                    const sRoomEDoor = door.vertical && doorMap[y + 1]?.[x + 1];
                    const sRoomEDoorDist = sRoom ? 1 + sRoom.recursionDists[recursionLevel - 1].n.e : Infinity;

                    const wRoomWDoor = !door.vertical && doorMap[y]?.[x - 2];
                    const wRoomWDoorDist = wRoom ? 1 + wRoom.recursionDists[recursionLevel - 1].e.w : Infinity;
                    const wRoomNDoor = !door.vertical && doorMap[y - 1]?.[x - 1];
                    const wRoomNDoorDist = wRoom ? 1 + wRoom.recursionDists[recursionLevel - 1].e.n : Infinity;
                    const wRoomSDoor = !door.vertical && doorMap[y + 1]?.[x - 1];
                    const wRoomSDoorDist = wRoom ? 1 + wRoom.recursionDists[recursionLevel - 1].e.s : Infinity;

                    const eRoomEDoor = !door.vertical && doorMap[y]?.[x + 2];
                    const eRoomEDoorDist = eRoom ? 1 + eRoom.recursionDists[recursionLevel - 1].w.e : Infinity;
                    const eRoomNDoor = !door.vertical && doorMap[y - 1]?.[x + 1];
                    const eRoomNDoorDist = eRoom ? 1 + eRoom.recursionDists[recursionLevel - 1].w.n : Infinity;
                    const eRoomSDoor = !door.vertical && doorMap[y + 1]?.[x + 1];
                    const eRoomSDoorDist = eRoom ? 1 + eRoom.recursionDists[recursionLevel - 1].w.s : Infinity;

                    const adjDoorTuples = [
                        [nRoomNDoor, nRoomNDoorDist],
                        [nRoomWDoor, nRoomWDoorDist],
                        [nRoomEDoor, nRoomEDoorDist],

                        [sRoomSDoor, sRoomSDoorDist],
                        [sRoomWDoor, sRoomWDoorDist],
                        [sRoomEDoor, sRoomEDoorDist],

                        [wRoomWDoor, wRoomWDoorDist],
                        [wRoomNDoor, wRoomNDoorDist],
                        [wRoomSDoor, wRoomSDoorDist],

                        [eRoomEDoor, eRoomEDoorDist],
                        [eRoomNDoor, eRoomNDoorDist],
                        [eRoomSDoor, eRoomSDoorDist],
                    ];

                    for (const [adjDoor, adjDoorDist] of adjDoorTuples) {
                        // if (roomObj.roomName === "T" && adjDoor === eCenterDoor) {
                        //     debugger;
                        // }
                        if (adjDoor?.exists) {
                            let queueDoor = false;
                            if (door.nDist + adjDoorDist < adjDoor.nDist) {
                                adjDoor.nDist = door.nDist + adjDoorDist; // Forgot to add on the current doors dist here.
                                queueDoor = true;
                            }
                            if (door.sDist + adjDoorDist < adjDoor.sDist) {
                                adjDoor.sDist = door.sDist + adjDoorDist;
                                queueDoor = true;
                            }
                            if (door.wDist + adjDoorDist < adjDoor.wDist) {
                                adjDoor.wDist = door.wDist + adjDoorDist;
                                queueDoor = true;
                            }
                            if (door.eDist + adjDoorDist < adjDoor.eDist) {
                                adjDoor.eDist = door.eDist + adjDoorDist;
                                queueDoor = true;
                            }
                            if (queueDoor) {
                                searchQueue.push(adjDoor);
                            }
                        }
                    }
                }
            }
        }

        // Store distances from one central door to any other central door.
        //  The minus ones are to account for the fact that we start on the first tile.
        const recursionDists = {
            n: {
                s: sCenterDoor.nDist - 1,
                w: wCenterDoor.nDist - 1,
                e: eCenterDoor.nDist - 1,
            },
            s: {
                n: nCenterDoor.sDist - 1,
                w: wCenterDoor.sDist - 1,
                e: eCenterDoor.sDist - 1,
            },
            w: {
                n: nCenterDoor.wDist - 1,
                s: sCenterDoor.wDist - 1,
                e: eCenterDoor.wDist - 1,
            },
            e: {
                n: nCenterDoor.eDist - 1,
                s: sCenterDoor.eDist - 1,
                w: wCenterDoor.eDist - 1,
            },
        };
        roomObj.recursionDists[recursionLevel] = recursionDists;
    }
}
console.log("Part 1 answer:", roomMap.get("T").recursionDists[8].w.e);



console.log("Part 2 answer:", null);
