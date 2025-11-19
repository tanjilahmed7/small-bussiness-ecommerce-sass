<?php
/**
 * phpMyAdmin configuration file
 */

$i = 1;

// Server configuration
$cfg['Servers'][$i]['host'] = 'db';
$cfg['Servers'][$i]['port'] = '3306';
$cfg['Servers'][$i]['auth_type'] = 'cookie'; // Require login instead of auto-login
$cfg['Servers'][$i]['AllowNoPassword'] = false; // Disallow empty passwords
$cfg['Servers'][$i]['AllowRoot'] = true; // Allow root login (but requires password)

// phpMyAdmin configuration storage (optional - enables advanced features)
$cfg['Servers'][$i]['controluser'] = 'pma';
$cfg['Servers'][$i]['controlpass'] = '1wBVHwlCLDnYy9ovNqmLmyWv2YUWX4Xg';
$cfg['Servers'][$i]['pmadb'] = 'phpmyadmin';
$cfg['Servers'][$i]['bookmarktable'] = 'pma__bookmark';
$cfg['Servers'][$i]['relation'] = 'pma__relation';
$cfg['Servers'][$i]['table_info'] = 'pma__table_info';
$cfg['Servers'][$i]['table_coords'] = 'pma__table_coords';
$cfg['Servers'][$i]['pdf_pages'] = 'pma__pdf_pages';
$cfg['Servers'][$i]['column_info'] = 'pma__column_info';
$cfg['Servers'][$i]['history'] = 'pma__history';
$cfg['Servers'][$i]['table_uiprefs'] = 'pma__table_uiprefs';
$cfg['Servers'][$i]['tracking'] = 'pma__tracking';
$cfg['Servers'][$i]['userconfig'] = 'pma__userconfig';
$cfg['Servers'][$i]['recent'] = 'pma__recent';
$cfg['Servers'][$i]['favorite'] = 'pma__favorite';
$cfg['Servers'][$i]['users'] = 'pma__users';
$cfg['Servers'][$i]['usergroups'] = 'pma__usergroups';
$cfg['Servers'][$i]['navigationhiding'] = 'pma__navigationhiding';
$cfg['Servers'][$i]['savedsearches'] = 'pma__savedsearches';
$cfg['Servers'][$i]['central_columns'] = 'pma__central_columns';
$cfg['Servers'][$i]['designer_settings'] = 'pma__designer_settings';
$cfg['Servers'][$i]['export_templates'] = 'pma__export_templates';

// Upload settings
$cfg['UploadDir'] = '';
$cfg['SaveDir'] = '';
$cfg['MaxSizeForInputField'] = 100 * 1024 * 1024; // 100MB
$cfg['MemoryLimit'] = '512M';

// Security settings - Blowfish secret (exactly 32 characters)
$cfg['blowfish_secret'] = 'gentlepark2025phpMyAdminSecret32';

// Interface settings
$cfg['DefaultLang'] = 'en';
$cfg['ServerDefault'] = 1;
$cfg['ThemeDefault'] = 'pmahomme';

// Error reporting
$cfg['Error_Handler']['display'] = false;
$cfg['Error_Handler']['log'] = true;

// Session settings
ini_set('session.cookie_httponly', 1);
ini_set('session.use_strict_mode', 1);
ini_set('session.cookie_secure', 0); // Allow cookies over HTTP (set to 1 for HTTPS only)
ini_set('session.cookie_samesite', 'Lax');

// Force upload limits - these should override any system settings
ini_set('upload_max_filesize', '100M');
ini_set('post_max_size', '100M');
ini_set('memory_limit', '512M');
ini_set('max_execution_time', 600);
ini_set('max_input_time', 600);

// Additional phpMyAdmin specific settings
$cfg['ExecTimeLimit'] = 600;
$cfg['MemoryLimit'] = '512M';
?>
