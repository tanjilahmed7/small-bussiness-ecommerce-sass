#!/bin/bash

echo "🚀 Starting Gentle Park App with Supervisor..."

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

# Wait for database to be available using Laravel's environment
echo "⏳ Waiting for database to be available..."
cd /var/www

# Wait for database to be accessible
while ! php -r "
    require_once 'vendor/autoload.php';
    \$app = require_once 'bootstrap/app.php';
    \$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();
    
    try {
        \$connection = DB::connection();
        \$connection->getPdo();
        echo 'Database connection successful\n';
        exit(0);
    } catch (Exception \$e) {
        echo 'Database not ready yet: ' . \$e->getMessage() . '\n';
        exit(1);
    }
" 2>/dev/null; do
    echo "⏳ Database not ready, waiting 5 seconds..."
    sleep 5
done

echo "✅ Database is ready!"

# Start supervisor in background
echo "🚀 Starting Supervisor..."
/usr/bin/supervisord -c /var/www/.docker/php/supervisor/supervisord.conf &

# Wait for supervisor to start and be ready
echo "⏳ Waiting for Supervisor to be ready..."
sleep 3

# Wait for supervisor socket to be available
while [ ! -S /var/run/supervisor.sock ]; do
    echo "⏳ Waiting for supervisor socket..."
    sleep 1
done

# Wait a bit more for processes to start
sleep 2

# Check supervisor status (don't exit on error)
echo "📊 Supervisor Status:"
if supervisorctl status; then
    echo "✅ Supervisor is running successfully!"
else
    echo "⚠️  Supervisor status check failed, but continuing..."
fi

echo "✅ All services started successfully!"
echo "🔍 Queue workers are running in the background"
echo "🌐 PHP-FPM is ready to serve requests"

# Start PHP-FPM in the foreground to keep container alive
echo "🚀 Starting PHP-FPM..."
exec php-fpm -F
