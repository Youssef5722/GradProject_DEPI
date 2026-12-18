import { useEffect, useRef } from 'react';
import { Button } from '../lovable/components/ui/button.jsx';

/**
 * Native modal confirmation dialog with Esc and light-dismiss support.
 */
export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
}) {
  const dialogRef = useRef(null);
  const titleId = 'confirm-dialog-title';

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  function handleClose() {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const result = dialog.returnValue;
    dialog.returnValue = '';

    if (result === 'confirm') {
      onConfirm?.();
    } else {
      onCancel?.();
    }
  }

  function handlePointerDown(event) {
    const dialog = dialogRef.current;
    if (!dialog || event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    const isOutside =
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom;
    if (isOutside) {
      dialog.close('cancel');
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={handleClose}
      onPointerDown={handlePointerDown}
      className="m-auto w-[min(92vw,28rem)] rounded-3xl border border-border bg-card p-6 text-foreground shadow-float backdrop:bg-ink/45 backdrop:backdrop-blur-xs"
    >
      <h1 id={titleId} className="text-xl font-extrabold text-ink">
        {title}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
      <form method="dialog" className="mt-6 flex flex-wrap justify-end gap-3">
        <Button type="submit" value="cancel" variant="outline" autoFocus className="h-10 px-4">
          {cancelLabel}
        </Button>
        <Button type="submit" value="confirm" variant="destructive" className="h-10 px-5">
          {confirmLabel}
        </Button>
      </form>
    </dialog>
  );
}
