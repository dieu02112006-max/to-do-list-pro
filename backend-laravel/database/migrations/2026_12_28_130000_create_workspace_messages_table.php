<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasColumn('comments', 'workspace_id')) {
            return;
        }
        if (!Schema::hasTable('workspace_messages')) {
            Schema::create('workspace_messages', function (Blueprint $table) {
                $table->id();
                $table->foreignId('workspace_id')->constrained('workspaces')->cascadeOnDelete();
                $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
                $table->text('content');
                $table->timestamps();
                $table->index(['workspace_id', 'id']);
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('workspace_messages');
    }
};
