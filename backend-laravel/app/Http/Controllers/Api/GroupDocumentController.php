<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Document;
use App\Models\Workspace;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class GroupDocumentController extends Controller
{
    public function index(Request $request, Workspace $workspace)
    {
        $this->member($request, $workspace);
        return $workspace->documents()->with('uploader:id,name,email')->get();
    }

    public function store(Request $request, Workspace $workspace)
    {
        $this->member($request, $workspace);
        $request->validate(['file' => ['required', 'file', 'max:10240', 'mimes:pdf,docx,xlsx,pptx,jpg,png,zip'],
            'task_id' => ['nullable', 'integer']]);
        if ($request->filled('task_id')) {
            abort_unless($workspace->tasks()->whereKey($request->integer('task_id'))->exists(), 422, 'Việc không thuộc nhóm.');
        }
        $file = $request->file('file');
        $path = $file->store('documents', 'local');
        $document = $workspace->documents()->create([
            'task_id' => $request->input('task_id'), 'uploaded_by' => $request->user()->id,
            'name' => $file->getClientOriginalName(), 'path' => $path, 'size' => $file->getSize(),
        ]);
        return response()->json($document->load('uploader:id,name,email'), 201);
    }

    public function personalIndex(Request $request)
    {
        $workspace = Workspace::where('owner_id', $request->user()->id)->where('is_personal', true)->first();
        return $workspace ? $workspace->documents()->with('uploader:id,name,email')->latest('id')->get() : [];
    }

    public function personalStore(Request $request)
    {
        $request->validate(['file' => ['required', 'file', 'max:10240', 'mimes:pdf,docx,xlsx,pptx,jpg,png,zip']]);
        $workspace = Workspace::firstOrCreate(
            ['owner_id' => $request->user()->id, 'is_personal' => true],
            ['name' => 'Cá nhân']
        );
        $file = $request->file('file');
        $path = $file->store('documents', 'local');
        $document = $workspace->documents()->create([
            'task_id' => null, 'uploaded_by' => $request->user()->id,
            'name' => $file->getClientOriginalName(), 'path' => $path, 'size' => $file->getSize(),
        ]);
        return response()->json($document, 201);
    }

    public function download(Request $request, Document $document)
    {
        $this->documentAccess($request, $document->workspace);
        abort_unless(Storage::disk('local')->exists($document->path), 404, 'Không tìm thấy tệp trên máy chủ.');
        return Storage::disk('local')->download($document->path, $document->name);
    }

    public function destroy(Request $request, Document $document)
    {
        $this->documentAccess($request, $document->workspace);
        abort_unless(in_array($request->user()->id, [$document->workspace->owner_id, $document->uploaded_by]), 403);
        $path = $document->path;
        $document->delete();
        Storage::disk('local')->delete($path);
        return response()->noContent();
    }

    private function member(Request $request, Workspace $workspace): void
    {
        abort_unless(!$workspace->is_personal && $workspace->members()->where('users.id', $request->user()->id)->exists(), 403);
    }

    private function documentAccess(Request $request, Workspace $workspace): void
    {
        if ($workspace->is_personal) {
            abort_unless($workspace->owner_id == $request->user()->id, 403);
            return;
        }
        $this->member($request, $workspace);
    }
}
