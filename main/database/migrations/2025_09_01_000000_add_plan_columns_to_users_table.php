<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            if (!Schema::hasColumn('users', 'active_plan')) {
                $table->integer('active_plan')->nullable();
            }
            if (!Schema::hasColumn('users', 'plan_expire_date')) {
                $table->date('plan_expire_date')->nullable();
            }
            if (!Schema::hasColumn('users', 'is_trial_done')) {
                $table->integer('is_trial_done')->default(0);
            }
            if (!Schema::hasColumn('users', 'total_user')) {
                $table->integer('total_user')->default(0);
            }
            if (!Schema::hasColumn('users', 'storage_limit')) {
                $table->float('storage_limit', 15, 2)->default(0.00);
            }
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            foreach (['active_plan', 'plan_expire_date', 'is_trial_done', 'total_user', 'storage_limit'] as $column) {
                if (Schema::hasColumn('users', $column)) {
                    $table->dropColumn($column);
                }
            }
        });
    }
};
