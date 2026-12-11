import { useEffect } from "react";
import { useEditor, EditorContent, Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import Underline from "@tiptap/extension-underline";
import TextAlign from "@tiptap/extension-text-align";
import { Table } from "@tiptap/extension-table";
import TableRow from "@tiptap/extension-table-row";
import TableCell from "@tiptap/extension-table-cell";
import TableHeader from "@tiptap/extension-table-header";

// old posts were plain text, so wrap them in paragraphs
function toHtml(v: string) {
  if (!v) return "";
  if (v.trim().startsWith("<")) return v;
  return v
    .split(/\n{2,}/)
    .map((p) => `<p>${p.replace(/\n/g, "<br/>")}</p>`)
    .join("");
}

export function isEmptyHtml(html: string) {
  const hasImage = /<img\s/i.test(html);
  const text = html.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim();
  return !hasImage && text.length === 0;
}

type Props = {
  value: string;
  onChange: (html: string) => void;
  onUploadImage: (file: File) => Promise<string>; // returns image url
};

function Btn({ on, active, label }: { on: () => void; active?: boolean; label: string }) {
  return (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={on}
      className={
        "rounded-lg border px-2.5 py-1 text-xs font-semibold " +
        (active ? "border-brand-blue bg-brand-blue text-white" : "border-brand-line bg-white text-slate-700 hover:bg-brand-mist")
      }
    >
      {label}
    </button>
  );
}

function Toolbar({ editor, pickImage }: { editor: Editor; pickImage: () => void }) {
  function setLink() {
    const prev = editor.getAttributes("link").href || "";
    const url = window.prompt("Link URL (leave empty to remove)", prev);
    if (url === null) return;
    if (url === "") return void editor.chain().focus().unsetLink().run();
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  }

  return (
    <div className="flex flex-wrap gap-1.5 border-b border-brand-line p-2">
      <Btn label="B" active={editor.isActive("bold")} on={() => editor.chain().focus().toggleBold().run()} />
      <Btn label="I" active={editor.isActive("italic")} on={() => editor.chain().focus().toggleItalic().run()} />
      <Btn label="U" active={editor.isActive("underline")} on={() => editor.chain().focus().toggleUnderline().run()} />
      <Btn label="H2" active={editor.isActive("heading", { level: 2 })} on={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} />
      <Btn label="H3" active={editor.isActive("heading", { level: 3 })} on={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} />
      <Btn label="• List" active={editor.isActive("bulletList")} on={() => editor.chain().focus().toggleBulletList().run()} />
      <Btn label="1. List" active={editor.isActive("orderedList")} on={() => editor.chain().focus().toggleOrderedList().run()} />
      <Btn label="Quote" active={editor.isActive("blockquote")} on={() => editor.chain().focus().toggleBlockquote().run()} />
      <Btn label="Left" on={() => editor.chain().focus().setTextAlign("left").run()} />
      <Btn label="Center" on={() => editor.chain().focus().setTextAlign("center").run()} />
      <Btn label="Right" on={() => editor.chain().focus().setTextAlign("right").run()} />
      <Btn label="Link" active={editor.isActive("link")} on={setLink} />
      <Btn label="Image" on={pickImage} />
      <Btn label="Table" on={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()} />
      <Btn label="Undo" on={() => editor.chain().focus().undo().run()} />
      <Btn label="Redo" on={() => editor.chain().focus().redo().run()} />
    </div>
  );
}

export default function RichTextEditor({ value, onChange, onUploadImage }: Props) {
  async function uploadAndInsert(editor: Editor, file: File) {
    try {
      const url = await onUploadImage(file);
      editor.chain().focus().setImage({ src: url }).run();
    } catch {
      alert("Image upload failed");
    }
  }

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Link.configure({ openOnClick: false, HTMLAttributes: { rel: "noopener noreferrer", target: "_blank" } }),
      Image,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Table.configure({ resizable: false }),
      TableRow,
      TableHeader,
      TableCell,
    ],
    content: toHtml(value),
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
    editorProps: {
      attributes: { class: "prose prose-slate max-w-none min-h-[300px] p-4 focus:outline-none [&_a]:font-medium [&_a]:text-blue-700 [&_a]:underline [&_a]:underline-offset-2" },
      handlePaste(_view, event) {
        // pasted screenshots / copied image files -> upload to Cloudinary
        const files = Array.from(event.clipboardData?.files || []).filter((f) => f.type.startsWith("image/"));
        if (!files.length || !editor) return false;
        files.forEach((f) => uploadAndInsert(editor, f));
        return true;
      },
    },
  });

  // when you click Edit on another item, or Clear, load the new content
  useEffect(() => {
    if (!editor) return;
    if (value !== editor.getHTML() && toHtml(value) !== editor.getHTML()) {
      editor.commands.setContent(toHtml(value), false);
    }
  }, [value, editor]);

  if (!editor) return null;

  function pickImage() {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/jpeg,image/png,image/webp";
    input.onchange = () => {
      const f = input.files?.[0];
      if (f) uploadAndInsert(editor!, f);
    };
    input.click();
  }

  return (
    <div className="mt-1 overflow-hidden rounded-xl border border-brand-line bg-white">
      <Toolbar editor={editor} pickImage={pickImage} />
      <EditorContent editor={editor} />
    </div>
  );
}
