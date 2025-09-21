// Comprehensive Error Monitoring System for Faith Watch
// Tracks, logs, and analyzes errors for production monitoring

import { supabase } from '@/integrations/supabase/client';

export interface ErrorContext {
  userId?: string;
  sessionId?: string;
  userAgent?: string;
  url?: string;
  timestamp: number;
  severity: 'low' | 'medium' | 'high' | 'critical';
  category: 'api' | 'database' | 'frontend' | 'auth' | 'rate_limit' | 'validation' | 'network' | 'unknown';
  component?: string;
  action?: string;
  metadata?: Record<string, any>;
}

export interface ErrorReport {
  id: string;
  message: string;
  stack?: string;
  context: ErrorContext;
  resolved: boolean;
  created_at: string;
  updated_at: string;
}

class ErrorMonitor {
  private errorQueue: ErrorReport[] = [];
  private batchSize = 10;
  private flushInterval = 30000; // 30 seconds
  private maxQueueSize = 100;

  constructor() {
    // Start periodic flush
    setInterval(() => {
      this.flushErrors().catch(err => {
        console.error('Error in periodic flush:', err);
      });
    }, this.flushInterval);
    
    // Flush on page unload
    if (typeof window !== 'undefined') {
      window.addEventListener('beforeunload', () => {
        this.flushErrors().catch(err => {
          console.error('Error in beforeunload flush:', err);
        });
      });
    }
  }

  // Log an error with context
  async logError(
    error: Error | string,
    context: Partial<ErrorContext> = {}
  ): Promise<void> {
    const errorReport: ErrorReport = {
      id: this.generateId(),
      message: typeof error === 'string' ? error : error.message,
      stack: typeof error === 'string' ? undefined : error.stack,
      context: {
        timestamp: Date.now(),
        severity: 'medium',
        category: 'unknown',
        ...context
      },
      resolved: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    // Add to queue
    this.errorQueue.push(errorReport);

    // Flush if queue is full
    if (this.errorQueue.length >= this.maxQueueSize) {
      try {
        await this.flushErrors();
      } catch (err) {
        console.error('Error flushing full queue:', err);
      }
    }

    // Log to console in development
    if (import.meta.env.DEV) {
      console.error('Error logged:', errorReport);
    }
  }

  // Log API errors
  async logApiError(
    error: Error,
    endpoint: string,
    method: string,
    statusCode?: number,
    additionalContext: Partial<ErrorContext> = {}
  ): Promise<void> {
    await this.logError(error, {
      ...additionalContext,
      category: 'api',
      action: `${method} ${endpoint}`,
      metadata: {
        endpoint,
        method,
        statusCode,
        ...additionalContext.metadata
      }
    });
  }

  // Log database errors
  async logDatabaseError(
    error: Error,
    operation: string,
    table?: string,
    additionalContext: Partial<ErrorContext> = {}
  ): Promise<void> {
    await this.logError(error, {
      ...additionalContext,
      category: 'database',
      action: operation,
      metadata: {
        operation,
        table,
        ...additionalContext.metadata
      }
    });
  }

  // Log frontend errors
  async logFrontendError(
    error: Error,
    component: string,
    action?: string,
    additionalContext: Partial<ErrorContext> = {}
  ): Promise<void> {
    await this.logError(error, {
      ...additionalContext,
      category: 'frontend',
      component,
      action,
      metadata: {
        component,
        action,
        ...additionalContext.metadata
      }
    });
  }

  // Log rate limit violations
  async logRateLimitViolation(
    identifier: string,
    limitType: string,
    additionalContext: Partial<ErrorContext> = {}
  ): Promise<void> {
    await this.logError(`Rate limit exceeded for ${limitType}`, {
      ...additionalContext,
      category: 'rate_limit',
      severity: 'medium',
      action: 'rate_limit_violation',
      metadata: {
        identifier,
        limitType,
        ...additionalContext.metadata
      }
    });
  }

  // Flush errors to database
  private async flushErrors(): Promise<void> {
    if (this.errorQueue.length === 0) return;

    const errorsToFlush = this.errorQueue.splice(0, this.batchSize);
    
    try {
      const { error } = await supabase
        .from('error_reports')
        .insert(errorsToFlush.map(error => ({
          id: error.id,
          message: error.message,
          stack: error.stack,
          context: error.context,
          resolved: error.resolved
        })));

      if (error) {
        console.error('Failed to flush errors to database:', error);
        // Re-add errors to queue for retry
        this.errorQueue.unshift(...errorsToFlush);
      }
    } catch (err) {
      console.error('Error flushing to database:', err);
      // Re-add errors to queue for retry
      this.errorQueue.unshift(...errorsToFlush);
    }
  }

  // Get error statistics
  async getErrorStats(timeframe: 'hour' | 'day' | 'week' = 'day'): Promise<{
    total: number;
    byCategory: Record<string, number>;
    bySeverity: Record<string, number>;
    recent: ErrorReport[];
  }> {
    const timeframes = {
      hour: 60 * 60 * 1000,
      day: 24 * 60 * 60 * 1000,
      week: 7 * 24 * 60 * 60 * 1000
    };

    const since = new Date(Date.now() - timeframes[timeframe]).toISOString();

    try {
      const { data, error } = await supabase
        .from('error_reports')
        .select('*')
        .gte('created_at', since)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const byCategory = data.reduce((acc, error) => {
        const category = error.context.category || 'unknown';
        acc[category] = (acc[category] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const bySeverity = data.reduce((acc, error) => {
        const severity = error.context.severity || 'medium';
        acc[severity] = (acc[severity] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      return {
        total: data.length,
        byCategory,
        bySeverity,
        recent: data.slice(0, 10)
      };
    } catch (error) {
      console.error('Failed to get error stats:', error);
      return {
        total: 0,
        byCategory: {},
        bySeverity: {},
        recent: []
      };
    }
  }

  // Mark error as resolved
  async resolveError(errorId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('error_reports')
        .update({ 
          resolved: true, 
          updated_at: new Date().toISOString() 
        })
        .eq('id', errorId);

      if (error) throw error;
    } catch (error) {
      console.error('Failed to resolve error:', error);
    }
  }

  private generateId(): string {
    return `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

// Create global error monitor instance
export const errorMonitor = new ErrorMonitor();

// Global error handler for unhandled errors
if (typeof window !== 'undefined') {
  window.addEventListener('error', (event) => {
    errorMonitor.logFrontendError(
      event.error || new Error(event.message),
      'global',
      'unhandled_error',
      {
        url: event.filename,
        metadata: {
          line: event.lineno,
          column: event.colno
        }
      }
    );
  });

  window.addEventListener('unhandledrejection', (event) => {
    errorMonitor.logFrontendError(
      new Error(event.reason?.toString() || 'Unhandled promise rejection'),
      'global',
      'unhandled_promise_rejection',
      {
        metadata: {
          reason: event.reason
        }
      }
    );
  });
}

// Note: React ErrorBoundary moved to separate component file
