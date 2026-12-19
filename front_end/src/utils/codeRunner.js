const WORKER_TIMEOUT_MS = 2000;

function runInWorker(workerSource, payload, timeoutMs = WORKER_TIMEOUT_MS) {
  return new Promise((resolve) => {
    const blob = new Blob([workerSource], { type: "application/javascript" });
    const url = URL.createObjectURL(blob);
    const worker = new Worker(url);
    let settled = false;

    const cleanup = () => {
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
    };

    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve({
        error: `Execution timed out after ${timeoutMs}ms (possible infinite loop).`,
        logs: [],
        results: [],
        passedCount: 0,
        totalCount: payload.testCases?.length || 0,
        runtimeMs: timeoutMs,
      });
    }, timeoutMs);

    worker.onmessage = (event) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(event.data);
    };

    worker.onerror = (err) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve({
        error: err.message || "Runtime error while executing code.",
        logs: [],
        results: [],
        passedCount: 0,
        totalCount: payload.testCases?.length || 0,
        runtimeMs: 0,
      });
    };

    worker.postMessage(payload);
  });
}

const CHALLENGE_WORKER_CODE = `
function formatValue(val) {
  if (typeof val === "undefined") return "undefined";
  if (typeof val === "function") return val.toString();
  try { return JSON.stringify(val); } catch { return String(val); }
}

function deepEqual(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a !== typeof b || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a)) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (!deepEqual(a[i], b[i])) return false;
    }
    return true;
  }
  if (typeof a === "object") {
    const keysA = Object.keys(a);
    const keysB = Object.keys(b);
    if (keysA.length !== keysB.length) return false;
    for (const key of keysA) {
      if (!Object.prototype.hasOwnProperty.call(b, key) || !deepEqual(a[key], b[key])) {
        return false;
      }
    }
    return true;
  }
  return false;
}

function clone(val) {
  try { return structuredClone(val); } catch { return JSON.parse(JSON.stringify(val)); }
}

self.onmessage = (event) => {
  const { code, functionName, testCases } = event.data;
  const logs = [];
  const consoleProxy = {
    log: (...args) => logs.push(args.map(formatValue).join(" ")),
    warn: (...args) => logs.push("[warn] " + args.map(formatValue).join(" ")),
    error: (...args) => logs.push("[error] " + args.map(formatValue).join(" ")),
  };

  const startedAt = performance.now();
  let userFn;

  try {
    const factory = new Function(
      "console",
      code + "\\n;return typeof " + functionName + " === 'function' ? " + functionName + " : null;"
    );
    userFn = factory(consoleProxy);
  } catch (err) {
    self.postMessage({
      error: "Syntax/Compile Error: " + (err && err.message ? err.message : String(err)),
      logs,
      results: [],
      passedCount: 0,
      totalCount: testCases.length,
      runtimeMs: Math.round(performance.now() - startedAt),
    });
    return;
  }

  if (typeof userFn !== "function") {
    self.postMessage({
      error: "Function '" + functionName + "' was not found. Make sure you keep its name unchanged.",
      logs,
      results: [],
      passedCount: 0,
      totalCount: testCases.length,
      runtimeMs: Math.round(performance.now() - startedAt),
    });
    return;
  }

  const results = [];
  let passedCount = 0;

  for (let i = 0; i < testCases.length; i++) {
    const tc = testCases[i];
    try {
      const clonedArgs = tc.args.map(clone);
      const actual = userFn(...clonedArgs);
      const passed = deepEqual(actual, tc.expected);
      if (passed) passedCount += 1;
      results.push({
        index: i + 1,
        hidden: Boolean(tc.hidden),
        passed,
        input: tc.hidden ? "Hidden test case" : tc.args.map(formatValue).join(", "),
        expected: tc.hidden ? "Hidden" : formatValue(tc.expected),
        actual: tc.hidden ? (passed ? "Matched" : "Mismatch") : formatValue(actual),
        error: "",
      });
    } catch (err) {
      results.push({
        index: i + 1,
        hidden: Boolean(tc.hidden),
        passed: false,
        input: tc.hidden ? "Hidden test case" : tc.args.map(formatValue).join(", "),
        expected: tc.hidden ? "Hidden" : formatValue(tc.expected),
        actual: "",
        error: err && err.message ? err.message : String(err),
      });
    }
  }

  self.postMessage({
    error: "",
    logs,
    results,
    passedCount,
    totalCount: testCases.length,
    runtimeMs: Math.round(performance.now() - startedAt),
  });
};
`;

const PLAYGROUND_WORKER_CODE = `
function formatValue(val) {
  if (typeof val === "undefined") return "undefined";
  if (typeof val === "function") return val.toString();
  try { return JSON.stringify(val, null, 2); } catch { return String(val); }
}

self.onmessage = (event) => {
  const { code } = event.data;
  const logs = [];
  const consoleProxy = {
    log: (...args) => logs.push({ level: "log", text: args.map(formatValue).join(" ") }),
    warn: (...args) => logs.push({ level: "warn", text: args.map(formatValue).join(" ") }),
    error: (...args) => logs.push({ level: "error", text: args.map(formatValue).join(" ") }),
  };

  const startedAt = performance.now();
  try {
    const fn = new Function("console", code);
    const returnVal = fn(consoleProxy);
    if (typeof returnVal !== "undefined") {
      logs.push({ level: "return", text: "=> " + formatValue(returnVal) });
    }
    self.postMessage({
      error: "",
      logs,
      runtimeMs: Math.round(performance.now() - startedAt),
    });
  } catch (err) {
    self.postMessage({
      error: err && err.message ? err.message : String(err),
      logs,
      runtimeMs: Math.round(performance.now() - startedAt),
    });
  }
};
`;

export function runChallengeTests(code, functionName, testCases) {
  return runInWorker(CHALLENGE_WORKER_CODE, { code, functionName, testCases });
}

export function runPlaygroundCode(code) {
  return runInWorker(PLAYGROUND_WORKER_CODE, { code });
}
