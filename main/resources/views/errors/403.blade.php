@extends('errors.layout')
@section('code', '403')
@section('title', __('Access denied'))
@section('message', __('You don’t have permission to access this page. Contact your administrator if you think this is a mistake.'))
@section('visual')
    <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
        <g style="animation:err-shake 3.2s ease-in-out infinite;transform-origin:60px 70px">
            <path d="M42 54V40a18 18 0 0 1 36 0v14" style="animation:err-shackle 3.2s ease-in-out infinite;transform-origin:78px 54px"/>
            <rect x="30" y="54" width="60" height="44" rx="10" fill="hsl(var(--card))"/>
            <circle cx="60" cy="74" r="5" fill="currentColor"/>
            <path d="M60 78v10"/>
        </g>
    </svg>
@endsection
