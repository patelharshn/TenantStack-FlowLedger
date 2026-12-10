<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if(!Schema::hasTable('invoice_payments'))
        {
            Schema::create('invoice_payments', function (Blueprint $table) {
                $table->id();
                $table->foreignId('invoice_id')->index();
                $table->enum('method', ['cash', 'bank', 'stripe', 'paypal', 'manual'])->default('manual');
                $table->decimal('amount', 15, 2);
                $table->dateTime('paid_at')->nullable();
                $table->string('reference')->nullable();
                $table->string('transaction_id')->nullable()->index();
                $table->enum('status', ['pending', 'completed', 'failed'])->default('completed');
                $table->foreignId('creator_id')->nullable()->index();
                $table->foreignId('created_by')->nullable()->index();
                $table->timestamps();

                $table->foreign('invoice_id')->references('id')->on('invoices')->onDelete('cascade');
                $table->foreign('created_by')->references('id')->on('users')->onDelete('cascade');
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('invoice_payments');
    }
};
