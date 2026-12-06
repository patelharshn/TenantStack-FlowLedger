@php
    // Works even when the database/app is down (503/500): every lookup is guarded.
    $brandHsl = '18 93% 61%';
    $siteName = config('app.name', 'Tenant Stack');
    try {
        if (file_exists(storage_path('installed'))) {
            $adminSettings = getAdminAllSetting(true);
            $brandHsl = brandPrimaryHsl($adminSettings);
            $siteName = $adminSettings['titleText'] ?? $siteName;
        }
    } catch (\Throwable $e) {
    }
@endphp
<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex">
    <title>@yield('code') - @yield('title') | {{ $siteName }}</title>
    @vite(['resources/css/app.css'])
    <style>
        :root{--primary: {{ $brandHsl }};}
        .err-stage{position:relative;width:11rem;height:11rem;margin:0 auto 1.5rem;color:hsl(var(--primary))}
        .err-stage svg{width:100%;height:100%;overflow:visible}
        .err-ring{position:absolute;inset:0;border-radius:9999px;background:hsl(var(--primary)/.12);animation:err-pulse 2.6s ease-out infinite}
        .err-ring.r2{animation-delay:1.3s}
        .err-fade-up{animation:err-up .7s cubic-bezier(.2,.8,.2,1) both}
        .err-fade-up.d1{animation-delay:.12s}.err-fade-up.d2{animation-delay:.24s}.err-fade-up.d3{animation-delay:.36s}
        .err-code{background-size:200% 100%;animation:err-shine 4s linear infinite}
        @keyframes err-up{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}
        @keyframes err-pulse{0%{transform:scale(.6);opacity:.9}100%{transform:scale(1.15);opacity:0}}
        @keyframes err-shine{0%{background-position:0 0}100%{background-position:200% 0}}
        @keyframes err-spin{to{transform:rotate(360deg)}}
        @keyframes err-spin-rev{to{transform:rotate(-360deg)}}
        @keyframes err-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
        @keyframes err-search{0%,100%{transform:translate(-14px,4px) rotate(-6deg)}50%{transform:translate(14px,-6px) rotate(6deg)}}
        @keyframes err-qmark{0%,100%{opacity:.25;transform:translateY(0)}50%{opacity:1;transform:translateY(-5px)}}
        @keyframes err-shackle{0%,55%,100%{transform:translateY(0) rotate(0)}62%{transform:translateY(-3px) rotate(-8deg)}70%{transform:translateY(-3px) rotate(8deg)}78%{transform:translateY(-3px) rotate(-6deg)}86%{transform:translateY(0) rotate(0)}}
        @keyframes err-shake{0%,60%,100%{transform:translateX(0)}66%{transform:translateX(-4px)}72%{transform:translateX(4px)}78%{transform:translateX(-3px)}84%{transform:translateX(3px)}}
        @keyframes err-flicker{0%,100%{opacity:1}8%{opacity:.35}12%{opacity:1}52%{opacity:1}56%{opacity:.25}60%{opacity:1}}
        @keyframes err-spark{0%{opacity:0;transform:translate(0,0) scale(.4)}30%{opacity:1}100%{opacity:0;transform:translate(var(--x),var(--y)) scale(1)}}
        @keyframes err-swing{0%,100%{transform:rotate(-28deg)}50%{transform:rotate(18deg)}}
        @keyframes err-bar{0%{transform:translateX(-110%)}100%{transform:translateX(260%)}}
        [dir="rtl"] .err-bar-fill{animation-name:err-bar-rtl}
        @keyframes err-bar-rtl{0%{transform:translateX(110%)}100%{transform:translateX(-260%)}}
        @media (prefers-reduced-motion: reduce){*{animation:none!important}}
    </style>
    <script>if (window.matchMedia('(prefers-color-scheme: dark)').matches) document.documentElement.classList.add('dark');</script>
</head>
<body class="min-h-screen bg-background font-sans text-foreground antialiased">
    <div class="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
        <div class="pointer-events-none absolute -top-32 start-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-primary/15 blur-3xl"></div>
        <div class="pointer-events-none absolute -bottom-32 end-0 h-80 w-80 rounded-full bg-primary/10 blur-3xl"></div>

        <main class="relative w-full max-w-lg text-center">
            <div class="err-stage err-fade-up">
                <span class="err-ring"></span><span class="err-ring r2"></span>
                @yield('visual')
            </div>

            <p class="err-code err-fade-up d1 bg-gradient-to-r from-primary via-primary/40 to-primary bg-clip-text text-7xl font-black tracking-tighter text-transparent sm:text-8xl">@yield('code')</p>
            <h1 class="err-fade-up d2 mt-3 text-xl font-semibold tracking-tight sm:text-2xl">@yield('title')</h1>
            <p class="err-fade-up d3 mx-auto mt-2 max-w-sm text-sm text-muted-foreground sm:text-base">@yield('message')</p>
            @yield('extra')
        </main>
    </div>
</body>
</html>
