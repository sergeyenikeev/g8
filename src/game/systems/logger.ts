type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const isDev = import.meta.env.DEV || import.meta.env.MODE === 'test';

export class Logger {
  constructor(private readonly scope: string) {}

  debug(message: string, data?: unknown): void {
    this.write('debug', message, data);
  }

  info(message: string, data?: unknown): void {
    this.write('info', message, data);
  }

  warn(message: string, data?: unknown): void {
    this.write('warn', message, data);
  }

  error(message: string, data?: unknown): void {
    this.write('error', message, data);
  }

  private write(level: LogLevel, message: string, data?: unknown): void {
    if (!isDev && level !== 'warn' && level !== 'error') {
      return;
    }

    const prefix = `[${this.scope}] ${message}`;
    if (level === 'warn') {
      console.warn(prefix, data ?? '');
      return;
    }

    if (level === 'error') {
      console.error(prefix, data ?? '');
      return;
    }

    if (isDev) {
      console.warn(prefix, data ?? '');
    }
  }
}

export function createLogger(scope: string): Logger {
  return new Logger(scope);
}
