"use client"

import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import { pink } from '@mui/material/colors'
import BulletList from '@tiptap/extension-bullet-list'
import Paragraph from '@tiptap/extension-paragraph'
import Document from '@tiptap/extension-document'
import Text from '@tiptap/extension-text'
import { TabExtension } from './tab-extension'

interface RichTextEditorProps {
    content: any
    onChange: (content: any) => void
    placeholder?: string
    editable?: boolean
}

function Button({ onClick, isActive, children, className }: { onClick: () => void, isActive: boolean | undefined, children: React.ReactNode, className?: string }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`p-4 ${isActive ? 'bg-pink-100 text-primary' : 'hover:bg-gray-100'} ${className}`}
        >
            {children}
        </button>
    )
}

export default function RichTextEditor({ content, onChange, placeholder = 'Start writing...', editable = true }: RichTextEditorProps) {
    const editor = useEditor({
        extensions: [
            // Document, Paragraph, Text
            StarterKit.configure({
                bulletList: {
                    keepMarks: true,
                    keepAttributes: false,
                },
                orderedList: {
                    keepMarks: true,
                    keepAttributes: false,
                },
            }),
            Placeholder.configure({
                placeholder,
            }),
            TabExtension,
        ],
        content: content,
        editable: editable,
        onUpdate: ({ editor }) => {
            onChange(editor.getJSON())
        },
        immediatelyRender: false
    })

    return (
        <div className="w-full h-full">
            <div className="border border-gray-300 rounded-lg shadow-sm focus:outline-none hover:shadow-md hover:border-primary focus:border-primary h-full">
                {editable && (
                    <div className="border-b border-gray-200 flex">
                        <Button
                            onClick={() => editor?.chain().focus().undo().run()}
                            isActive={false}
                            className="rounded-tl-lg"
                        >
                            Undo
                        </Button>
                        <Button
                            onClick={() => editor?.chain().focus().redo().run()}
                            isActive={false}
                        >
                            Redo
                        </Button>
                        <Button
                            onClick={() => editor?.chain().focus().toggleBold().run()}
                            isActive={editor?.isActive('bold')}
                            className="rounded-tl-lg"
                        >
                            Bold
                        </Button>
                        <Button
                            onClick={() => editor?.chain().focus().toggleItalic().run()}
                            isActive={editor?.isActive('italic')}
                        >
                            Italic
                        </Button>
                        <Button
                            onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}
                            isActive={editor?.isActive('heading', { level: 3 })}
                        >
                            H
                        </Button>
                        <Button
                            onClick={() => editor?.chain().focus().toggleBulletList().run()}
                            isActive={editor?.isActive('bulletList')}
                        >
                            Bullet List
                        </Button>
                        <Button
                            onClick={() => editor?.chain().focus().toggleOrderedList().run()}
                            isActive={editor?.isActive('orderedList')}
                        >
                            Numbered List
                        </Button>
                    </div>
                )}
                <div
                    className={`p-4 ${editable ? 'cursor-text' : ''}`}
                    onClick={() => editable && editor?.commands.focus()}
                >
                    <EditorContent
                        editor={editor}
                        className="leading-relaxed prose w-full [&_.ProseMirror]:outline-none [&_ul]:list-disc [&_ul]:ml-4 [&_ol]:list-decimal [&_ol]:ml-4 [&_h3]:text-lg [&_h3]:font-bold"
                    />
                </div>
            </div>
        </div>
    )
} 