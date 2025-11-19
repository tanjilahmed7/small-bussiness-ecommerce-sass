#!/bin/bash

# Laravel Queue Manager Script
# Usage: ./queue-manager.sh [start|stop|restart|status|logs]

QUEUE_WORKER="laravel-queue-worker"
SCHEDULER="laravel-scheduler"

case "$1" in
    start)
        echo "Starting Laravel queue workers and scheduler..."
        supervisorctl start $QUEUE_WORKER
        supervisorctl start $SCHEDULER
        echo "✅ Queue workers and scheduler started"
        ;;
    stop)
        echo "Stopping Laravel queue workers and scheduler..."
        supervisorctl stop $QUEUE_WORKER
        supervisorctl stop $SCHEDULER
        echo "✅ Queue workers and scheduler stopped"
        ;;
    restart)
        echo "Restarting Laravel queue workers and scheduler..."
        supervisorctl restart $QUEUE_WORKER
        supervisorctl restart $SCHEDULER
        echo "✅ Queue workers and scheduler restarted"
        ;;
    status)
        echo "📊 Supervisor Status:"
        supervisorctl status
        ;;
    logs)
        echo "📋 Queue Worker Logs:"
        tail -f /var/log/supervisor/queue-worker.log
        ;;
    scheduler-logs)
        echo "📋 Scheduler Logs:"
        tail -f /var/log/supervisor/scheduler.log
        ;;
    supervisor-logs)
        echo "📋 Supervisor Logs:"
        tail -f /var/log/supervisor/supervisord.log
        ;;
    queue-restart)
        echo "🔄 Restarting Laravel queues..."
        php /var/www/artisan queue:restart
        echo "✅ Laravel queues restarted"
        ;;
    clear-queues)
        echo "🧹 Clearing all queues..."
        php /var/www/artisan queue:clear --all
        echo "✅ All queues cleared"
        ;;
    failed-jobs)
        echo "❌ Failed Jobs:"
        php /var/www/artisan queue:failed
        ;;
    retry-failed)
        echo "🔄 Retrying failed jobs..."
        php /var/www/artisan queue:retry all
        echo "✅ Failed jobs retried"
        ;;
    *)
        echo "Usage: $0 {start|stop|restart|status|logs|scheduler-logs|supervisor-logs|queue-restart|clear-queues|failed-jobs|retry-failed}"
        echo ""
        echo "Commands:"
        echo "  start           - Start queue workers and scheduler"
        echo "  stop            - Stop queue workers and scheduler"
        echo "  restart         - Restart queue workers and scheduler"
        echo "  status          - Show supervisor status"
        echo "  logs            - Show queue worker logs (follow)"
        echo "  scheduler-logs  - Show scheduler logs (follow)"
        echo "  supervisor-logs - Show supervisor logs (follow)"
        echo "  queue-restart   - Restart Laravel queues"
        echo "  clear-queues    - Clear all queues"
        echo "  failed-jobs     - Show failed jobs"
        echo "  retry-failed    - Retry all failed jobs"
        exit 1
        ;;
esac
