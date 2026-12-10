<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>{{ $invoice->number }}</title>
    <style>
        body { font-family: DejaVu Sans, Arial, sans-serif; font-size: 12px; color: #1f2937; margin: 0; padding: 24px; }
        h1 { font-size: 22px; margin: 0 0 4px 0; text-transform: uppercase; }
        table { width: 100%; border-collapse: collapse; }
        .muted { color: #6b7280; }
        .items th { background: #f3f4f6; text-align: left; padding: 8px; border-bottom: 1px solid #e5e7eb; font-size: 11px; text-transform: uppercase; }
        .items td { padding: 8px; border-bottom: 1px solid #f3f4f6; vertical-align: top; }
        .right { text-align: right; }
        .totals td { padding: 4px 8px; }
        .totals .grand td { font-weight: bold; font-size: 14px; border-top: 2px solid #1f2937; }
        .badge { display: inline-block; padding: 2px 8px; border: 1px solid #9ca3af; border-radius: 10px; font-size: 10px; text-transform: uppercase; }
        .footer { margin-top: 32px; padding-top: 12px; border-top: 1px solid #e5e7eb; font-size: 10px; color: #6b7280; text-align: center; }
        @media print { .no-print { display: none; } }
    </style>
</head>
<body>
    @if(!empty($printable))
        <div class="no-print" style="margin-bottom:16px;">
            <button onclick="window.print()">{{ __('Print') }}</button>
        </div>
    @endif

    <table>
        <tr>
            <td style="width:60%; vertical-align:top;">
                <h1>{{ $invoice->type === 'quote' ? __('Quote') : __('Invoice') }}</h1>
                <div><strong>{{ $invoice->number }}</strong></div>
                <div><span class="badge">{{ __(ucfirst($invoice->status)) }}</span></div>
            </td>
            <td style="width:40%; vertical-align:top;" class="right">
                <div style="font-size:15px; font-weight:bold;">{{ $companyName }}</div>
                @if(!empty($companyAddress))
                    <div class="muted">{!! nl2br(e($companyAddress)) !!}</div>
                @endif
                @if(!empty($company?->email))
                    <div class="muted">{{ $company->email }}</div>
                @endif
            </td>
        </tr>
    </table>

    <table style="margin-top:24px;">
        <tr>
            <td style="width:55%; vertical-align:top;">
                <div class="muted">{{ __('Bill To') }}</div>
                <div><strong>{{ $invoice->client->name }}</strong></div>
                @if($invoice->client->company)<div>{{ $invoice->client->company }}</div>@endif
                @if($invoice->client->address)<div>{!! nl2br(e($invoice->client->address)) !!}</div>@endif
                @if($invoice->client->email)<div>{{ $invoice->client->email }}</div>@endif
                @if($invoice->client->tax_no)<div>{{ __('Tax No') }}: {{ $invoice->client->tax_no }}</div>@endif
            </td>
            <td style="width:45%; vertical-align:top;" class="right">
                <div><span class="muted">{{ __('Issue Date') }}:</span> {{ $invoice->issue_date->format('Y-m-d') }}</div>
                @if($invoice->due_date)
                    <div><span class="muted">{{ $invoice->type === 'quote' ? __('Valid Until') : __('Due Date') }}:</span> {{ $invoice->due_date->format('Y-m-d') }}</div>
                @endif
            </td>
        </tr>
    </table>

    <table class="items" style="margin-top:24px;">
        <thead>
            <tr>
                <th>{{ __('Description') }}</th>
                <th class="right">{{ __('Qty') }}</th>
                <th class="right">{{ __('Price') }}</th>
                <th class="right">{{ __('Tax') }}</th>
                <th class="right">{{ __('Total') }}</th>
            </tr>
        </thead>
        <tbody>
            @foreach($invoice->items as $line)
                <tr>
                    <td>{{ $line->description }}</td>
                    <td class="right">{{ rtrim(rtrim(number_format((float) $line->qty, 2, '.', ''), '0'), '.') }}</td>
                    <td class="right">{{ $money($line->price) }}</td>
                    <td class="right">{{ (float) $line->tax_rate }}%</td>
                    <td class="right">{{ $money($line->line_total) }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>

    <table class="totals" style="margin-top:16px; width:45%; margin-left:55%;">
        <tr><td>{{ __('Subtotal') }}</td><td class="right">{{ $money($invoice->subtotal) }}</td></tr>
        @if((float) $invoice->discount > 0)
            <tr><td>{{ __('Discount') }}</td><td class="right">-{{ $money($invoice->discount) }}</td></tr>
        @endif
        <tr><td>{{ __('Tax') }}</td><td class="right">{{ $money($invoice->tax_total) }}</td></tr>
        <tr class="grand"><td>{{ __('Total') }}</td><td class="right">{{ $money($invoice->total) }}</td></tr>
        @if($invoice->type === 'invoice')
            <tr><td>{{ __('Paid') }}</td><td class="right">{{ $money($invoice->paid_total) }}</td></tr>
            <tr><td><strong>{{ __('Balance Due') }}</strong></td><td class="right"><strong>{{ $money($invoice->balance) }}</strong></td></tr>
        @endif
    </table>

    @if($invoice->notes)
        <div style="margin-top:24px;"><div class="muted">{{ __('Notes') }}</div>{!! nl2br(e($invoice->notes)) !!}</div>
    @endif
    @if($invoice->terms)
        <div style="margin-top:16px;"><div class="muted">{{ __('Terms') }}</div>{!! nl2br(e($invoice->terms)) !!}</div>
    @endif

    @if(!empty($footer))
        <div class="footer">{!! nl2br(e($footer)) !!}</div>
    @endif

    @if(!empty($printable))
        <script>window.onload = function () { window.print(); };</script>
    @endif
</body>
</html>
