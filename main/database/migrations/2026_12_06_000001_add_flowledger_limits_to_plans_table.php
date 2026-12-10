<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('plans')) {
            Schema::table('plans', function (Blueprint $table) {
                if (!Schema::hasColumn('plans', 'max_projects')) {
                    $table->integer('max_projects')->default(-1)->after('storage_limit'); // -1 = unlimited
                }
                if (!Schema::hasColumn('plans', 'max_tasks')) {
                    $table->integer('max_tasks')->default(-1)->after('max_projects');
                }
                if (!Schema::hasColumn('plans', 'max_clients')) {
                    $table->integer('max_clients')->default(-1)->after('max_tasks');
                }
                if (!Schema::hasColumn('plans', 'max_invoices')) {
                    $table->integer('max_invoices')->default(-1)->after('max_clients');
                }
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('plans')) {
            Schema::table('plans', function (Blueprint $table) {
                foreach (['max_projects', 'max_tasks', 'max_clients', 'max_invoices'] as $column) {
                    if (Schema::hasColumn('plans', $column)) {
                        $table->dropColumn($column);
                    }
                }
            });
        }
    }
};
