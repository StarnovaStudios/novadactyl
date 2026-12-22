import { type ForwardedRef, useCallback, useRef } from 'react';

// Excludes non-typing inputs rather than listing typing ones: fields like Field type='string' are text inputs too.
const NOT_TEXT = ['checkbox', 'radio', 'button', 'submit', 'reset', 'file', 'hidden', 'range', 'color', 'image']
    .map((type) => `[type=${type}]`)
    .join(', ');
const TEXT_FIELD = `textarea:not([disabled], [readonly]), input:not(${NOT_TEXT}, [disabled], [readonly])`;
const FOCUSABLE =
    'button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

const visible = (el: HTMLElement) => el.getClientRects().length > 0;
const first = (root: Element, selector: string) =>
    Array.from(root.querySelectorAll<HTMLElement>(selector)).find(visible);

// Radix menus return focus to their trigger when they close. When the chosen item opened a dialog, that pulls focus
// out of the dialog, so a rename field can't be typed into. Hand focus to the dialog the menu opened instead.
export default function useMenuDialogFocus<T extends HTMLElement>(
    forwardedRef: ForwardedRef<T>,
    onCloseAutoFocus?: (event: Event) => void,
) {
    const dialogsAtOpen = useRef<Set<Element>>(new Set());

    const ref = useCallback(
        (node: T | null) => {
            if (node) dialogsAtOpen.current = new Set(document.querySelectorAll('[role="dialog"]'));
            if (typeof forwardedRef === 'function') forwardedRef(node);
            else if (forwardedRef) forwardedRef.current = node;
        },
        [forwardedRef],
    );

    const handleCloseAutoFocus = useCallback(
        (event: Event) => {
            onCloseAutoFocus?.(event);
            if (event.defaultPrevented) return;

            // The last new dialog in the DOM is the innermost one this menu opened.
            const dialog = Array.from(document.querySelectorAll('[role="dialog"]'))
                .filter((el) => !dialogsAtOpen.current.has(el))
                .pop();
            const target =
                dialog && (first(dialog, '[data-autofocus]') ?? first(dialog, TEXT_FIELD) ?? first(dialog, FOCUSABLE));
            if (!target) return;

            event.preventDefault();
            target.focus();
        },
        [onCloseAutoFocus],
    );

    return { ref, onCloseAutoFocus: handleCloseAutoFocus };
}
