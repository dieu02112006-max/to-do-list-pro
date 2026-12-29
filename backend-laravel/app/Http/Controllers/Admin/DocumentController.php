<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Document;
use App\Models\Workspace;
use Illuminate\Support\Facades\Storage;

class DocumentController extends Controller
{
    public function index()
    {
        $documents = Document::with(['workspace', 'uploader'])->orderBy('id')->paginate(10);

        $workspaces = Workspace::orderBy('name')->get(['id', 'name']);
        return view('admin.documents', compact('documents', 'workspaces'));
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'workspace_id' => ['required', 'integer', 'exists:workspaces,id'],
            'file' => ['required', 'file', 'max:10240', 'mimes:pdf,docx,xlsx,pptx,jpg,png,zip'],
        ]);
        $file = $request->file('file');
        Document::create([
            'workspace_id' => $data['workspace_id'], 'task_id' => null,
            'uploaded_by' => $request->user()->id, 'name' => $file->getClientOriginalName(),
            'path' => $file->store('documents', 'local'), 'size' => $file->getSize(),
        ]);
        return back()->with('success', 'Đã tải tài liệu lên.');
    }

    public function update(Request $request, Document $document)
    {
        $document->update($request->validate(['name' => ['required', 'string', 'max:255']]));
        return back()->with('success', 'Đã đổi tên tài liệu.');
    }

    public function download(Document $document)
    {
        abort_unless(Storage::disk('local')->exists($document->path), 404, 'Không tìm thấy tệp.');
        return Storage::disk('local')->download($document->path, $document->name);
    }

    public function destroy(Document $document)
    {
        Storage::disk('local')->delete($document->path);  // xóa file trên server
        $document->delete();                              // xóa dòng trong database
        return back();
    }
}
