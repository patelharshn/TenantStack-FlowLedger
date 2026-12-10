<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if(!Schema::hasTable('invoices'))
        {
            Schema::create('invoices', function (Blueprint $table) {
                $table->id();
                $table->string('number');
                $table->enum('type', ['invoice', 'quote'])->default('invoice');
                $table->foreignId('client_id')->index();
                $table->date('issue_date');
                $table->date('due_date')->nullable();
                $table->string('status', 20)->default('draft');
                $table->decimal('subtotal', 15, 2)->default(0);
                $table->enum('discount_type', ['fixed', 'percent'])->default('fixed');
                $table->decimal('discount_value', 15, 2)->default(0);
                $table->decimal('discount', 15, 2)->default(0);
                $table->decimal('tax_total', 15, 2)->default(0);
                $table->decimal('total', 15, 2)->default(0);
                $table->decimal('paid_total', 15, 2)->default(0);
                $table->text('notes')->nullable();
                $table->text('terms')->nullable();
                $table->uuid('payment_token')->unique();
                $table->foreignId('recurring_id')->nullable()->index();
                $table->foreignId('converted_from')->nullable()->index();
                $table->timestamp('sent_at')->nullable();
                $table->timestamp('reminded_at')->nullable();
                $table->foreignId('creator_id')->nullable()->index();
                $table->foreignId('created_by')->nullable()->index();
                $table->timestamps();

                $table->foreign('client_id')->references('id')->on('clients')->onDelete('restrict');
                $table->foreign('recurring_id')->references('id')->on('recurring_invoices')->onDelete('set null');
                $table->foreign('converted_from')->references('id')->on('invoices')->onDelete('set null');
                $table->foreign('created_by')->references('id')->on('users')->onDelete('cascade');
                $table->unique(['created_by', 'number']);
                $table->index(['type', 'status']);
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('invoices');
    }
};
