import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

// A menu item that opens a dialog would pull focus back to the menu trigger on close; send it to the dialog's text field instead.
export function keepDialogFocus(onCloseAutoFocus?: (event: Event) => void) {
    return (event: Event) => {
        onCloseAutoFocus?.(event);
        const dialog = document.querySelector('[role="dialog"]');
        if (!dialog) return;
        event.preventDefault();
        dialog
            .querySelector<HTMLElement>(
                '[data-autofocus], textarea:not([disabled]), input:not([type=hidden], [type=checkbox], [type=radio], [type=button], [type=submit], [disabled], [readonly])',
            )
            ?.focus();
    };
}
