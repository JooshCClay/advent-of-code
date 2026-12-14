console.clear();

let INPUT = document.querySelector("pre").innerText.trim().split("\n");

function produceCost(code) {
    let minLength = 0;
    nextLength: while (++minLength < code.length) {
        let pattern = code.substring(0, minLength);
        for (let i = 1; (i - 1) * minLength < code.length; i++) {
            let nextPattern = code.substring(i * minLength, i * minLength + minLength);
            while (nextPattern.length < minLength) nextPattern += "?";
            for (let j = 0; j < minLength; j++) {
                if (nextPattern[j] !== "?") {
                    if (pattern[j] !== "?" && pattern[j] !== nextPattern[j]) {
                        continue nextLength;
                    } else {
                        pattern = pattern.substring(0, j) + nextPattern[j] + pattern.substring(j + 1);
                    }
                }
            }
        }
        break;
    }
    return minLength;
}

let total = 0;
for (const code of INPUT) {
    total += produceCost(code.trim());
}

console.log("Part 1 answer:", total);



let realInput = "";
for (const code of INPUT) {
    realInput += code.trim();
}

console.log("Part 2 answer:", produceCost(realInput.trim()));
