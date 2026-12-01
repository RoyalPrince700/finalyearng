import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';

const Editor = ({ content, onChange, placeholder = "Start writing your project content..." }) => {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({
        placeholder,
      }),
    ],
    content,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class:
          'prose prose-sm sm:prose lg:prose-lg xl:prose-2xl dark:prose-invert font-serif mx-auto focus:outline-none min-h-[400px] p-4 text-neutral-900 dark:text-neutral-100',
      },
    },
  });

  if (!editor) {
    return null;
  }

  // TODO: Replace with React-Quill or TipTap with full rich text features
  // This is a basic placeholder implementation

  return (
    <div className="border border-neutral-300 dark:border-neutral-600 rounded-2xl overflow-hidden bg-white dark:bg-neutral-900">
      {/* Toolbar - Basic placeholder */}
      <div className="bg-neutral-50 dark:bg-neutral-800 border-b border-neutral-300 dark:border-neutral-600 p-2 flex space-x-2">
        <button
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`px-2 py-1 rounded text-sm ${editor.isActive('bold') ? 'bg-primary-100 dark:bg-neutral-700 text-primary-700 dark:text-neutral-100' : 'hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200'}`}
        >
          <strong>B</strong>
        </button>
        <button
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`px-2 py-1 rounded text-sm ${editor.isActive('italic') ? 'bg-primary-100 dark:bg-neutral-700 text-primary-700 dark:text-neutral-100' : 'hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200'}`}
        >
          <em>I</em>
        </button>
        <button
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          className={`px-2 py-1 rounded text-sm ${editor.isActive('heading', { level: 1 }) ? 'bg-primary-100 dark:bg-neutral-700 text-primary-700 dark:text-neutral-100' : 'hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200'}`}
        >
          H1
        </button>
        <button
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={`px-2 py-1 rounded text-sm ${editor.isActive('heading', { level: 2 }) ? 'bg-primary-100 dark:bg-neutral-700 text-primary-700 dark:text-neutral-100' : 'hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200'}`}
        >
          H2
        </button>
        <button
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`px-2 py-1 rounded text-sm ${editor.isActive('bulletList') ? 'bg-primary-100 dark:bg-neutral-700 text-primary-700 dark:text-neutral-100' : 'hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200'}`}
        >
          • List
        </button>
      </div>

      {/* Editor Content */}
      <EditorContent
        editor={editor}
        className="min-h-[400px] p-4 focus-within:outline-none"
      />

      {/* Word Count - Placeholder */}
      <div className="bg-neutral-50 dark:bg-neutral-800 border-t border-neutral-300 dark:border-neutral-600 px-4 py-2 text-sm text-neutral-600 dark:text-neutral-400">
        Words: {content ? content.replace(/<[^>]*>/g, '').split(/\s+/).filter(word => word.length > 0).length : 0}
      </div>
    </div>
  );
};

export default Editor;
