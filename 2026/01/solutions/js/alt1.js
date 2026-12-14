console.clear();

// Convert input into an array of string IDs.
// Note that this might include an empty string, which we'll filter later.
const ID_LIST = document.querySelector("pre").innerText.split("\n");

// Construct a Map from ID (as a number) -> count.
const idCountMap = new Map();
for (const id of ID_LIST) {
    // Only include actual IDs (no empty string!).
    if (id) {
        const idVal = parseInt(id);
        const count = idCountMap.getOrInsert(idVal, 0);
        idCountMap.set(idVal, count + 1);
    }
}

// Partial AVL Tree implementation (we don't need deletion or full traversal).
//
// This is a direct JavaScript translation of the implementation described
//  [here](https://www.w3schools.com/dsa/dsa_data_avltrees.php),
//  EXCEPT that each node's data is an entry which needs
//  to "bucket" together multiple IDs for the same count.
//
// This is NOT implemented as a class because it's a micro-optimization
//  over the alternative `[...idCountMap].sort()` approach, and even
//  a single class definition slows this down by ~0.02 milliseconds
//  on average (on my machine) and makes it slower in comparison.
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

function insert(node, entry) {
    if (node) {
        if (entry[1] < node.data.count) {
            node.left = insert(node.left, entry);
        } else if (entry[1] > node.data.count) {
            node.right = insert(node.right, entry);
        } else {
            // AVL Trees can only hold one node per point of comparison, but we can have multiple IDs with the same count.
            // So, in the event of a collision such as this, we need to add the ID to the same node.
            node.data.idsArr.push(entry[0]);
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
                idsArr: [entry[0]],
                count: entry[1],
            },
            left: null,
            right: null,
            height: 1,
        };
    }
}

// Iterate Map entries once, inserting them into an AVL Tree for linear-speed sorting and traversal.
let avlTreeRoot = null;
for (const entry of idCountMap) {
    avlTreeRoot = insert(avlTreeRoot, entry);
}

// Multiply together the 3 most frequent IDs (via reverse inorder traversal).
function multiply3MostFrequentIds(node, acc = 1, idCount = 0) {
    if (node && idCount < 3) {
        let result = multiply3MostFrequentIds(node.right, acc, idCount);
        if (result.idCount < 3) {
            result.idCount += node.data.idsArr.length;
            for (const id of node.data.idsArr) result.acc *= id;
            if (result.idCount >= 3) return result;
        }
        return multiply3MostFrequentIds(node.left, result.acc, result.idCount);
    } else {
        return { acc, idCount };
    }
}
console.log("Part 1 answer:", multiply3MostFrequentIds(avlTreeRoot).acc);



// Multiply together the 3 least frequent IDs (via inorder traversal).
function multiply3LeastFrequentIds(node, acc = 1, idCount = 0) {
    if (node && idCount < 3) {
        let result = multiply3LeastFrequentIds(node.left, acc, idCount);
        if (result.idCount < 3) {
            result.idCount += node.data.idsArr.length;
            for (const id of node.data.idsArr) result.acc *= id;
            if (result.idCount >= 3) return result;
        }
        return multiply3LeastFrequentIds(node.right, result.acc, result.idCount);
    } else {
        return { acc, idCount };
    }
}
console.log("Part 2 answer:", multiply3LeastFrequentIds(avlTreeRoot).acc);
