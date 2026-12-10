<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Invoice extends Model
{
    use HasFactory;

    protected $fillable = [
        'number',
        'type',
        'client_id',
        'issue_date',
        'due_date',
        'status',
        'subtotal',
        'discount_type',
        'discount_value',
        'discount',
        'tax_total',
        'total',
        'paid_total',
        'notes',
        'terms',
        'payment_token',
        'recurring_id',
        'converted_from',
        'sent_at',
        'reminded_at',
        'creator_id',
        'created_by'
    ];

    protected $casts = [
        'issue_date' => 'date:Y-m-d',
        'due_date' => 'date:Y-m-d',
        'subtotal' => 'decimal:2',
        'discount_value' => 'decimal:2',
        'discount' => 'decimal:2',
        'tax_total' => 'decimal:2',
        'total' => 'decimal:2',
        'paid_total' => 'decimal:2',
        'sent_at' => 'datetime',
        'reminded_at' => 'datetime'
    ];

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(InvoiceItem::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(InvoicePayment::class);
    }

    public function recurring(): BelongsTo
    {
        return $this->belongsTo(RecurringInvoice::class, 'recurring_id');
    }

    public function convertedFrom(): BelongsTo
    {
        return $this->belongsTo(Invoice::class, 'converted_from');
    }

    public function getBalanceAttribute()
    {
        return round((float) $this->total - (float) $this->paid_total, 2);
    }

    public function isLocked(): bool
    {
        return $this->type === 'invoice'
            ? $this->status !== 'draft'
            : in_array($this->status, ['sent', 'accepted', 'declined', 'expired']);
    }
}
