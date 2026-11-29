/// <reference lib="webworker" />

interface InitMessage {
  type: 'init';
  id: number;
  indexURL: string;
}

interface RunMessage {
  type: 'run';
  id: number;
  code: string;
  validationCode?: string;
  stdinLines?: string[];
}

type WorkerInboundMessage = InitMessage | RunMessage;

interface PyProxyLike {
  destroy?: () => void;
}

interface PyodideInstance {
  runPythonAsync: (code: string) => Promise<unknown>;
  globals: {
    get: (name: string) => unknown;
    set: (name: string, value: unknown) => void;
  };
}

let pyodide: PyodideInstance | null = null;
let initPromise: Promise<PyodideInstance> | null = null;

function buildFriendlyExplanation(errorType: string, errorMessage: string): string {
  const lowerMsg = errorMessage.toLowerCase();

  switch (errorType) {
    case 'SyntaxError':
      if (lowerMsg.includes('unterminated string')) {
        return 'A text string is missing its closing quote (" or \'). Make sure every opening quote has a matching closing quote.';
      }
      if (lowerMsg.includes("expected ':'")) {
        return 'Statements like if, elif, else, for, while, and def must end with a colon (:) before the indented block.';
      }
      if (lowerMsg.includes('was never closed') || lowerMsg.includes('unexpected eof')) {
        return 'You opened a parenthesis ( or bracket [ without closing it with ) or ]. Check every opening symbol has a closing pair.';
      }
      if (lowerMsg.includes('f-string')) {
        return 'Check the curly braces { } inside your f-string. Every { needs a matching } around a valid variable or expression.';
      }
      return 'Python could not read the structure of this line. Check for missing parentheses (), colons (:), commas, or matching quotes.';
    case 'IndentationError':
      return 'Python uses leading spaces to group code inside blocks. Keep normal top-level lines all the way to the left edge with zero extra spaces.';
    case 'NameError':
      return 'You used a variable or command name that Python does not recognize yet. Check exact spelling, quotes around text, and letter case (Python is case-sensitive).';
    case 'TypeError':
      if (lowerMsg.includes('concatenate str') || lowerMsg.includes('unsupported operand')) {
        return 'You tried to combine text (str) directly with a number (int/float). Convert the number with str(number), use a comma in print(text, number), or use an f-string f"{text} {number}".';
      }
      return 'An operation was applied to incompatible data types—for example, multiplying or adding text with numbers in an unsupported way.';
    case 'ValueError':
      if (lowerMsg.includes('invalid literal for int') || lowerMsg.includes('could not convert')) {
        return 'int() or float() received text that is not a valid number (for example "abc" instead of "25"). Check your Program Inputs or conversion call.';
      }
      return 'The data type is valid, but its value cannot be processed cleanly.';
    case 'EOFError':
      return 'Your code called input(), but ran out of lines in the Program Inputs box. Add one line in Program Inputs for each input() call in your script.';
    case 'ZeroDivisionError':
      return 'Division or modulo by zero is mathematically undefined in Python. Make sure the divisor is never 0.';
    case 'IndexError':
      return 'You tried to access a position that does not exist in a sequence. Remember Python indices start at 0 up to len(items) - 1.';
    case 'KeyError':
      return 'That key does not exist in the dictionary. Check spelling or use dict.get(key, default) to read safely.';
    case 'AttributeError':
      return 'That value does not have the method or property you tried to call.';
    case 'RecursionError':
      return 'A function called itself too many times without reaching a stopping base case.';
    default:
      return 'Review the line number in the error details above and double-check variable names, quotes, types, and spelling.';
  }
}

function parsePythonError(raw: string): {
  errorType: string;
  errorMessage: string;
  friendlyExplanation: string;
} {
  const lines = raw
    .trim()
    .split('\n')
    .map((l) => l.trimEnd())
    .filter(Boolean);
  const lastLine = lines[lines.length - 1] ?? 'PythonError: Execution failed';
  const match = /^([A-Za-z_][A-Za-z0-9_]*(?:Error|Exception)?)\s*:\s*(.*)$/.exec(lastLine);
  const errorType = match?.[1] ?? 'RuntimeError';
  const errorMessage = match?.[2] || lastLine;
  return {
    errorType,
    errorMessage,
    friendlyExplanation: buildFriendlyExplanation(errorType, errorMessage),
  };
}

async function ensurePyodide(indexURL: string): Promise<PyodideInstance> {
  if (pyodide) return pyodide;
  if (!initPromise) {
    initPromise = (async () => {
      const mod = (await import(/* @vite-ignore */ `${indexURL}pyodide.mjs`)) as {
        loadPyodide: (opts: { indexURL: string }) => Promise<PyodideInstance>;
      };
      const instance = await mod.loadPyodide({ indexURL });
      pyodide = instance;
      return instance;
    })();
  }
  return initPromise;
}

