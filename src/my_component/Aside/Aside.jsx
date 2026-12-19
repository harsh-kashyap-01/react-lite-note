
import { useState } from 'react';
import './Aside.css';

function Aside({
    activePage,
    setActivePage,
    onCreateNote,
    trashCount = 0,
    categories = ['Personal', 'Work', 'Ideas'],
    onAddCategory,
    onDeleteCategory
}) {
    const [showCategoryInput, setShowCategoryInput] = useState(false);
    const [newCategory, setNewCategory] = useState('');

    const colors = ['purple', 'blue', 'green', 'orange', 'pink', 'yellow'];

    const handleAddCategory = () => {
        const name = newCategory.trim();
        if (!name) return;

        onAddCategory?.(name);
        setNewCategory('');
        setShowCategoryInput(false);
    };

    return (
        <aside className="sidebar">

            <button className="sidebar_create" onClick={onCreateNote}>
                <i className="fa-solid fa-plus"></i>
                <span>New Note</span>
            </button>

            <div className="sidebar_section">
                <p className="sidebar_heading">WORKSPACE</p>

                {[
                    ['all', 'fa-note-sticky', 'All Notes'],
                    ['favorites', 'fa-star', 'Favorites'],
                    ['archive', 'fa-box-archive', 'Archive'],
                    ['trash', 'fa-trash', 'Trash']
                ].map(([page, icon, label]) => (
                    <button
                        key={page}
                        className={`sidebar_link ${activePage === page ? 'active' : ''}`}
                        onClick={() => setActivePage(page)}
                    >
                        <i className={`fa-solid ${icon}`}></i>
                        <span>{label}</span>

                        {page === 'trash' && trashCount > 0 && (
                            <span className="sidebar_count">{trashCount}</span>
                        )}
                    </button>
                ))}
            </div>

            <div className="sidebar_section">

                <div className="sidebar_heading_row">
                    <p className="sidebar_heading">CATEGORIES</p>

                    <button
                        className="category_add"
                        title="Add category"
                        onClick={() => setShowCategoryInput(!showCategoryInput)}
                    >
                        <i className="fa-solid fa-plus"></i>
                    </button>
                </div>

                {showCategoryInput && (
                    <div className="category_input_box">
                        <input
                            type="text"
                            placeholder="Category name..."
                            value={newCategory}
                            onChange={e => setNewCategory(e.target.value)}
                            onKeyDown={e => {
                                if (e.key === 'Enter') handleAddCategory();
                                if (e.key === 'Escape') setShowCategoryInput(false);
                            }}
                            autoFocus
                        />

                        <button onClick={handleAddCategory}>
                            <i className="fa-solid fa-check"></i>
                        </button>
                    </div>
                )}

                {categories.map((category, index) => (
                    <div className="category_item" key={category}>

                        <button
                            className={`sidebar_link category_select ${
                                activePage === `category:${category}` ? 'active' : ''
                            }`}
                            onClick={() => setActivePage(`category:${category}`)}
                        >
                            <span className={`category_dot ${colors[index % colors.length]}`}></span>
                            <span>{category}</span>
                        </button>

                        <button
                            className="category_delete"
                            title={`Delete ${category}`}
                            onClick={() => onDeleteCategory?.(category)}
                        >
                            <i className="fa-solid fa-trash-can"></i>
                        </button>

                    </div>
                ))}

                {categories.length === 0 && (
                    <p className="category_empty">No categories yet.</p>
                )}

            </div>

            <div className="sidebar_bottom">
                <div className="storage_info">
                    <div className="storage_text">
                        <span>Storage</span>
                        <span>Local</span>
                    </div>

                    <div className="storage_bar">
                        <div className="storage_progress"></div>
                    </div>

                    <p>Your notes are saved locally.</p>
                </div>
            </div>

        </aside>
    );
}

export default Aside;
