
import { useState } from 'react';
import './Dashboard.css';

function Dashboard({
    notes = [],
    search = '',
    activePage = 'all',
    setActivePage,
    categories = ['Personal', 'Work', 'Ideas'],
    onCreateNote,
    onOpenNote,
    onRestore,
    onPermanentDelete,
    onEmptyTrash,
    onArchive,
    onUnarchive
}) {
    const [filter, setFilter] = useState('All');
    const [sort, setSort] = useState('recent');

    const isTrash = activePage === 'trash';
    const isArchive = activePage === 'archive';
    const isFavorites = activePage === 'favorites';
    const isCategoryPage = activePage.startsWith('category:');

    const sidebarCategory = isCategoryPage
        ? activePage.slice('category:'.length)
        : null;

    const selectedCategory = sidebarCategory || filter;

    // FILTER NOTES
    let filteredNotes = [...notes];

    if (isTrash) {
        filteredNotes = filteredNotes.filter(note => note.deleted);
    } else if (isArchive) {
        filteredNotes = filteredNotes.filter(
            note => !note.deleted && note.archived
        );
    } else {
        filteredNotes = filteredNotes.filter(
            note => !note.deleted && !note.archived
        );

        if (isFavorites) {
            filteredNotes = filteredNotes.filter(note => note.favorite);
        }
    }

    // CATEGORY FILTER
    if (selectedCategory !== 'All') {
        filteredNotes = filteredNotes.filter(
            note => note.category === selectedCategory
        );
    }

    // SEARCH
    if (search.trim()) {
        const searchText = search.toLowerCase();

        filteredNotes = filteredNotes.filter(note =>
            `${note.title || ''} ${note.content || ''} ${note.category || ''}`
                .toLowerCase()
                .includes(searchText)
        );
    }

    // SORT
    if (sort === 'alphabetical') {
        filteredNotes.sort((a, b) =>
            (a.title || '').localeCompare(b.title || '')
        );
    } else {
        filteredNotes.sort((a, b) =>
            new Date(b.updatedAt || 0) -
            new Date(a.updatedAt || 0)
        );
    }

    // CATEGORY COLORS
    const getColor = (category) => {
        const colors = {
            Personal: 'blue',
            Work: 'green',
            Ideas: 'purple'
        };

        return colors[category] || 'orange';
    };

    // DATE FORMAT
    const formatDate = (date) => {
        if (!date) return 'Recently';

        const noteDate = new Date(date);

        if (isNaN(noteDate.getTime())) return 'Recently';

        return noteDate.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric'
        });
    };

    // STATISTICS
    const activeNotes = notes.filter(
        note => !note.deleted && !note.archived
    );

    const trashNotes = notes.filter(note => note.deleted);

    const archiveNotes = notes.filter(
        note => !note.deleted && note.archived
    );

    // PAGE TITLES
    const pageTitle = isTrash
        ? 'Your Trash'
        : isArchive
            ? 'Your Archive'
            : isCategoryPage
                ? sidebarCategory
                : isFavorites
                    ? 'Your Favorites'
                    : 'Good to see you!';

    const sectionTitle = isTrash
        ? 'Deleted Notes'
        : isArchive
            ? 'Archived Notes'
            : isCategoryPage
                ? `${sidebarCategory} Notes`
                : isFavorites
                    ? 'Favorite Notes'
                    : 'Your Notes';

    const handleCategoryFilter = (category) => {
        setFilter(category);

        if (isCategoryPage) {
            setActivePage?.('all');
        }
    };

    return (
        <main className="dashboard">

            {/* WELCOME SECTION */}
            <section className="dashboard_welcome">
                <div>
                    <p className="welcome_label">YOUR WORKSPACE</p>

                    <h1>
                        {pageTitle}
                        {!isTrash && !isArchive && <span> 👋</span>}
                    </h1>

                    <p className="welcome_description">
                        {isTrash
                            ? 'Deleted notes stay here until you permanently remove them.'
                            : isArchive
                                ? 'Your archived notes are safely stored here.'
                                : isCategoryPage
                                    ? `All your ${sidebarCategory} notes in one place.`
                                    : isFavorites
                                        ? 'Your favorite notes, all in one place.'
                                        : 'Your thoughts, ideas and everything in between.'}
                    </p>
                </div>

                {isTrash ? (
                    trashNotes.length > 0 && (
                        <button
                            className="dashboard_new_btn"
                            onClick={() => {
                                if (window.confirm(
                                    'Permanently delete all notes in Trash?'
                                )) {
                                    onEmptyTrash?.();
                                }
                            }}
                            style={{ background: '#d94c4c' }}
                        >
                            <i className="fa-solid fa-trash"></i>
                            Empty Trash
                        </button>
                    )
                ) : (
                    !isArchive && (
                        <button
                            className="dashboard_new_btn"
                            onClick={onCreateNote}
                        >
                            <i className="fa-solid fa-plus"></i>
                            Create Note
                        </button>
                    )
                )}
            </section>

            {/* STATISTICS */}
            {!isTrash && !isArchive && (
                <section className="dashboard_stats">

                    <div className="stat_card">
                        <div className="stat_icon purple_icon">
                            <i className="fa-solid fa-note-sticky"></i>
                        </div>

                        <div>
                            <p>Total Notes</p>
                            <h2>{activeNotes.length}</h2>
                        </div>
                    </div>

                    <div className="stat_card">
                        <div className="stat_icon yellow_icon">
                            <i className="fa-solid fa-star"></i>
                        </div>

                        <div>
                            <p>Favorites</p>
                            <h2>
                                {activeNotes.filter(note => note.favorite).length}
                            </h2>
                        </div>
                    </div>

                    <div className="stat_card">
                        <div className="stat_icon blue_icon">
                            <i className="fa-solid fa-folder"></i>
                        </div>

                        <div>
                            <p>Categories</p>
                            <h2>{categories.length}</h2>
                        </div>
                    </div>

                </section>
            )}

            {/* NOTES SECTION */}
            <section className="notes_section">

                <div className="notes_heading">
                    <div>
                        <h2>{sectionTitle}</h2>

                        <p>
                            {isTrash
                                ? `${trashNotes.length} notes in Trash`
                                : isArchive
                                    ? `${archiveNotes.length} archived notes`
                                    : `${filteredNotes.length} notes`}
                        </p>
                    </div>

                    <select
                        className="notes_sort"
                        value={sort}
                        onChange={e => setSort(e.target.value)}
                    >
                        <option value="recent">Recently added</option>
                        <option value="alphabetical">Alphabetical</option>
                    </select>
                </div>

                {/* CATEGORY FILTERS */}
                {!isTrash && (
                    <div className="notes_filters">

                        <button
                            className={selectedCategory === 'All' ? 'filter_active' : ''}
                            onClick={() => handleCategoryFilter('All')}
                        >
                            All
                        </button>

                        {categories.map(category => (
                            <button
                                key={category}
                                className={
                                    selectedCategory === category
                                        ? 'filter_active'
                                        : ''
                                }
                                onClick={() => handleCategoryFilter(category)}
                            >
                                {category}
                            </button>
                        ))}

                    </div>
                )}

                {/* NOTES GRID */}
                <div className="notes_grid">

                    {filteredNotes.map(note => (
                        <article
                            className={`note_card note_${getColor(note.category)}`}
                            key={note.id}
                            onClick={() => {
                                if (!isTrash) onOpenNote?.(note);
                            }}
                        >

                            <div className="note_card_top">
                                <span className="note_category">
                                    {note.category}
                                </span>

                                {note.favorite && (
                                    <i className="fa-solid fa-star note_star"></i>
                                )}
                            </div>

                            <h3>{note.title}</h3>

                            <p className="note_preview">
                                {note.content}
                            </p>

                            <div className="note_card_bottom">

                                <span>{formatDate(note.updatedAt)}</span>

                                {isTrash ? (
                                    <div style={{
                                        display: 'flex',
                                        gap: '12px',
                                        alignItems: 'center'
                                    }}>

                                        <button
                                            title="Restore note"
                                            onClick={e => {
                                                e.stopPropagation();
                                                onRestore?.(note.id);
                                            }}
                                        >
                                            <i className="fa-solid fa-rotate-left"></i>
                                        </button>

                                        <button
                                            title="Delete forever"
                                            onClick={e => {
                                                e.stopPropagation();

                                                if (window.confirm(
                                                    'Delete this note permanently?'
                                                )) {
                                                    onPermanentDelete?.(note.id);
                                                }
                                            }}
                                        >
                                            <i className="fa-solid fa-trash"></i>
                                        </button>

                                    </div>
                                ) : isArchive ? (
                                    <button
                                        title="Unarchive note"
                                        onClick={e => {
                                            e.stopPropagation();
                                            onUnarchive?.(note.id);
                                        }}
                                    >
                                        <i className="fa-solid fa-box-open"></i>
                                    </button>
                                ) : (
                                    <button
                                        title="Archive note"
                                        onClick={e => {
                                            e.stopPropagation();
                                            onArchive?.(note.id);
                                        }}
                                    >
                                        <i className="fa-solid fa-box-archive"></i>
                                    </button>
                                )}

                            </div>
                        </article>
                    ))}

                </div>

                {/* EMPTY STATE */}
                {filteredNotes.length === 0 && (
                    <div className="empty_notes">

                        <i className={`fa-regular ${
                            isTrash
                                ? 'fa-trash-can'
                                : isArchive
                                    ? 'fa-folder-open'
                                    : 'fa-note-sticky'
                        }`}></i>

                        <h3>
                            {isTrash
                                ? 'Trash is empty'
                                : isArchive
                                    ? 'No archived notes'
                                    : 'No notes found'}
                        </h3>

                        <p>
                            {isTrash
                                ? 'Deleted notes will appear here.'
                                : isArchive
                                    ? 'Notes you archive will appear here.'
                                    : 'Try another search or create a new note.'}
                        </p>

                        {!isTrash && !isArchive && (
                            <button onClick={onCreateNote}>
                                Create Note
                            </button>
                        )}

                    </div>
                )}

            </section>

        </main>
    );
}

export default Dashboard;
