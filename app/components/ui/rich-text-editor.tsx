'use client'

import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import { Extension, JSONContent } from '@tiptap/core'
import UndoRoundedIcon from '@mui/icons-material/UndoRounded';
import RedoRoundedIcon from '@mui/icons-material/RedoRounded';
import FormatBoldIcon from '@mui/icons-material/FormatBold';
import FormatItalicIcon from '@mui/icons-material/FormatItalic';
import TitleIcon from '@mui/icons-material/Title';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import FormatListNumberedIcon from '@mui/icons-material/FormatListNumbered';

export default function RichTextEditor({
    content,
    onChange,
    placeholder,
    editable = true,
    ariaLabel,
}: {
    content: JSONContent,
    onChange?: (content: JSONContent) => void,
    placeholder?: string,
    editable?: boolean,
    ariaLabel?: string,
}) {
    const editor = useEditor({
        extensions: [
            StarterKit.configure({
            }),
            Placeholder.configure({
                placeholder,
            }),
            TabExtension,
        ],
        content: content,
        editable: editable,
        onUpdate: ({ editor }) => {
            onChange && onChange(editor.getJSON())
        },
        immediatelyRender: false
    })

    return (
        <div className="w-full h-full">
            {/* <div className='border rounded shadow hover:shadow-hover hover:border-primary focus:border-primary'> */}
            {editable && (
                <div
                    className='w-full grid grid-cols-4 md:grid-cols-7 rounded-t border-b border-gray-200 overflow-hidden'
                    aria-label='Toolbar za formatiranje teksta'
                >
                    <Button
                        onClick={() => editor?.chain().focus().toggleBold().run()}
                        isActive={editor?.isActive('bold')}
                        aria-label='Bold'
                        aria-pressed={editor?.isActive('bold')}
                    >
                        <FormatBoldIcon fontSize='small' />
                    </Button>
                    <Button
                        onClick={() => editor?.chain().focus().toggleItalic().run()}
                        isActive={editor?.isActive('italic')}
                        aria-label='Italic'
                        aria-pressed={editor?.isActive('italic')}
                    >
                        <FormatItalicIcon fontSize='small' />
                    </Button>
                    <Button
                        onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}
                        isActive={editor?.isActive('heading', { level: 3 })}
                        aria-label='Heading'
                        aria-pressed={editor?.isActive('heading', { level: 3 })}
                    >
                        <TitleIcon fontSize='small' />
                    </Button>
                    <Button
                        onClick={() => editor?.chain().focus().toggleBulletList().run()}
                        isActive={editor?.isActive('bulletList')}
                        aria-label='Bullet List'
                        aria-pressed={editor?.isActive('bulletList')}
                    >
                        <FormatListBulletedIcon fontSize='small' />
                    </Button>
                    <Button
                        onClick={() => editor?.chain().focus().toggleOrderedList().run()}
                        isActive={editor?.isActive('orderedList')}
                        aria-label='Numbered List'
                        aria-pressed={editor?.isActive('orderedList')}
                    >
                        <FormatListNumberedIcon fontSize='small' />
                    </Button>
                    <Button
                        onClick={() => editor?.chain().focus().undo().run()}
                        isActive={false}
                        aria-label='Undo'
                    >
                        <UndoRoundedIcon fontSize='small' />
                    </Button>
                    <Button
                        onClick={() => editor?.chain().focus().redo().run()}
                        isActive={false}
                        aria-label='Redo'
                    >
                        <RedoRoundedIcon fontSize='small' />
                    </Button>
                </div>
            )}
            <div
                onClick={() => editable && editor?.commands.focus()}
                role={editable ? 'textbox' : 'region'}
                aria-multiline='true'
                aria-readonly={!editable}
                aria-label={ariaLabel}
            >
                <EditorContent
                    editor={editor}
                    className="-my-1.5 leading-relaxed prose w-full [&_.ProseMirror]:outline-none [&_ul]:list-disc [&_ul]:ml-4 [&_ol]:list-decimal [&_ol]:ml-4 [&_h3]:text-lg [&_h3]:font-bold"
                />
            </div>
            {/* </div> */}
        </div>
    )
}

const TabExtension = Extension.create({
    name: 'tab',

    addKeyboardShortcuts() {
        return {
            Tab: () => {
                this.editor.commands.insertContent('    ')
                return true
            },
            'Shift-Tab': () => {
                const { from } = this.editor.state.selection
                const textBefore = this.editor.state.doc.textBetween(Math.max(0, from - 4), from)
                if (textBefore === '    ') {
                    this.editor.commands.deleteRange({ from: from - 4, to: from })
                }
                return true
            },
        }
    },
})

function Button({ onClick, isActive, children }: { onClick: () => void, isActive: boolean | undefined, children: React.ReactNode }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`p-3 ${isActive ? 'bg-pink-100 text-primary' : 'hover:bg-secondary'}`}
        >
            {children}
        </button>
    )
}