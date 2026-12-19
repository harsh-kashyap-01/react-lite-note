
import { useEffect, useRef } from 'react';
import './Header.css';

function Header({ onCreateNote, search, setSearch }) {

    const searchRef = useRef(null);

    // Ctrl + K to focus search
    useEffect(() => {
        const handleShortcut = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                searchRef.current?.focus();
            }

            if (e.key === 'Escape') {
                setSearch('');
                searchRef.current?.blur();
            }
        };

        window.addEventListener('keydown', handleShortcut);

        return () => {
            window.removeEventListener('keydown', handleShortcut);
        };
    }, [setSearch]);

    return (
        <header className="app_header">

            <div className="header_brand">
                <div className="brand_icon">
                    <i className="fa-solid fa-note-sticky"></i>
                </div>
                <h2>Notely<span>.</span></h2>
            </div>

            <div className="header_search">
                <i className="fa-solid fa-magnifying-glass"></i>

                <input
                    ref={searchRef}
                    type="text"
                    placeholder="Search your notes..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                {search ? (
                    <button
                        className="search_clear"
                        onClick={() => setSearch('')}
                        title="Clear search"
                    >
                        <i className="fa-solid fa-xmark"></i>
                    </button>
                ) : (
                    <span className="search_shortcut">Ctrl K</span>
                )}
            </div>

            <div className="header_actions">
                <button className="theme_btn" title="Toggle theme">
                    <i className="fa-regular fa-moon"></i>
                </button>

                <button
                    className="create_note_btn"
                    onClick={onCreateNote}
                >
                    <i className="fa-solid fa-plus"></i>
                    <span>New Note</span>
                </button>
            </div>

        </header>
    );
}

export default Header;
