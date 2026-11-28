# WaveGuide Analyzer — Rectangular Waveguide Propagation & DSA Platform

[![React](https://img.shields.io/badge/React-18-38BDF8?logo=react&logoColor=white)](#)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)](#)
[![Vitest](https://img.shields.io/badge/Tests-20%20Passing-34D399?logo=vitest&logoColor=white)](#)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-3-38B2AC?logo=tailwindcss&logoColor=white)](#)

**WaveGuide Analyzer** is a full-stack-in-browser scientific & algorithmic engineering application that analyzes how electromagnetic waves travel inside a **rectangular metallic waveguide** (a hollow metal pipe used in radar, satellites, 5G, and microwave systems).

It combines **exact electromagnetic physics** (Maxwell's equations with conducting wall boundary conditions), **custom-built Data Structures & Algorithms** (Hash Sets, Merge Sort, Binary Search, Hash Maps, and Linear Scans), an **interactive in-browser Test Runner**, and a **real-time 2D Port-to-Port Electromagnetic Field Animator**.

---

## Table of Contents

1. [Plain-English Guide & Jargon Glossary](#1-plain-english-guide--jargon-glossary)
2. [How to Reproduce & Run This App](#2-how-to-reproduce--run-this-app)
3. [How the App Works (Architecture & Data Structures)](#3-how-the-app-works-architecture--data-structures)
4. [Flowchart of the Overall Program](#4-flowchart-of-the-overall-program)
5. [Algorithms, Time Complexity & Pseudocode](#5-algorithms-time-complexity--pseudocode)
6. [Complete Source Code (Core Engine & DSA)](#6-complete-source-code-core-engine--dsa)
7. [Verified Outputs for Two Waveguide Configurations](#7-verified-outputs-for-two-waveguide-configurations)
8. [Observations & Conclusions](#8-observations--conclusions)

---

## 1. Plain-English Guide & Jargon Glossary

Imagine shouting into a rectangular metal tunnel. Some sound pitches echo and travel smoothly from one end (**Port 1**) to the other (**Port 2**), while pitches that are too low simply fade away before reaching the exit. A **rectangular waveguide** works the exact same way for microwaves!

Here is every technical term used in this project, explained simply:

| Term / Symbol | Plain-English Meaning |
|---|---|
| **Rectangular Waveguide ($a \times b$)** | A hollow metal pipe with broad inner width **$a$** (mm) and narrow inner height **$b$** (mm), where $a > b > 0$. |
| **Port 1 & Port 2** | **Port 1** is the input end where microwave energy enters ($z = 0$). **Port 2** is the output end ($z = L$) where energy exits. |
| **Mode ($TE_{mn}$ or $TM_{mn}$)** | A specific 3D "pattern" in which the electric ($\vec{E}$) and magnetic ($\vec{H}$) fields arrange themselves inside the pipe. |
| **TE (Transverse Electric)** | Electric field is purely sideways (perpendicular to the pipe's length), so $E_z = 0$ along the travel axis. |
| **TM (Transverse Magnetic)** | Magnetic field is purely sideways (perpendicular to the pipe's length), so $H_z = 0$ along the travel axis. |
| **Mode Indices ($m, n$)** | Whole numbers ($0, 1, 2, \dots$) counting how many half-wave "hills" fit across width $a$ ($m$) and height $b$ ($n$). |
| **Cutoff Frequency ($f_c$)** | The **minimum frequency** a mode needs to survive and travel down the pipe. Below $f_c$, the mode is blocked. |
| **Dominant Mode** | The mode with the **lowest non-zero cutoff frequency** — the easiest pattern to excite (always $TE_{10}$ when $a > b$). |
| **Degenerate Modes** | Two or more different modes that happen to share the **exact same** (or nearly identical) cutoff frequency — e.g., $TE_{11}$ and $TM_{11}$. |
| **Propagating Mode ($f > f_c$)** | A mode whose operating frequency $f$ is higher than its cutoff $f_c$. It travels cleanly from Port 1 to Port 2. |
| **Evanescent Mode ($f < f_c$)** | A mode whose frequency $f$ is below cutoff $f_c$. It cannot travel and decays exponentially right near Port 1. |
| **Phase Constant ($\beta$)** | How rapidly the wave's phase twists per meter as it travels down the pipe (rad/m). Only exists when propagating. |
| **Attenuation Constant ($\alpha$)** | How rapidly an evanescent wave dies out per meter (Np/m). Only exists below cutoff. |
| **Phase Velocity ($v_p$)** | Speed of a single wave crest inside the pipe. Can be faster than light ($v_p > c$) because it is an interference pattern, not energy! |
| **Group Velocity ($v_g$)** | Speed at which **actual energy and information** travel from Port 1 to Port 2. Always slower than light ($v_g < c$), with $v_p \cdot v_g = c^2$. |
| **Guide Wavelength ($\lambda_g$)** | Distance between two adjacent crests inside the waveguide ($\lambda_g = 2\pi / \beta$). Always longer than free-space wavelength $\lambda_0$. |
| **Wave Impedance ($Z_{TE}, Z_{TM}$)** | The ratio of sideways electric field to magnetic field ($\Omega$). Real when propagating; purely imaginary ($\pm jX$) when evanescent. |
| **Poynting Vector ($\vec{S}$)** | $\vec{S} = \vec{E} \times \vec{H}$ — represents the direction and flow of real electromagnetic power from Port 1 to Port 2. |
| **Transmission $\|S_{21}\|$ (dB)** | How much power reaches Port 2 from Port 1: $0.0\text{ dB}$ means 100% passes through (lossless); negative dB means attenuation. |

---

## 2. How to Reproduce & Run This App

### Prerequisites
- **Node.js** v18 or higher (`node -v`)
- **npm** v9 or higher (`npm -v`)
- **Git**

### Step-by-Step Setup

```powershell
# 1. Clone the repository
git clone https://github.com/adityapandey4621/WaveGuidePort.dev.git
cd WaveGuidePort.dev

# 2. Enter the application folder and install dependencies
cd waveguide-analyzer
npm install

# 3. Start the interactive web application
npm run dev
```

Open the local URL printed in your terminal (usually `http://localhost:5173/`).

### Running Automated Tests & Production Build

```powershell
# Run all 20 unit & integration tests (Vitest)
npm test

# Build optimized production bundle
npm run build
```

### Navigating the Web App
- **Dashboard (`/`):** Enter $a$ (mm), $b$ (mm), $f$ (GHz), $m_{\max}$, $n_{\max}$ and immediately view the Dominant Mode, Propagating Count, and Top 5 Merge-Sorted Modes.
- **Mode Explorer (`/modes`):** Search any specific mode (e.g., `te 10`, `TM-11`) in $O(1)$ time or filter modes within a cutoff frequency range `[Min GHz, Max GHz]` in $O(\log N + K)$ time.
- **Visualizations (`/visualizations`):** Watch the real-time **2D Port-to-Port Animator** showing the Port 1 $\to$ Port 2 metallic flanges, $\vec{E}/\vec{H}$ field vectors, Poynting power flow, $\lambda_g$ / $\delta$ brackets, and $|S_{21}|$ transmission.
- **Test Runner (`/tests`):** Click **Run All Tests** in the browser to execute and inspect all 7 physics & DSA verification suites live.

---

## 3. How the App Works (Architecture & Data Structures)

The backend lives in `waveguide-analyzer/src/engine/` and `waveguide-analyzer/src/algorithms/` and is **100% framework-agnostic** (pure JavaScript with zero React imports).

| Task | Data Structure Used | Where It Is Used | Why It Was Chosen | Complexity |
|---|---|---|---|---|
| **A** | **Structured Object (`ModeRecord`)** | `modeGenerator.js`, `analysisEngine.js` | Groups `id, type, m, n, fcHz, kc, status, beta, alpha, vp, vg, zTE, zTM, isDominant, degeneracyGroupId` cleanly in SI units. | $O(1)$ per record |
| **A** | **Dynamic Array (`Array<ModeRecord>`)** | `analysisEngine.js` | Contiguous indexed list enabling $O(1)$ index access, Merge Sort, and Binary Search slicing. | $O(N)$ space |
| **A** | **Hash Set (`Set<string>`)** | `duplicatePrevention.js` | Keys each mode as `"TE:1:0"` or `"TM:1:1"` before insertion to guarantee zero duplicates. | $O(1)$ avg lookup/insert |
| **B** | **Recursive Merge Sort** | `mergeSort.js` | Sorts all modes by ascending $f_c$ with deterministic 4-tier tie-breaking ($f_c \to m \to n \to \text{type}$). Native `.sort()` is avoided. | $O(N \log N)$ guaranteed |
| **B** | **Sorted Linear Partitioning** | `cutoffCalculator.js` | Clusters adjacent modes in the sorted array whose $f_c$ differ by $\le \varepsilon$ into shared `degeneracyGroupId` groups. | $O(N)$ time |
| **C** | **Single-Pass Linear Scan** | `analysisEngine.js` | Counts propagating modes and tracks `highestVpMode` and `lowestVgMode` in one loop. | $O(N)$ time, $O(1)$ aux |
| **D** | **Hash Map (`Map<string, ModeRecord>`)** | `modeSearch.js` | Maps normalized labels (`"TE10"`, `"TM11"`) directly to mode records for instant lookup. | $O(1)$ avg lookup |
| **D** | **Binary Search (`lowerBound` / `upperBound`)** | `binarySearch.js`, `frequencyFilter.js` | Finds all modes below $f$ or inside $[f_{\min}, f_{\max}]$ without scanning the whole array. | $O(\log N + K)$ |

---

## 4. Flowchart of the Overall Program

```mermaid
flowchart TD
    A["Start: User Inputs (a_mm, b_mm, f_GHz, mMax, nMax)"] --> B{"Validate Inputs\na > b > 0, f > 0, mMax+nMax >= 1"}
    B -- Invalid --> ERR["Return Explicit Validation Error"]
    B -- Valid --> C["Convert to SI Units\naM = a_mm/1000, bM = b_mm/1000, fHz = f_GHz*1e9"]
    C --> D["Generate Valid TE & TM Modes\nTE: m+n >= 1 | TM: m >= 1, n >= 1\nDeduplicate via Hash Set"]
    D --> E["Calculate Cutoff Frequency fc & kc\nfc = (c/2) * sqrt((m/a)^2 + (n/b)^2)"]
    E --> F["Sort Modes Ascending by fc\nRecursive Merge Sort O(N log N)"]
    F --> G["Mark Dominant Mode (index 0)\n& Group Degenerate Modes (|fc_i - fc_j| <= eps)"]
    G --> H["Calculate Propagation at fHz\nPropagating (f > fc) | Cutoff (f = fc) | Evanescent (f < fc)"]
    H --> I["Build O(1) Hash Map Index\n& Linear Scan for Propagating Count + Extrema (max vp, min vg)"]
    I --> J["Expose Outputs to UI\nDashboard | Mode Explorer (Binary Search) | 2D Port Animator | Test Runner"]
```

---

## 5. Algorithms, Time Complexity & Pseudocode

### Algorithm 1: Mode Generation with Hash-Set Deduplication (Task A)
```text
FUNCTION GenerateModes(mMax, nMax):
    seen <- empty HashSet
    modes <- empty List

    // TE modes: m >= 0, n >= 0, excluding (0, 0)
    FOR m FROM 0 TO mMax:
        FOR n FROM 0 TO nMax:
            IF m == 0 AND n == 0 THEN CONTINUE
            key <- "TE:" + m + ":" + n
            IF key NOT IN seen:
                ADD key TO seen
                APPEND { id: "TE"+m+n, type: "TE", m: m, n: n } TO modes

    // TM modes: m >= 1, n >= 1 (TM_m0 and TM_0n vanish identically)
    FOR m FROM 1 TO mMax:
        FOR n FROM 1 TO nMax:
            key <- "TM:" + m + ":" + n
            IF key NOT IN seen:
                ADD key TO seen
                APPEND { id: "TM"+m+n, type: "TM", m: m, n: n } TO modes

    RETURN modes
```
* **Complexity:** $O(m_{\max} \cdot n_{\max})$ time and $O(N)$ space, where $N$ is the total number of valid modes.

---

### Algorithm 2: Recursive Merge Sort & Time Complexity Proof (Task B)
```text
FUNCTION MergeSort(arr, compare):
    IF length(arr) <= 1:
        RETURN copy(arr)
    mid <- floor(length(arr) / 2)
    left <- MergeSort(arr[0 .. mid-1], compare)
    right <- MergeSort(arr[mid .. end], compare)
    RETURN Merge(left, right, compare)

FUNCTION Merge(left, right, compare):
    result <- empty List
    i <- 0, j <- 0
    WHILE i < length(left) AND j < length(right):
        IF compare(left[i], right[j]) <= 0:
            APPEND left[i] TO result; i <- i + 1
        ELSE:
            APPEND right[j] TO result; j <- j + 1
    APPEND remaining elements of left and right TO result
    RETURN result
```

**Why Merge Sort & Time Complexity Explanation:**
- **Divide:** Splitting the array of size $N$ into two halves takes $\Theta(1)$ time, creating a recursion tree of height $\log_2 N$.
- **Conquer & Combine:** At each level of the recursion tree, `Merge` visits every element once in $\Theta(N)$ total time.
- **Recurrence Relation:** $T(N) = 2T(N/2) + \Theta(N)$.
- **By Master Theorem (Case 2):** $T(N) = \mathbf{\Theta(N \log N)}$ in **best, average, and worst cases** (never degrades to $O(N^2)$ like naive QuickSort), with **$O(N)$** auxiliary space.

---

### Algorithm 3: Propagation Characteristics Solver (Task C)
```text
FUNCTION CalculatePropagation(fHz, fcHz, type, kc):
    omega <- 2 * PI * fHz
    k <- omega / c
    eta <- sqrt(mu0 / epsilon0)   // ~376.73 Ohms

    IF |fHz - fcHz| / fcHz <= 1e-9:
        RETURN { status: "Cutoff", beta: 0, alpha: 0, vp: Infinity, vg: 0, zTE: Infinity, zTM: 0 }

    IF fHz > fcHz:
        factor <- sqrt(1 - (fcHz / fHz)^2)
        beta <- k * factor
        vp <- c / factor
        vg <- c * factor
        zTE <- eta / factor
        zTM <- eta * factor
        RETURN { status: "Propagating", beta, alpha: 0, vp, vg, zTE, zTM }

    ELSE:  // fHz < fcHz (below cutoff)
        alpha <- kc * sqrt(1 - (fHz / fcHz)^2)
        RETURN {
            status: "Evanescent", beta: null, alpha, vp: null, vg: null,
            zTE: "+j" + (omega * mu0 / alpha),
            zTM: "-j" + (alpha / (omega * epsilon0))
        }
```

---

### Algorithm 4: Binary Search Range Filtering & $O(1)$ Map Lookup (Task D)
```text
FUNCTION LowerBound(sortedModes, targetHz):
    low <- 0, high <- length(sortedModes)
    WHILE low < high:
        mid <- floor((low + high) / 2)
        IF sortedModes[mid].fcHz >= targetHz:
            high <- mid
        ELSE:
            low <- mid + 1
    RETURN low

FUNCTION FindModesBelowFrequency(sortedModes, fHz):
    limitIdx <- LowerBound(sortedModes, fHz)   // O(log N)
    RETURN sortedModes[0 .. limitIdx - 1]      // O(K)

FUNCTION FindModesInRange(sortedModes, minHz, maxHz):
    startIdx <- LowerBound(sortedModes, minHz) // O(log N)
    endIdx   <- UpperBound(sortedModes, maxHz) // O(log N)
    RETURN sortedModes[startIdx .. endIdx - 1] // O(K)
```

---

## 6. Complete Source Code (Core Engine & DSA)

All source files are modular, framework-agnostic, and located inside `waveguide-analyzer/src/`:

- **Constants:** [`src/engine/constants.js`](waveguide-analyzer/src/engine/constants.js)
- **Validation:** [`src/utils/validators.js`](waveguide-analyzer/src/utils/validators.js)
- **Mode Generator:** [`src/engine/modeGenerator.js`](waveguide-analyzer/src/engine/modeGenerator.js)
- **Duplicate Prevention:** [`src/algorithms/duplicatePrevention.js`](waveguide-analyzer/src/algorithms/duplicatePrevention.js)
- **Cutoff & Degeneracy:** [`src/engine/cutoffCalculator.js`](waveguide-analyzer/src/engine/cutoffCalculator.js)
- **Merge Sort:** [`src/algorithms/mergeSort.js`](waveguide-analyzer/src/algorithms/mergeSort.js)
- **Propagation Solver:** [`src/engine/propagationCalculator.js`](waveguide-analyzer/src/engine/propagationCalculator.js)
- **Binary Search & Range Filters:** [`src/algorithms/binarySearch.js`](waveguide-analyzer/src/algorithms/binarySearch.js), [`src/algorithms/frequencyFilter.js`](waveguide-analyzer/src/algorithms/frequencyFilter.js)
- **O(1) Map Search:** [`src/algorithms/modeSearch.js`](waveguide-analyzer/src/algorithms/modeSearch.js)
- **Analysis Pipeline Orchestrator:** [`src/engine/analysisEngine.js`](waveguide-analyzer/src/engine/analysisEngine.js)
- **2D Port-to-Port Animator:** [`src/visualizations/FieldPattern.jsx`](waveguide-analyzer/src/visualizations/FieldPattern.jsx)

<details>
<summary><strong>Click to expand complete commented backend & DSA source code</strong></summary>

#### `src/engine/modeGenerator.js`
```javascript
import { addUniqueMode } from "../algorithms/duplicatePrevention.js";

/**
 * Generates canonical TE and TM mode records.
 * TE: m >= 0, n >= 0, with m + n >= 1 (TE00 does not exist).
 * TM: m >= 1, n >= 1 (TMm0 and TM0n vanish identically on conducting walls).
 */
export function generateModes(input) {
  const { mMax, nMax } = input;
  const modes = [];
  const seen = new Set();

  for (let m = 0; m <= mMax; m++) {
    for (let n = 0; n <= nMax; n++) {
      if (m === 0 && n === 0) continue;
      if (addUniqueMode(seen, "TE", m, n)) {
        modes.push({ id: `TE${m}${n}`, type: "TE", m, n });
      }
    }
  }

  for (let m = 1; m <= mMax; m++) {
    for (let n = 1; n <= nMax; n++) {
      if (addUniqueMode(seen, "TM", m, n)) {
        modes.push({ id: `TM${m}${n}`, type: "TM", m, n });
      }
    }
  }

  return modes;
}
```

#### `src/engine/cutoffCalculator.js`
```javascript
import { PHYSICS_CONSTANTS } from "./constants.js";
import { frequenciesNearlyEqual } from "../utils/numericalTolerance.js";

/** Calculates kc and fc for mode (m, n) in a waveguide of size aM x bM. */
export function calculateCutoff(aM, bM, m, n) {
  const { c } = PHYSICS_CONSTANTS;
  const termA = (m * Math.PI) / aM;
  const termB = (n * Math.PI) / bM;
  const kc = Math.sqrt(termA * termA + termB * termB);
  const fcHz = (c * kc) / (2 * Math.PI);
  return { fcHz, fcGHz: fcHz / 1e9, kc };
}

/** Clusters adjacent sorted modes with identical/nearly identical fcHz. */
export function assignDegeneracyGroups(sortedModes, epsilonHz = 1.0) {
  if (!sortedModes || sortedModes.length === 0) return [];
  const enriched = sortedModes.map((mode) => ({ ...mode }));
  let currentGroupId = 1;
  let groupStartIdx = 0;

  for (let i = 1; i <= enriched.length; i++) {
    const isEnd = i === enriched.length;
    const isDifferent = !isEnd && !frequenciesNearlyEqual(enriched[groupStartIdx].fcHz, enriched[i].fcHz, epsilonHz);
    if (isEnd || isDifferent) {
      const groupCount = i - groupStartIdx;
      const groupId = `DEG-${currentGroupId++}`;
      for (let j = groupStartIdx; j < i; j++) {
        enriched[j].degeneracyGroupId = groupId;
        enriched[j].isDegenerate = groupCount > 1;
        enriched[j].degeneracyCount = groupCount;
      }
      groupStartIdx = i;
    }
  }
  return enriched;
}
```

#### `src/algorithms/mergeSort.js`
```javascript
export function defaultModeComparator(a, b) {
  if (a.fcHz !== b.fcHz) return a.fcHz - b.fcHz;
  if (a.m !== b.m) return a.m - b.m;
  if (a.n !== b.n) return a.n - b.n;
  return a.type.localeCompare(b.type);
}

function merge(left, right, compare) {
  const result = new Array(left.length + right.length);
  let i = 0, j = 0, k = 0;
  while (i < left.length && j < right.length) {
    result[k++] = compare(left[i], right[j]) <= 0 ? left[i++] : right[j++];
  }
  while (i < left.length) result[k++] = left[i++];
  while (j < right.length) result[k++] = right[j++];
  return result;
}

/** Recursive Merge Sort: O(N log N) time, O(N) space. */
export function mergeSort(values, compare = defaultModeComparator) {
  if (!values || values.length <= 1) return values ? values.slice() : [];
  const mid = Math.floor(values.length / 2);
  return merge(
    mergeSort(values.slice(0, mid), compare),
    mergeSort(values.slice(mid), compare),
    compare
  );
}
```

#### `src/engine/propagationCalculator.js`
```javascript
import { PHYSICS_CONSTANTS } from "./constants.js";
import { CUTOFF_RELATIVE_TOLERANCE } from "../utils/numericalTolerance.js";

export function calculatePropagation(fHz, fcHz, type, kc) {
  const { c, mu0, epsilon0 } = PHYSICS_CONSTANTS;
  const omega = 2 * Math.PI * fHz;
  const k = omega / c;
  const eta = Math.sqrt(mu0 / epsilon0);

  if (Math.abs((fHz - fcHz) / fcHz) <= CUTOFF_RELATIVE_TOLERANCE) {
    return { status: "Cutoff", beta: 0, alpha: 0, vp: Infinity, vg: 0, zTE: Infinity, zTM: 0, waveImpedance: type === "TE" ? Infinity : 0 };
  }

  if (fHz > fcHz) {
    const factor = Math.sqrt(Math.max(0, 1 - (fcHz / fHz) ** 2));
    const beta = k * factor;
    const vp = factor > 0 ? c / factor : Infinity;
    const vg = c * factor;
    const zTE = factor > 0 ? eta / factor : Infinity;
    const zTM = eta * factor;
    return { status: "Propagating", beta, alpha: 0, vp, vg, zTE, zTM, waveImpedance: type === "TE" ? zTE : zTM };
  }

  const alpha = kc * Math.sqrt(Math.max(0, 1 - (fHz / fcHz) ** 2));
  const zTE_imag = (omega * mu0) / alpha;
  const zTM_imag = alpha / (omega * epsilon0);
  return {
    status: "Evanescent",
    beta: null,
    alpha,
    vp: null,
    vg: null,
    zTE: `+j${zTE_imag.toFixed(2)} Ω`,
    zTM: `-j${zTM_imag.toFixed(2)} Ω`,
    waveImpedance: type === "TE" ? `+j${zTE_imag.toFixed(2)} Ω` : `-j${zTM_imag.toFixed(2)} Ω`
  };
}
```

#### `src/algorithms/binarySearch.js` & `src/algorithms/frequencyFilter.js`
```javascript
export function lowerBound(sortedModes, fcHz) {
  let low = 0, high = sortedModes.length;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (sortedModes[mid].fcHz >= fcHz) high = mid;
    else low = mid + 1;
  }
  return low;
}

export function upperBound(sortedModes, fcHz) {
  let low = 0, high = sortedModes.length;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (sortedModes[mid].fcHz > fcHz) high = mid;
    else low = mid + 1;
  }
  return low;
}

export function findModesBelowFrequency(sortedModes, fHz) {
  if (!sortedModes || sortedModes.length === 0) return [];
  return sortedModes.slice(0, lowerBound(sortedModes, fHz));
}

export function findModesInCutoffRange(sortedModes, minHz, maxHz) {
  if (!sortedModes || sortedModes.length === 0 || minHz > maxHz) return [];
  return sortedModes.slice(lowerBound(sortedModes, minHz), upperBound(sortedModes, maxHz));
}
```

</details>

---

## 7. Verified Outputs for Two Waveguide Configurations

Below are the exact, verified outputs produced by `analyzeWaveguide()` for two real-world standard rectangular waveguides.

### Configuration 1: WR-90 (X-Band — Single-Mode Operation)
- **Inputs:** $a = 22.86\text{ mm}$, $b = 10.16\text{ mm}$, $f = 10.00\text{ GHz}$, $m_{\max} = 3$, $n_{\max} = 3$
- **Total Valid Modes:** `24` (`15 TE` + `9 TM`)
- **Dominant Mode:** `TE10` ($f_c = 6.557\text{ GHz}$)
- **Propagating Modes Count:** `1` (`TE10` only)
- **Highest $v_p$ / Lowest $v_g$ Mode:** `TE10` ($v_p = 3.971 \times 10^8\text{ m/s}$, $v_g = 2.263 \times 10^8\text{ m/s}$)

| Rank | Mode | Cutoff $f_c$ (GHz) | Status | $\beta$ (rad/m) | $\alpha$ (Np/m) | $v_p$ (m/s) | $v_g$ (m/s) | $Z_{TE}$ ($\Omega$) | $Z_{TM}$ ($\Omega$) | Degenerate? |
|---:|---|---:|---|---:|---:|---:|---:|---:|---:|---|
| 1 | **TE10** *(Dominant)* | `6.557` | `Propagating` | `158.24` | `—` | `3.971e+8` | `2.263e+8` | `498.97` | `284.43` | No |
| 2 | **TE20** | `13.114` | `Evanescent` | `—` | `177.82` | `—` | `—` | `+j444.03 Ω` | `-j319.63 Ω` | No |
| 3 | **TE01** | `14.754` | `Evanescent` | `—` | `227.35` | `—` | `—` | `+j347.30 Ω` | `-j408.66 Ω` | No |
| 4 | **TE11** | `16.145` | `Evanescent` | `—` | `265.66` | `—` | `—` | `+j297.22 Ω` | `-j477.52 Ω` | **Yes (`DEG-4`)** |
| 5 | **TM11** | `16.145` | `Evanescent` | `—` | `265.66` | `—` | `—` | `+j297.22 Ω` | `-j477.52 Ω` | **Yes (`DEG-4`)** |

> *Add browser screenshot:* Capture the Dashboard / Visualizations view for WR-90 at 10 GHz and save as `docs/screenshots/wr90-10ghz.png`.

---

### Configuration 2: WR-62 (Ku-Band — Overmoded Multi-Mode Operation)
- **Inputs:** $a = 15.799\text{ mm}$, $b = 7.899\text{ mm}$, $f = 22.00\text{ GHz}$, $m_{\max} = 3$, $n_{\max} = 3$
- **Total Valid Modes:** `24` (`15 TE` + `9 TM`)
- **Dominant Mode:** `TE10` ($f_c = 9.488\text{ GHz}$)
- **Propagating Modes Count:** `5` (`TE10`, `TE20`, `TE01`, `TE11`, `TM11`)
- **Highest $v_p$ / Lowest $v_g$ Mode:** `TE11` / `TM11` ($v_p = 1.133 \times 10^9\text{ m/s}$, $v_g = 7.931 \times 10^7\text{ m/s}$)

| Rank | Mode | Cutoff $f_c$ (GHz) | Status | $\beta$ (rad/m) | $\alpha$ (Np/m) | $v_p$ (m/s) | $v_g$ (m/s) | $Z_{TE}$ ($\Omega$) | $Z_{TM}$ ($\Omega$) | Degenerate? |
|---:|---|---:|---|---:|---:|---:|---:|---:|---:|---|
| 1 | **TE10** *(Dominant)* | `9.488` | `Propagating` | `416.00` | `—` | `3.323e+8` | `2.705e+8` | `417.56` | `339.90` | No |
| 2 | **TE20** | `18.975` | `Propagating` | `233.32` | `—` | `5.924e+8` | `1.517e+8` | `744.49` | `190.64` | No |
| 3 | **TE01** | `18.977` | `Propagating` | `233.28` | `—` | `5.926e+8` | `1.517e+8` | `744.63` | `190.60` | No |
| 4 | **TE11** | `21.216` | `Propagating` | `121.98` | `—` | `1.133e+9` | `7.931e+7` | `1424.08` | `99.66` | **Yes (`DEG-4`)** |
| 5 | **TM11** | `21.216` | `Propagating` | `121.98` | `—` | `1.133e+9` | `7.931e+7` | `1424.08` | `99.66` | **Yes (`DEG-4`)** |

> *Add browser screenshot:* Capture the Dashboard / Visualizations view for WR-62 at 22 GHz and save as `docs/screenshots/wr62-22ghz.png`.

---

## 8. Observations & Conclusions

1. **Why $TE_{10}$ Is Always Dominant ($a > b$):** Because $f_c = \frac{c}{2}\sqrt{(m/a)^2 + (n/b)^2}$, setting $m=1, n=0$ divides only by the larger dimension $a$, producing the smallest possible non-zero cutoff frequency ($6.557\text{ GHz}$ for WR-90).
2. **Single-Mode Bandwidth Window:** In WR-90 at $10\text{ GHz}$, **only `TE10` propagates** because $10\text{ GHz}$ sits cleanly between $f_{c,TE10} = 6.557\text{ GHz}$ and $f_{c,TE20} = 13.114\text{ GHz}$. This is why X-band radar uses WR-90 — single-mode operation prevents signal distortion caused by multiple modes arriving at different speeds.
3. **Dispersion & Velocity Extrema ($v_p \cdot v_g = c^2$):** In WR-62 at $22\text{ GHz}$, `TE11` ($f_c = 21.216\text{ GHz}$) is closest to cutoff, so $\sqrt{1 - (f_c/f)^2}$ is very small. This causes its phase velocity to spike to $1.133 \times 10^9\text{ m/s}$ ($> 3.7c$) while its energy/group velocity drops to $7.931 \times 10^7\text{ m/s}$ ($< 0.27c$). Yet their product $v_p \cdot v_g = 8.986 \times 10^{16} \approx c^2$ always holds.
4. **Geometric & Modal Degeneracy:**
   - **Exact Degeneracy:** $TE_{mn}$ and $TM_{mn}$ (for $m \ge 1, n \ge 1$) always share the exact same cutoff frequency ($TE_{11}$ & $TM_{11}$ at $16.145\text{ GHz}$ in WR-90).
   - **Near-Degeneracy:** In WR-62 ($a \approx 2b$), `TE20` ($18.975\text{ GHz}$) and `TE01` ($18.977\text{ GHz}$) have nearly identical cutoffs because $2/a \approx 1/b$.
5. **Algorithmic Efficiency:** Using a `Set` prevents duplicate modes in $O(1)$ per check, **Recursive Merge Sort** guarantees $O(N \log N)$ deterministic ranking without worst-case degradation, a **`Map`** gives $O(1)$ label lookup, and **Binary Search** (`lowerBound` / `upperBound`) executes range queries in $O(\log N + K)$.
