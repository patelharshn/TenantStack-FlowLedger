<?php



// Define the base directories to scan
$baseDirectories = [
    __DIR__ . '/resources/js/pages',
    __DIR__ . '/resources/js/components',
    __DIR__ . '/resources/js/layouts',
    __DIR__ . '/resources/views',
    __DIR__ . '/app'
];

$outputFile = __DIR__ . '/resources/lang/en.json';

// Initialize arrays to store translations
$translations = [];

// Load existing translations if the file exists
if (file_exists($outputFile)) {
    $existingContent = @file_get_contents($outputFile);
    if ($existingContent !== false) {
        $decoded = json_decode($existingContent, true);
        if (json_last_error() === JSON_ERROR_NONE) {
            $translations = $decoded;
        }
    }
}

// Function to recursively scan directories
function scanDirectory($dir, &$translations) {
    $realDir = realpath($dir);
    if (!$realDir || !is_dir($realDir)) {
        return;
    }
    
    $files = scandir($realDir);
    
    foreach ($files as $file) {
        if ($file === '.' || $file === '..') {
            continue;
        }
        
        $path = $realDir . '/' . $file;
        
        if (is_dir($path)) {
            scanDirectory($path, $translations);
        } else {
            $extension = pathinfo($path, PATHINFO_EXTENSION);
            $isBladeTemplate = str_ends_with($path, '.blade.php');
            if (in_array($extension, ['tsx', 'jsx', 'php']) || $isBladeTemplate) {
                extractTranslations($path, $translations);
            }
        }
    }
}

// Function to extract translations from a file
function extractTranslations($file, &$translations) {
    $content = @file_get_contents($file);
    if ($content === false) {
        return;
    }
    
    // Match t("...") and t('...') patterns
    preg_match_all('/(?<![a-zA-Z0-9_])t\(["\']([^"\']*)["\'\)]/', $content, $tMatches);
    
    // Match __("...") and __('...') patterns
    preg_match_all('/__\(["\']([^"\']*)["\'\)]/', $content, $underscoreMatches);
    
    // Combine all matches and add to translations
    $allMatches = array_merge($tMatches[1], $underscoreMatches[1]);
    foreach ($allMatches as $match) {
        $translations[$match] = $match;
    }
}

// Extract main translations
foreach ($baseDirectories as $directory) {
    scanDirectory($directory, $translations);
}

// Sort main translations alphabetically
ksort($translations);

// Create directory if it doesn't exist
$outputDir = dirname($outputFile);
if (!is_dir($outputDir)) {
    mkdir($outputDir, 0755, true);
}

// Write main translations file
file_put_contents($outputFile, json_encode($translations, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));

echo "Main translation extraction complete. Found " . count($translations) . " strings.\n";


echo "\nUsage: php extract-translations.php\n";
