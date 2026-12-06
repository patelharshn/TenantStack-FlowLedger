@php
    // Site-wide SEO (managed by the super admin in Settings > SEO) and brand colour.
    $seo = [];
    $brandHsl = '18 93% 61%';
    try {
        if (file_exists(storage_path('installed'))) {
            $adminSettings = getAdminAllSetting(true);
            $seo = [
                'title' => $adminSettings['metaTitle'] ?? null,
                'description' => $adminSettings['metaDescription'] ?? null,
                'keywords' => $adminSettings['metaKeywords'] ?? null,
                'image' => $adminSettings['metaImage'] ?? null,
                'site' => $adminSettings['titleText'] ?? config('app.name'),
            ];
            $brandHsl = brandPrimaryHsl($adminSettings);
        }
    } catch (\Throwable $e) {
        $seo = [];
    }

    $seoImage = null;
    if (!empty($seo['image'])) {
        $seoImage = str_starts_with($seo['image'], 'http')
            ? $seo['image']
            : rtrim(getImageUrlPrefix(), '/') . '/' . ltrim($seo['image'], '/');
    }
    $seoTitle = $seo['title'] ?? null;
@endphp
<style>:root{--primary: {{ $brandHsl }};}</style>
@if(!empty($seoTitle))
    <meta name="title" content="{{ $seoTitle }}">
    <meta property="og:title" content="{{ $seoTitle }}">
    <meta name="twitter:title" content="{{ $seoTitle }}">
@endif
@if(!empty($seo['description']))
    <meta name="description" content="{{ $seo['description'] }}">
    <meta property="og:description" content="{{ $seo['description'] }}">
    <meta name="twitter:description" content="{{ $seo['description'] }}">
@endif
@if(!empty($seo['keywords']))
    <meta name="keywords" content="{{ $seo['keywords'] }}">
@endif
@if($seoImage)
    <meta property="og:image" content="{{ $seoImage }}">
    <meta name="twitter:image" content="{{ $seoImage }}">
@endif
<meta property="og:type" content="website">
<meta property="og:url" content="{{ url()->current() }}">
@if(!empty($seo['site']))
    <meta property="og:site_name" content="{{ $seo['site'] }}">
@endif
<meta name="twitter:card" content="{{ $seoImage ? 'summary_large_image' : 'summary' }}">
<link rel="canonical" href="{{ url()->current() }}">
