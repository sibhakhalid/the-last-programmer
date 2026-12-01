import type { PythonRunResult } from '../types/game';

export type PyodideRuntimeStatus = 'idle' | 'loading' | 'ready' | 'error';

interface PendingTask {
  resolve: (result: PythonRunResult) => void;
  timerId: number;
  startTime: number;
}

const EXECUTION_TIMEOUT_MS = 4500;

class PyodideService {
  private worker: Worker | null = null;
  private status: PyodideRuntimeStatus = 'idle';
  private initError: string | null = null;
  private nextRequestId = 1;
  private initPromise: Promise<void> | null = null;
  private pendingRuns = new Map<number, PendingTask>();
  private listeners = new Set<() => void>();
  private snapshot: { status: PyodideRuntimeStatus; error: string | null } = {
    status: 'idle',
    error: null,
  };

  public getState = (): { status: PyodideRuntimeStatus; error: string | null } => {
    return this.snapshot;
  };

  public subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private emit(): void {
    this.snapshot = { status: this.status, error: this.initError };
    this.listeners.forEach((fn) => fn());
  }

  private getPyodideBaseUrl(): string {
    if (typeof window === 'undefined') return '/pyodide/';
    return new URL('/pyodide/', window.location.origin).href;
  }

  private spawnWorker(): Worker {
    const worker = new Worker(new URL('../workers/pyodideWorker.ts', import.meta.url), {
      type: 'module',
    });

    worker.onerror = (event) => {
      this.status = 'error';
      this.initError = event.message || 'Python worker crashed unexpectedly.';
      this.rejectAllPending(this.initError);
      this.emit();
    };

    return worker;
  }

  private rejectAllPending(reason: string): void {
    this.pendingRuns.forEach((task) => {
      window.clearTimeout(task.timerId);
      task.resolve({
        success: false,
        stdout: '',
        stderr: reason,
        errorType: 'WorkerError',
        errorMessage: reason,
        friendlyExplanation:
          'The isolated Python execution worker reset. Click Run Code again to restart in a clean environment.',
        durationMs: Math.round(performance.now() - task.startTime),
      });
    });
    this.pendingRuns.clear();
  }

  public preload(): Promise<void> {
    if (this.status === 'ready' && this.worker) {
      return Promise.resolve();
    }
    if (this.initPromise) {
      return this.initPromise;
    }

    this.status = 'loading';
    this.initError = null;
    this.emit();

    this.initPromise = new Promise<void>((resolve, reject) => {
      try {
        const worker = this.spawnWorker();
        this.worker = worker;
        const initId = this.nextRequestId++;

        const onMessage = (event: MessageEvent) => {
          const data = event.data as {
            type: string;
            id: number;
            error?: string;
            result?: PythonRunResult;
          };

          if (data.type === 'init-ok' && data.id === initId) {
            this.status = 'ready';
            this.initError = null;
            this.emit();
            resolve();
            return;
          }

          if (data.type === 'init-error' && data.id === initId) {
            this.status = 'error';
            this.initError = data.error ?? 'Failed to load Pyodide WebAssembly engine.';
            this.initPromise = null;
            this.emit();
            reject(new Error(this.initError));
            return;
          }

          if (data.type === 'run-result') {
            const task = this.pendingRuns.get(data.id);
            if (!task) return;
            window.clearTimeout(task.timerId);
            this.pendingRuns.delete(data.id);
            task.resolve(
              data.result ?? {
                success: false,
                stdout: '',
                stderr: 'Missing execution result.',
                durationMs: Math.round(performance.now() - task.startTime),
              },
            );
          }
        };

        worker.onmessage = onMessage;
        worker.postMessage({
          type: 'init',
          id: initId,
          indexURL: this.getPyodideBaseUrl(),
        });
      } catch (err) {
        this.status = 'error';
        this.initError =
          err instanceof Error ? err.message : 'Unable to start isolated Python Web Worker.';
        this.initPromise = null;
        this.emit();
        reject(err instanceof Error ? err : new Error(this.initError));
      }
    });

    return this.initPromise;
  }

  public retryInit(): Promise<void> {
    this.terminateWorker('Resetting Python runtime');
    this.initPromise = null;
    this.status = 'idle';
    this.initError = null;
    this.emit();
    return this.preload();
  }

  private terminateWorker(reason: string): void {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    this.rejectAllPending(reason);
  }

  public async runCode(
    code: string,
    validationCode?: string,
    stdinLines?: string[],
  ): Promise<PythonRunResult> {
    if (code.length > 24000) {
      return {
        success: false,
        stdout: '',
        stderr: 'Source code exceeds 24,000 character safety limit.',
        errorType: 'ResourceLimitError',
        errorMessage: 'Script is too large for terminal buffer.',
        friendlyExplanation: 'Keep your solution concise and under 24,000 characters.',
        durationMs: 0,
      };
    }

    try {
      await this.preload();
    } catch (err) {
      return {
        success: false,
        stdout: '',
        stderr: err instanceof Error ? err.message : 'Pyodide failed to initialize.',
        errorType: 'RuntimeLoadError',
        errorMessage: 'Python WebAssembly runtime could not load.',
        friendlyExplanation:
          'Verify local runtime assets are reachable, then click Retry Runtime above.',
        durationMs: 0,
      };
    }

    if (!this.worker) {
      return {
        success: false,
        stdout: '',
        stderr: 'Python worker unavailable.',
        durationMs: 0,
      };
    }

    const reqId = this.nextRequestId++;
    const startTime = performance.now();

    return new Promise<PythonRunResult>((resolve) => {
      const timerId = window.setTimeout(() => {
        this.pendingRuns.delete(reqId);
        // Terminate frozen WebAssembly worker immediately so infinite loops never lock the UI
        if (this.worker) {
          this.worker.terminate();
          this.worker = null;
        }
        this.initPromise = null;
        this.status = 'idle';
        this.emit();

        resolve({
          success: false,
          stdout: '',
          stderr: `Execution timed out after ${EXECUTION_TIMEOUT_MS / 1000} seconds.`,
          errorType: 'TimeoutError',
          errorMessage: 'Code execution exceeded the 4.5s safety limit.',
          friendlyExplanation:
            'Your script ran longer than 4.5 seconds—usually caused by an infinite while loop or endless recursion. The isolated worker was safely reset.',
          timedOut: true,
          durationMs: EXECUTION_TIMEOUT_MS,
        });
      }, EXECUTION_TIMEOUT_MS);

      this.pendingRuns.set(reqId, { resolve, timerId, startTime });
      this.worker?.postMessage({
        type: 'run',
        id: reqId,
        code,
        validationCode,
        stdinLines: stdinLines ?? [],
      });
    });
  }
}

export const pyodideService = new PyodideService();