self.onmessage = async (event: MessageEvent<WorkerInboundMessage>) => {
  const msg = event.data;

  if (msg.type === 'init') {
    try {
      await ensurePyodide(msg.indexURL);
      self.postMessage({ type: 'init-ok', id: msg.id });
    } catch (err) {
      initPromise = null;
      self.postMessage({
        type: 'init-error',
        id: msg.id,
        error: err instanceof Error ? err.message : 'Failed to initialize Pyodide runtime.',
      });
    }
    return;
  }

  if (msg.type === 'run') {
    const start = performance.now();
    if (!pyodide) {
      self.postMessage({
        type: 'run-result',
        id: msg.id,
        result: {
          success: false,
          stdout: '',
          stderr: 'Python runtime is not initialized yet.',
          errorType: 'RuntimeError',
          errorMessage: 'Python runtime is not ready.',
          friendlyExplanation:
            'Wait for the Python WebAssembly engine to finish loading, or click Retry Runtime.',
          durationMs: Math.round(performance.now() - start),
        },
      });
      return;
    }

    try {
      const stdinJson = JSON.stringify(Array.isArray(msg.stdinLines) ? msg.stdinLines : []);
      pyodide.globals.set('_tlp_user_code', msg.code);
      pyodide.globals.set('_tlp_validation_code', msg.validationCode ?? '');
      pyodide.globals.set('_tlp_stdin_json', stdinJson);

      const harness = `
import sys, io, json, traceback, builtins

_tlp_initial_inputs = json.loads(_tlp_stdin_json)

def _tlp_execute_script(source_code, stdin_list):
    out_buf = io.StringIO()
    err_buf = io.StringIO()
    old_out, old_err = sys.stdout, sys.stderr
    old_input = builtins.input
    stdin_iter = iter([str(x) for x in stdin_list])

    def _tlp_input(prompt=""):
        if prompt:
            out_buf.write(str(prompt))
        try:
            val = next(stdin_iter)
            out_buf.write(val + "\\n")
            return val
        except StopIteration:
            raise EOFError("No more input lines available for input()")

    ns = {"__name__": "__main__", "input": _tlp_input}
    builtins.input = _tlp_input
    sys.stdout, sys.stderr = out_buf, err_buf
    ok = True
    err_text = ""
    try:
        compiled = compile(source_code, "<solution.py>", "exec")
        exec(compiled, ns)
    except Exception:
        ok = False
        err_text = traceback.format_exc()
    finally:
        sys.stdout, sys.stderr = old_out, old_err
        builtins.input = old_input

    out_text = out_buf.getvalue()
    if len(out_text) > 8000:
        out_text = out_text[:8000] + "\\n... [output truncated at 8000 chars]"
    return ok, out_text, err_text or err_buf.getvalue(), ns

_tlp_ok, _tlp_out_text, _tlp_err_text, _tlp_ns = _tlp_execute_script(_tlp_user_code, _tlp_initial_inputs)
_tlp_passed = False
_tlp_feedback = ""

if _tlp_ok and _tlp_validation_code:
    def _tlp_run_with_inputs(test_inputs):
        ok_case, out_case, err_case, ns_case = _tlp_execute_script(_tlp_user_code, test_inputs)
        return {
            "ok": ok_case,
            "stdout": out_case,
            "stderr": err_case,
            "ns": ns_case,
        }

    _tlp_ns["_tlp_stdout"] = _tlp_out_text
    _tlp_ns["_tlp_user_code"] = _tlp_user_code
    _tlp_ns["_tlp_run_with_inputs"] = _tlp_run_with_inputs
    _tlp_ns["__tlp_passed"] = False
    _tlp_ns["__tlp_feedback"] = ""
    try:
        exec(compile(_tlp_validation_code, "<validator.py>", "exec"), _tlp_ns)
        _tlp_passed = bool(_tlp_ns.get("__tlp_passed", False))
        _tlp_feedback = str(_tlp_ns.get("__tlp_feedback", ""))
    except Exception as _val_exc:
        _tlp_passed = False
        _tlp_feedback = f"Validation check failed: {_val_exc}"

(_tlp_ok, _tlp_out_text, _tlp_err_text, _tlp_passed, _tlp_feedback)
`;

      const proxy = (await pyodide.runPythonAsync(harness)) as PyProxyLike & {
        toJs: () => [boolean, string, string, boolean, string];
      };
      const [ok, stdout, stderr, passed, feedback] = proxy.toJs();
      proxy.destroy?.();

      if (!ok) {
        const parsed = parsePythonError(stderr);
        self.postMessage({
          type: 'run-result',
          id: msg.id,
          result: {
            success: false,
            stdout,
            stderr,
            errorType: parsed.errorType,
            errorMessage: parsed.errorMessage,
            friendlyExplanation: parsed.friendlyExplanation,
            validated: false,
            validationFeedback: 'Fix the Python error first, then run again.',
            durationMs: Math.round(performance.now() - start),
          },
        });
        return;
      }

      self.postMessage({
        type: 'run-result',
        id: msg.id,
        result: {
          success: true,
          stdout,
          stderr,
          validated: msg.validationCode ? passed : undefined,
          validationFeedback: msg.validationCode ? feedback : undefined,
          durationMs: Math.round(performance.now() - start),
        },
      });
    } catch (err) {
      const raw = err instanceof Error ? err.message : String(err);
      const parsed = parsePythonError(raw);
      self.postMessage({
        type: 'run-result',
        id: msg.id,
        result: {
          success: false,
          stdout: '',
          stderr: raw,
          errorType: parsed.errorType,
          errorMessage: parsed.errorMessage,
          friendlyExplanation: parsed.friendlyExplanation,
          durationMs: Math.round(performance.now() - start),
        },
      });
    }
  }
};
