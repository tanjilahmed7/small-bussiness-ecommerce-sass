#!/bin/sh
set -e

# Set permissions for Laravel directories
chown -R www-data:www-data /var/www/storage /var/www/bootstrap/cache
chmod -R 775 /var/www/storage /var/www/bootstrap/cache

# Create supervisor log directory
mkdir -p /var/log/supervisor
chown -R www-data:www-data /var/log/supervisor

# permissions for PHPMyAdmin
mkdir -p /sessions
chmod 777 /sessions

# Make queue manager script executable
chmod +x /var/www/.docker/php/scripts/queue-manager.sh

# Start supervisor in background
echo "🚀 Starting Supervisor..."
/usr/bin/supervisord -c /var/www/.docker/php/supervisor/supervisord.conf &

# Wait for supervisor to start
sleep 3

echo "✅ Supervisor started successfully!"

# Check status
echo "📊 Current Status:"
supervisorctl status

echo "🚀 Container ready! Starting PHP-FPM..."

# Keep the container running by starting PHP-FPM in the foreground
exec "$@"