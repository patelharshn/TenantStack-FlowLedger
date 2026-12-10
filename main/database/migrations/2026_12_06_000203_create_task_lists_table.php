<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if(!Schema::hasTable('task_lists'))
        {
            Schema::create('task_lists', function (Blueprint $table) {
                $table->id();
                $table->foreignId('project_id');
                $table->string('name');
                $table->unsignedInteger('position')->default(0);
                $table->boolean('is_done')->default(false);
                $table->foreignId('creator_id')->nullable()->index();
                $table->foreignId('created_by')->nullable()->index();
                $table->timestamps();

                $table->foreign('project_id')->references('id')->on('projects')->onDelete('cascade');
                $table->foreign('creator_id')->references('id')->on('users')->onDelete('set null');
                $table->foreign('created_by')->references('id')->on('users')->onDelete('cascade');
                $table->index(['project_id', 'position']);
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('task_lists');
    }
};
