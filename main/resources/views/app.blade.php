<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', $page['props']['auth']['lang'] ?? substr(app()->getLocale(), 0, 2)) }}" >
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="csrf-token" content="{{ csrf_token() }}">

        <title inertia>{{ config('app.name', 'Tenant Stack') }}</title>

        <!-- Fonts -->
        <link rel="preconnect" href="https://fonts.bunny.net">
        <link href="https://fonts.bunny.net/css?family=figtree:400,500,600&display=swap" rel="stylesheet" />

        <!-- Scripts -->
        @routes
        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx'])
        @include('partials.seo')
        @inertiaHead
    </head>
    <body class="font-sans antialiased">
        @inertia
        <style>
            #app-loader{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:1rem;background:hsl(var(--muted) / .5)}
            #app-loader .loader-card{display:flex;flex-direction:column;align-items:center;text-align:center;background:hsl(var(--card));color:hsl(var(--card-foreground));border:1px solid hsl(var(--border));border-radius:1rem;padding:2rem 2.25rem;box-shadow:0 1px 2px rgb(0 0 0 / .05)}
            #app-loader .sk-folding-cube{width:2.25rem;height:2.25rem}
            #app-loader h3{margin:1rem 0 0;font-size:.875rem;font-weight:600;color:hsl(var(--foreground))}
            #app-loader p{margin:.25rem 0 0;font-size:.75rem;color:hsl(var(--muted-foreground))}
        </style>
        <div id="app-loader">
            <div class="loader-card">
                <div class="sk-folding-cube" role="status" aria-label="{{ __('Loading...') }}">
                    <div class="sk-cube1 sk-cube"></div>
                    <div class="sk-cube2 sk-cube"></div>
                    <div class="sk-cube4 sk-cube"></div>
                    <div class="sk-cube3 sk-cube"></div>
                </div>
                <h3>{{ __('Loading...') }}</h3>
                <p>{{ __('Please wait while we prepare your webapp...') }}</p>
            </div>
        </div>
        <script>
            document.addEventListener('DOMContentLoaded',()=>{
                const loader=document.getElementById('app-loader');
                const checkApp=()=>{
                    if(document.querySelector('#app').children.length>0){
                        if(loader)loader.remove();
                    }else{
                        setTimeout(checkApp,50);
                    }
                };
                checkApp();
            });
        </script>
    </body>
</html>
