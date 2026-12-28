<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Document;
use Illuminate\Support\Facades\Storage;

class DocumentController extends Controller
{
    public function index()
    {
        $documents = Document::with(['workspace', 'uploader'])->orderBy('id')->paginate(10);

        return view('admin.documents', ['documents' => $documents]);
    }

    public function destroy(Document $document)
    {
        Storage::disk('local')->delete($document->path);  // xóa file trên server
        $document->delete();                              // xóa dòng trong database
        return back();
    }
}
