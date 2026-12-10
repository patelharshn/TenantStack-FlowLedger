<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class RecurringInvoice extends Model
{
    use HasFactory;

    protected $fillable = [
        'client_id',
        'template_data',
        'frequency',
        'next_run_date',
        'end_date',
        'auto_send',
        'status',
        'last_run_at',
        'creator_id',
        'created_by'
    ];

    protected $casts = [
        'template_data' => 'array',
        'next_run_date' => 'date:Y-m-d',
        'end_date' => 'date:Y-m-d',
        'auto_send' => 'boolean',
        'last_run_at' => 'datetime'
    ];

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    public function invoices(): HasMany
    {
        return $this->hasMany(Invoice::class, 'recurring_id');
    }
}
