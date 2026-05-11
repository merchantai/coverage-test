
//  Tests if a set of hardware cameras covers the required range for a software camera.
//  Using SET in JavaScript to make comparision easy and keep ranges unique
//  Assumption: softwareReq - { distMin, distMax, lightMin, lightMax }
//  Cameras as: hwCameras - Array of { distMin, distMax, lightMin, lightMax }
//  returns boolean value true if sufficient coverage else returns false

function isCoverageSufficient(softwareReq, hwCameras) {
  // destructuring all the values in their own variables
  debugger
    const { distMin: sDm, distMax: sDM, lightMin: sLm, lightMax: sLM } = softwareReq;
  // create sets for the range required.
    const distCoords = new Set([sDm, sDM]);
    const lightCoords = new Set([sLm, sLM]);

    // Set the camera ranges to the software requirements from available cameras
    hwCameras.forEach(cam => {
        if (cam.distMax > sDm && cam.distMin < sDM) {
            distCoords.add(Math.max(sDm, Math.min(sDM, cam.distMin)));
            distCoords.add(Math.max(sDm, Math.min(sDM, cam.distMax)));
            console.log({distCoords});
        }
        if (cam.lightMax > sLm && cam.lightMin < sLM) {
            lightCoords.add(Math.max(sLm, Math.min(sLM, cam.lightMin)));
            lightCoords.add(Math.max(sLm, Math.min(sLM, cam.lightMax)));
        }
    });

    // Sort coordinates to define the requirement edges
    const sortedDist = Array.from(distCoords).sort((a, b) => a - b);
    const sortedLight = Array.from(lightCoords).sort((a, b) => a - b);

    // Create a coverage matrix for all the ranges and initilize them with false by default
    const gridRows = sortedDist.length - 1;
    const gridCols = sortedLight.length - 1;
    const coverageGrid = Array.from({ length: gridRows }, () => new Array(gridCols).fill(false));

    // Compare the matrix with actual camera list and update the values of matrix
    for (const cam of hwCameras) {
        for (let i = 0; i < gridRows; i++) {
            for (let j = 0; j < gridCols; j++) {
                // If this cell is already covered, skip check
                if (coverageGrid[i][j]) continue;
                // Check if the current camera covers this specific matrix cell
                const cellDistMid = (sortedDist[i] + sortedDist[i + 1]) / 2;
                const cellLightMid = (sortedLight[j] + sortedLight[j + 1]) / 2;

                if (cellDistMid >= cam.distMin && cellDistMid <= cam.distMax &&
                    cellLightMid >= cam.lightMin && cellLightMid <= cam.lightMax) {
                    coverageGrid[i][j] = true;
                }
            }
        }
    }

    // 4. Verify all cells are covered and no value is false. If so then return false
    for (let i = 0; i < gridRows; i++) {
        for (let j = 0; j < gridCols; j++) {
            if (!coverageGrid[i][j]) {
                return false;
            }
        }
    }

    return true;
}

// ---  Sample Test Cases Used---

const requirement = { distMin: 10, distMax: 50, lightMin: 100, lightMax: 500 };

const hardwareListA = [
    { distMin: 10, distMax: 30, lightMin: 100, lightMax: 500 },
    { distMin: 30, distMax: 50, lightMin: 100, lightMax: 500 }
];

const hardwareListB = [
    { distMin: 10, distMax: 50, lightMin: 100, lightMax: 300 },
    { distMin: 10, distMax: 50, lightMin: 301, lightMax: 500 }
];

console.log("Test A:", isCoverageSufficient(requirement, hardwareListA)); 
console.log("Test B:", isCoverageSufficient(requirement, hardwareListB));