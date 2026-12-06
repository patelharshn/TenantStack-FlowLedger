@extends('errors.layout')
@section('code', '500')
@section('title', __('Something went wrong'))
@section('message', __('An unexpected error occurred on our side. Please try again in a moment.'))
@section('visual')
    <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
        <g style="animation:err-flicker 3.4s linear infinite">
            <g style="animation:err-spin 6s linear infinite;transform-origin:52px 64px">
                <circle cx="52" cy="64" r="12" fill="hsl(var(--card))"/>
                <path d="M52 34v8M52 86v8M22 64h8M74 64h8M31 43l6 6M67 79l6 6M73 43l-6 6M37 79l-6 6"/>
            </g>
            <g style="animation:err-spin-rev 4s linear infinite;transform-origin:88px 36px" stroke-opacity=".6">
                <circle cx="88" cy="36" r="7" fill="hsl(var(--card))"/>
                <path d="M88 20v5M88 47v5M72 36h5M99 36h5"/>
            </g>
        </g>
        <path d="M96 92l-8 14 10-4 4 12" stroke-width="4" style="animation:err-flicker 1.7s linear infinite"/>
        <g stroke-width="4">
            <path d="M20 30l-4-4" style="--x:-8px;--y:-8px;animation:err-spark 1.8s ease-out infinite"/>
            <path d="M30 22v-6" style="--x:0;--y:-10px;animation:err-spark 1.8s ease-out .6s infinite"/>
            <path d="M12 44h-6" style="--x:-10px;--y:0;animation:err-spark 1.8s ease-out 1.1s infinite"/>
        </g>
    </svg>
@endsection
