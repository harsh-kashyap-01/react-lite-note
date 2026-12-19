
import { useEffect, useRef, useState } from 'react';
import './NoteEditor.css';

function NoteEditor({
    note,
    onSave,
    onDelete,
    onClose,
    categories = ['Personal', 'Work', 'Ideas']
}) {
    const [title, setTitle] = useState(note?.title || '');
    const [content, setContent] = useState(note?.content || '');
    const [category, setCategory] = useState(
        note?.category || categories[0] || 'Personal'
    );
    const [favorite, setFavorite] = useState(note?.favorite || false);

    const editorRef = useRef(null);

    useEffect(() => {
        setTitle(note?.title || '');
        setContent(note?.content || '');
        setCategory(note?.category || categories[0] || 'Personal');
        setFavorite(note?.favorite || false);
    }, [note, categories]);

    const formatText = (type) => {
        const textarea = editorRef.current;
        if (!textarea) return;

        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const selected = content.substring(start, end);

        const before = content.substring(0, start);
        const after = content.substring(end);

        let replacement = selected;

        if (type === 'bold') {
            replacement = `**${selected || 'bold text'}**`;
        }

        if (type === 'italic') {
            replacement = `*${selected || 'italic text'}*`;
        }

        if (type === 'underline') {
            replacement = `<u>${selected || 'underlined text'}</u>`;
        }

        if (type === 'bullet') {
            replacement = selected
                ? selected.split('\n').map(line => `- ${line}`).join('\n')
                : '- List item';
        }

        if (type === 'number') {
            replacement = selected
                ? selected.split('\n').map((line, i) => `${i + 1}. ${line}`).join('\n')
                : '1. List item';
        }

        if (type === 'heading') {
            replacement = `## ${selected || 'Heading'}`;
        }

        setContent(before + replacement + after);

        requestAnimationFrame(() => {
            textarea.focus();
            textarea.setSelectionRange(
                start + replacement.length,
                start + replacement.length
            );
        });
    };

    const handleSave = () => {
        if (!title.trim() && !content.trim()) return;

        onSave({
            ...note,
            id: note?.id || Date.now(),
            title: title.trim() || 'Untitled Note',
            content,
            category,
            favorite,
            updatedAt: new Date().toISOString()
        });
    };

    const handleDelete = () => {
        if (!note) return;

        if (window.confirm('Are you sure you want to move this note to Trash?')) {
            onDelete(note.id);
        }
    };

    return (
        <div className="editor_page">

            <header className="editor_header">

                <div className="editor_brand">
                    <div className="brand_icon">
                        <i className="fa-solid fa-note-sticky"></i>
                    </div>
                    <h2>Notely<span>.</span></h2>
                </div>

                <div className="editor_header_actions">

                    <span className="editor_status">
                        <i className="fa-solid fa-circle-check"></i>
                        Unsaved changes
                    </span>

                    <button
                        className={`editor_favorite ${favorite ? 'selected' : ''}`}
                        onClick={() => setFavorite(!favorite)}
                        title="Toggle favorite"
                    >
                        <i className="fa-solid fa-star"></i>
                    </button>

                    {note && (
                        <button
                            className="editor_close"
                            onClick={handleDelete}
                            title="Move to Trash"
                            style={{ color: '#ff5c5c' }}
                        >
                            <i className="fa-solid fa-trash"></i>
                            <span>Delete</span>
                        </button>
                    )}

                    <button className="editor_close" onClick={onClose}>
                        <i className="fa-solid fa-xmark"></i>
                        <span>Close</span>
                    </button>

                    <button className="editor_save" onClick={handleSave}>
                        <i className="fa-solid fa-check"></i>
                        Save Note
                    </button>

                </div>
            </header>

            <div className="editor_body">

                <div className="editor_breadcrumb">
                    <span>My Notes</span>
                    <i className="fa-solid fa-chevron-right"></i>
                    <span>{note ? 'Edit Note' : 'New Note'}</span>
                </div>

                <div className="editor_content">

                    <input
                        className="editor_title"
                        type="text"
                        placeholder="Give your note a title..."
                        value={title}
                        onChange={e => setTitle(e.target.value)}
                    />

                    <div className="editor_meta">

                        <div className="editor_category">
                            <i className="fa-solid fa-folder"></i>

                            <select
                                value={category}
                                onChange={e => setCategory(e.target.value)}
                            >
                                {categories.map(item => (
                                    <option key={item} value={item}>
                                        {item}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <span>
                            <i className="fa-regular fa-calendar"></i>
                            {new Date().toLocaleDateString()}
                        </span>

                    </div>

                    <div className="editor_toolbar">

                        <button onClick={() => formatText('bold')} title="Bold">
                            <i className="fa-solid fa-bold"></i>
                        </button>

                        <button onClick={() => formatText('italic')} title="Italic">
                            <i className="fa-solid fa-italic"></i>
                        </button>

                        <button onClick={() => formatText('underline')} title="Underline">
                            <i className="fa-solid fa-underline"></i>
                        </button>

                        <span className="toolbar_divider"></span>

                        <button onClick={() => formatText('heading')} title="Heading">
                            <i className="fa-solid fa-heading"></i>
                        </button>

                        <button onClick={() => formatText('bullet')} title="Bullet list">
                            <i className="fa-solid fa-list-ul"></i>
                        </button>

                        <button onClick={() => formatText('number')} title="Numbered list">
                            <i className="fa-solid fa-list-ol"></i>
                        </button>

                    </div>

                    <textarea
                        ref={editorRef}
                        className="editor_textarea"
                        placeholder="Start writing your thoughts here..."
                        value={content}
                        onChange={e => setContent(e.target.value)}
                        spellCheck="true"
                    />

                    <div className="editor_footer">
                        <span>{content.length} characters</span>
                        <span>
                            {content.trim()
                                ? content.trim().split(/\s+/).length
                                : 0} words
                        </span>
                    </div>

                </div>
            </div>

        </div>
    );
}

export default NoteEditor;
