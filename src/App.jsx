
import { useState, useEffect } from 'react';
import './App.css';

import Header from './my_component/Header/Header.jsx';
import Aside from './my_component/Aside/Aside.jsx';
import Dashboard from './my_component/Dashboard/Dashboard.jsx';
import NoteEditor from './my_component/NoteEditor/NoteEditor.jsx';

function App() {
    const [search, setSearch] = useState('');
    const [activePage, setActivePage] = useState('all');

    const [notes, setNotes] = useState(() => {
        try {
            const saved = localStorage.getItem('notely_notes');
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    });

    const [categories, setCategories] = useState(() => {
        try {
            const saved = localStorage.getItem('notely_categories');
            return saved ? JSON.parse(saved) : ['Personal', 'Work', 'Ideas'];
        } catch {
            return ['Personal', 'Work', 'Ideas'];
        }
    });

    const [editorOpen, setEditorOpen] = useState(false);
    const [selectedNote, setSelectedNote] = useState(null);

    useEffect(() => {
        localStorage.setItem('notely_notes', JSON.stringify(notes));
    }, [notes]);

    useEffect(() => {
        localStorage.setItem('notely_categories', JSON.stringify(categories));
    }, [categories]);

    const addCategory = (name) => {
        const cleanName = name.trim();
        if (!cleanName) return;

        const alreadyExists = categories.some(
            category => category.toLowerCase() === cleanName.toLowerCase()
        );

        if (alreadyExists) {
            alert('This category already exists!');
            return;
        }

        setCategories(previous => [...previous, cleanName]);
    };

    const deleteCategory = (name) => {
        if (categories.length <= 1) {
            alert('You must keep at least one category!');
            return;
        }

        const remainingCategories = categories.filter(
            category => category !== name
        );

        const fallbackCategory = remainingCategories[0];

        const confirmed = window.confirm(
            `Delete "${name}" category? Notes inside it will be moved to "${fallbackCategory}".`
        );

        if (!confirmed) return;

        setCategories(remainingCategories);

        setNotes(previousNotes =>
            previousNotes.map(note =>
                note.category === name
                    ? { ...note, category: fallbackCategory }
                    : note
            )
        );

        if (activePage === `category:${name}`) {
            setActivePage('all');
        }
    };

    const createNote = () => {
        setSelectedNote(null);
        setEditorOpen(true);
    };

    const openNote = (note) => {
        setSelectedNote(note);
        setEditorOpen(true);
    };

    const closeEditor = () => {
        setEditorOpen(false);
        setSelectedNote(null);
    };

    const saveNote = (note) => {
        setNotes(previousNotes => {
            const exists = previousNotes.some(item => item.id === note.id);

            if (exists) {
                return previousNotes.map(item =>
                    item.id === note.id ? note : item
                );
            }

            return [note, ...previousNotes];
        });

        closeEditor();
    };

    const deleteNote = (id) => {
        setNotes(previousNotes =>
            previousNotes.map(note =>
                note.id === id ? { ...note, deleted: true } : note
            )
        );

        closeEditor();
    };

    const restoreNote = (id) => {
        setNotes(previousNotes =>
            previousNotes.map(note =>
                note.id === id ? { ...note, deleted: false } : note
            )
        );
    };

    const permanentlyDeleteNote = (id) => {
        setNotes(previousNotes =>
            previousNotes.filter(note => note.id !== id)
        );
    };

    const emptyTrash = () => {
        setNotes(previousNotes =>
            previousNotes.filter(note => !note.deleted)
        );
    };

    const archiveNote = (id) => {
        setNotes(previousNotes =>
            previousNotes.map(note =>
                note.id === id ? { ...note, archived: true } : note
            )
        );
    };

    const unarchiveNote = (id) => {
        setNotes(previousNotes =>
            previousNotes.map(note =>
                note.id === id ? { ...note, archived: false } : note
            )
        );
    };

    return (
        <>
            <Header
                search={search}
                setSearch={setSearch}
                onCreateNote={createNote}
            />

            <div className="app_layout">
                <Aside
                    activePage={activePage}
                    setActivePage={setActivePage}
                    onCreateNote={createNote}
                    trashCount={notes.filter(note => note.deleted).length}
                    categories={categories}
                    onAddCategory={addCategory}
                    onDeleteCategory={deleteCategory}
                />

                <Dashboard
                    notes={notes}
                    search={search}
                    activePage={activePage}
                    setActivePage={setActivePage}
                    categories={categories}
                    onCreateNote={createNote}
                    onOpenNote={openNote}
                    onDelete={deleteNote}
                    onRestore={restoreNote}
                    onPermanentDelete={permanentlyDeleteNote}
                    onEmptyTrash={emptyTrash}
                    onArchive={archiveNote}
                    onUnarchive={unarchiveNote}
                />
            </div>

            {editorOpen && (
                <NoteEditor
                    note={selectedNote}
                    onSave={saveNote}
                    onDelete={deleteNote}
                    onClose={closeEditor}
                    categories={categories}
                />
            )}
        </>
    );
}

export default App;
