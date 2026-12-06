@extends('errors.layout')
@section('code', '404')
@section('title', __('Page not found'))
@section('message', __('Sorry, the page you are looking for doesn’t exist or has been moved.'))
@section('visual')
    <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
        <g style="animation:err-float 3s ease-in-out infinite;transform-origin:60px 60px">
            <rect x="26" y="26" width="52" height="64" rx="8" stroke-opacity=".35"/>
            <path d="M38 44h28M38 58h20M38 72h24" stroke-opacity=".35"/>
        </g>
        <g style="animation:err-search 3.4s ease-in-out infinite;transform-origin:70px 70px">
            <circle cx="68" cy="62" r="20" fill="hsl(var(--card))"/>
            <path d="M83 77l16 16"/>
            <text x="68" y="70" text-anchor="middle" font-size="24" font-weight="800" fill="currentColor" stroke="none" style="animation:err-qmark 1.8s ease-in-out infinite">?</text>
        </g>
    </svg>
@endsection
