import { useRef, useState } from 'react';

export default function ListEditor({
  title,
  items = [],
  onAdd,
  onUpdate,
  onDelete,
  renderItem,
  renderForm,
  getItemTitle,
  emptyMessage = 'No items added yet.',
  initialValue = {},
}) {
  const formRef = useRef(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formValue, setFormValue] = useState(initialValue);

  function openAddModal() {
    setEditingItem(null);
    setFormValue({ ...initialValue });
    setIsModalOpen(true);
  }

  function openEditModal(item) {
    setEditingItem(item);
    setFormValue({ ...item });
    setIsModalOpen(true);
  }

  function closeModal() {
    setIsModalOpen(false);
    setEditingItem(null);
    setFormValue(initialValue);
  }

  function saveItem() {
    if (formRef.current && !formRef.current.reportValidity()) {
      return;
    }

    if (editingItem) {
      onUpdate?.(editingItem.id, formValue);
    } else {
      onAdd?.(formValue);
    }

    closeModal();
  }

  function handleSubmit(event) {
    event.preventDefault();
  }

  function handleDelete(item) {
    const itemName = getItemTitle ? getItemTitle(item) : 'this item';

    const confirmed = window.confirm(`Are you sure you want to delete ${itemName}?`);

    if (confirmed) {
      onDelete?.(item.id);
    }
  }

  return (
    <section className="mb-4">
      {title && (
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h3 className="h5 mb-0">{title}</h3>

          <button type="button" className="btn btn-primary" onClick={openAddModal}>
            Add
          </button>
        </div>
      )}

      {!title && (
        <div className="d-flex justify-content-end mb-3">
          <button type="button" className="btn btn-primary" onClick={openAddModal}>
            Add
          </button>
        </div>
      )}

      {/* Empty State */}
      {items.length === 0 ? (
        <div className="border rounded-3 p-4 text-center text-muted">{emptyMessage}</div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {items.map((item) => (
            <div key={item.id} className="card">
              <div className="card-body">
                {renderItem ? (
                  renderItem(item)
                ) : (
                  <h4 className="h6 mb-3">{getItemTitle ? getItemTitle(item) : 'Untitled item'}</h4>
                )}

                <div className="d-flex gap-2 mt-3">
                  <button
                    type="button"
                    className="btn btn-outline-primary btn-sm"
                    onClick={() => openEditModal(item)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    className="btn btn-outline-danger btn-sm"
                    onClick={() => handleDelete(item)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div
          className="modal d-block"
          tabIndex="-1"
          role="dialog"
          aria-modal="true"
          aria-labelledby="list-editor-modal-title"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)', zIndex: 1060 }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <form
                ref={formRef}
                onSubmit={handleSubmit}
                onKeyDown={(event) => {
                  if (
                    (event.key === 'Enter' || event.code === 'NumpadEnter') &&
                    event.target instanceof HTMLInputElement &&
                    event.target.type !== 'submit'
                  ) {
                    event.preventDefault();
                  }
                }}
              >
                <div className="modal-header">
                  <h2 id="list-editor-modal-title" className="modal-title fs-5">
                    {editingItem ? 'Edit Item' : 'Add Item'}
                  </h2>

                  <button
                    type="button"
                    className="btn-close"
                    aria-label="Close"
                    onClick={closeModal}
                  />
                </div>

                <div className="modal-body">
                  {renderForm ? (
                    renderForm({
                      value: formValue,
                      onChange: setFormValue,
                    })
                  ) : (
                    <p className="text-muted mb-0">
                      Form fields will be provided by the parent component.
                    </p>
                  )}
                </div>

                <div className="modal-footer">
                  <button type="button" className="btn btn-outline-secondary" onClick={closeModal}>
                    Cancel
                  </button>

                  <button type="button" className="btn btn-primary" onClick={saveItem}>
                    {editingItem ? 'Save Changes' : 'Add'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
