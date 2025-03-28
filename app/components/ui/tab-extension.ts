import { Extension } from '@tiptap/core'

export const TabExtension = Extension.create({
    name: 'tab',

    addKeyboardShortcuts() {
        return {
            Tab: () => {
                // Insert 4 spaces at the current cursor position
                this.editor.commands.insertContent('    ')
                return true
            },
            'Shift-Tab': () => {
                // Get the current position
                const { from } = this.editor.state.selection
                // Get the text before the cursor
                const textBefore = this.editor.state.doc.textBetween(Math.max(0, from - 4), from)
                // If there are 4 spaces before the cursor, remove them
                if (textBefore === '    ') {
                    this.editor.commands.deleteRange({ from: from - 4, to: from })
                }
                return true
            },
        }
    },
}) 