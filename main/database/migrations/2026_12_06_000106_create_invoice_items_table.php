<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if(!Schema::hasTable('invoice_items'))
        {
            Schema::create('invoice_items', function (Blueprint $table) {
                $table->id();
                $table->foreignId('invoice_id')->index();
                $table->foreignId('item_id')->nullable()->index();
                $table->string('description');
                $table->decimal('qty', 12, 2)->default(1);
                $table->decimal('price', 15, 2)->default(0);
                $table->foreignId('tax_id')->nullable()->index();
                $table->decimal('tax_rate', 8, 2)->default(0);
                $table->decimal('line_total', 15, 2)->default(0);
                $table->timestamps();

                $table->foreign('invoice_id')->references('id')->on('invoices')->onDelete('cascade');
                $table->foreign('item_id')->references('id')->on('items')->onDelete('set null');
                $table->foreign('tax_id')->references('id')->on('taxes')->onDelete('set null');
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('invoice_items');
    }
};
