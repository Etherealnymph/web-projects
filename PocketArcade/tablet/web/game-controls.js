// Prevent long-press text handles and image callouts on gameplay controls.
// Keep editable regions, explicit dragging and game-specific handlers intact.
(() => {
  const targets = 'button,summary,canvas,a[role],a.btn,label,[role="button"],[role="tab"],[role="switch"],[role="slider"],' +
    'input[type="button"],input[type="submit"],input[type="reset"],input[type="image"],input[type="range"],' +
    '[data-action],[data-key]:not(article),[data-dir],[data-hold],[data-move],[onclick],' +
    '.btn,.touch-btn,.joystick,.dpad,.stick,.pad,#pad,#stick,#joystick';
  const controls = ':is(' + targets + '):not(html,body)';
  const editable = 'input:not([type="button"],[type="submit"],[type="reset"],[type="image"],[type="range"]),' +
    'textarea,select,[contenteditable]:not([contenteditable="false"]),[data-allow-selection]';
  const style = document.createElement('style');
  style.textContent =
    controls + ',' + controls + ' *{' +
    '-webkit-touch-callout:none!important;-webkit-user-select:none!important;user-select:none!important}' +
    controls + ' :is(img,svg):not([draggable="true"]){-webkit-user-drag:none}' +
    controls + ':is(' + editable + '),' + controls + ' :is(' + editable + '),' + controls + ' :is(' + editable + ') *{' +
    '-webkit-touch-callout:default!important;-webkit-user-select:text!important;user-select:text!important}';
  document.head.appendChild(style);
  function guard(event) {
    const target = event.target.nodeType === 1 ? event.target : event.target.parentElement;
    if (!target || target.closest(editable) || !target.closest(controls)) return;
    if (event.type === 'dragstart' && target.closest('[draggable="true"]')) return;
    if (event.cancelable) event.preventDefault();
  }
  for (const type of ['selectstart', 'contextmenu', 'dragstart'])
    document.addEventListener(type, guard, true);
})();
