<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if(!Schema::hasTable('label_task'))
        {
            Schema::create('label_task', function (Blueprint $table) {
                $table->id();
                $table->foreignId('label_id');
                $table->foreignId('task_id');

                $table->foreign('label_id')->references('id')->on('labels')->onDelete('cascade');
                $table->foreign('task_id')->references('id')->on('tasks')->onDelete('cascade');
                $table->unique(['label_id', 'task_id']);
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('label_task');
    }
};
