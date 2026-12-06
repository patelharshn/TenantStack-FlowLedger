@extends('errors.layout')
@section('code', '503')
@section('title', __('Under maintenance'))
@section('message', __('We are performing scheduled maintenance. We’ll be back online shortly, thank you for your patience.'))
@section('visual')
    <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
        <g style="animation:err-spin 8s linear infinite;transform-origin:56px 60px">
            <circle cx="56" cy="60" r="16" fill="hsl(var(--card))"/>
            <path d="M56 28v10M56 82v10M24 60h10M78 60h10M33 37l7 7M72 76l7 7M79 37l-7 7M40 76l-7 7"/>
        </g>
        <g style="animation:err-swing 2.4s ease-in-out infinite;transform-origin:92px 92px">
            <path d="M88 60l-4-4a8 8 0 0 1 11-11l-4 4 3 3 4-4a8 8 0 0 1-10 11z" fill="hsl(var(--card))"/>
            <path d="M88 62L66 92" stroke-width="7"/>
        </g>
    </svg>
@endsection
@section('extra')
    <div class="err-fade-up d3 mx-auto mt-8 h-1.5 w-48 overflow-hidden rounded-full bg-primary/15">
        <div class="err-bar-fill h-full w-2/5 rounded-full bg-primary" style="animation:err-bar 1.8s ease-in-out infinite"></div>
    </div>
@endsection
