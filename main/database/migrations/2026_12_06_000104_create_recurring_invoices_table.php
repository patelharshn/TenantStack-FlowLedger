<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if(!Schema::hasTable('recurring_invoices'))
        {
            Schema::create('recurring_invoices', function (Blueprint $table) {
                $table->id();
                $table->foreignId('client_id')->index();
                $table->json('template_data')->nullable();
                $table->enum('frequency', ['weekly', 'monthly', 'quarterly', 'yearly'])->default('monthly');
                $table->date('next_run_date');
                $table->date('end_date')->nullable();
                $table->boolean('auto_send')->default(false);
                $table->enum('status', ['active', 'paused', 'completed'])->default('active');
                $table->timestamp('last_run_at')->nullable();
                $table->foreignId('creator_id')->nullable()->index();
                $table->foreignId('created_by')->nullable()->index();
                $table->timestamps();

                $table->foreign('client_id')->references('id')->on('clients')->onDelete('cascade');
                $table->foreign('created_by')->references('id')->on('users')->onDelete('cascade');
                $table->index(['status', 'next_run_date']);
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('recurring_invoices');
    }
};
