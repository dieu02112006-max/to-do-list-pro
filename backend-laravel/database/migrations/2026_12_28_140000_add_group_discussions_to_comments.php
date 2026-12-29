<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasColumn('comments', 'workspace_id')) {
            $this->setTaskNullable(true);
            Schema::table('comments', function (Blueprint $table) {
                $table->foreignId('workspace_id')->nullable()->constrained('workspaces')->cascadeOnDelete();
                $table->index(['workspace_id', 'id']);
            });
        }
        if (Schema::hasTable('workspace_messages')) {
            DB::transaction(function () {
                DB::table('comments')->insertUsing(
                    ['task_id', 'workspace_id', 'user_id', 'content', 'created_at', 'updated_at'],
                    DB::table('workspace_messages')->selectRaw('NULL, workspace_id, user_id, content, created_at, updated_at')
                );
            });
            Schema::drop('workspace_messages');
        }
    }

    public function down(): void
    {
        if (!Schema::hasColumn('comments', 'workspace_id')) {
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
        DB::transaction(function () {
            DB::table('workspace_messages')->insertUsing(
                ['workspace_id', 'user_id', 'content', 'created_at', 'updated_at'],
                DB::table('comments')->whereNull('task_id')->whereNotNull('workspace_id')
                    ->select(['workspace_id', 'user_id', 'content', 'created_at', 'updated_at'])
            );
            DB::table('comments')->whereNull('task_id')->whereNotNull('workspace_id')->delete();
        });
        Schema::table('comments', function (Blueprint $table) {
            $table->dropForeign(['workspace_id']);
            $table->dropIndex(['workspace_id', 'id']);
            $table->dropColumn('workspace_id');
        });
        $this->setTaskNullable(false);
    }

    private function setTaskNullable(bool $nullable): void
    {
        $key = collect(Schema::getForeignKeys('comments'))
            ->first(fn ($foreign) => $foreign['columns'] === ['task_id']);
        if ($key) {
            Schema::table('comments', function (Blueprint $table) use ($key) {
                $table->dropForeign($key['name']);
            });
        }
        Schema::table('comments', function (Blueprint $table) use ($nullable) {
            $table->unsignedBigInteger('task_id')->nullable($nullable)->change();
        });
        Schema::table('comments', function (Blueprint $table) use ($key) {
            $table->foreign('task_id', $key['name'] ?? 'comments_task_id_foreign')
                ->references('id')->on('tasks')->cascadeOnDelete();
        });
    }
};
