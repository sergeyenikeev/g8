export function installContextMenuGuard(target: Document = document): void {
  target.addEventListener(
    'contextmenu',
    (event) => {
      event.preventDefault();
    },
    { capture: true },
  );
}
