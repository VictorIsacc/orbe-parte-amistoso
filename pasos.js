(() => {
  'use strict';

  const main = document.querySelector('main');
  const steps = [
    ['Datos del accidente', '.fields', '#general'],
    ['Conductores, vehículos y seguros', '#drivers'],
    ['Circunstancias del accidente', '#circumstances'],
    ['Croquis del accidente', '.layout'],
    ['Fotografías', '#photos'],
    ['Firmas', '#signatures'],
    ['Guardar y exportar', '#pdfMode']
  ].map(([label, ...targets]) => ({label, panels: targets.map(target => {
    const element = main.querySelector(target);
    return element?.closest('.layout') || element?.closest('section');
  })}));

  if (steps.some(step => step.panels.includes(undefined))) return;
  const panels = [...new Set(steps.flatMap(step => step.panels))];
  let current = 0;
  let guided = true;

  const style = document.createElement('style');
  style.textContent = `
    [data-orbe-step-hidden] { display: none !important }
    .orbe-steps { display: flex; flex-wrap: wrap; gap: .6rem; align-items: end }
    .orbe-step-list { position: relative; display: flex; flex: 1 1 100%; gap: .4rem; overflow-x: auto; padding: 3px 2px 6px }
    .orbe-step-list button { flex: 0 0 auto; max-width: 75vw; text-align: left }
    .orbe-step-list button[aria-current="step"] { background: #175c9f; border-color: #175c9f; color: white }
    .orbe-steps [hidden] { display: none }
    .orbe-steps button { min-height: 44px }
    @media (min-width: 761px) { .orbe-step-list { flex-wrap: wrap } }
    @media print { [data-orbe-step-hidden] { display: revert !important } }
  `;
  document.head.append(style);

  const nav = document.createElement('nav');
  nav.className = 'panel no-print orbe-steps';
  nav.setAttribute('aria-label', 'Navegación por el parte');
  const list = document.createElement('div');
  list.className = 'orbe-step-list';

  function button(text, action) {
    const node = document.createElement('button');
    node.type = 'button';
    node.textContent = text;
    node.addEventListener('click', action);
    return node;
  }

  const stepButtons = steps.map((step, index) => button(`${index + 1} · ${step.label}`, () => go(index)));
  list.append(...stepButtons);

  const previous = button('Anterior', () => go(current - 1));
  const next = button('Siguiente', () => go(current + 1));
  const view = button('', () => {
    guided = !guided;
    render();
  });
  const footer = document.createElement('nav');
  footer.className = nav.className;
  footer.setAttribute('aria-label', 'Continuar al terminar la sección');
  const backBelow = button('Anterior', () => go(current - 1));
  const nextBelow = button('Siguiente', () => go(current + 1));
  nav.append(list, previous, next, view);
  footer.append(backBelow, nextBelow);
  panels[0].before(nav);
  panels.at(-1).after(footer);

  function render() {
    const active = steps[current];
    for (const panel of panels) panel.toggleAttribute('data-orbe-step-hidden', guided && !active.panels.includes(panel));
    list.hidden = previous.hidden = next.hidden = footer.hidden = !guided;
    view.textContent = guided ? 'Ver parte completo' : 'Rellenar por pasos';
    previous.disabled = backBelow.disabled = current === 0;
    next.disabled = nextBelow.disabled = current === steps.length - 1;
    stepButtons.forEach((item, index) => item.setAttribute('aria-current', index === current ? 'step' : 'false'));
  }

  function go(index) {
    if (index < 0 || index >= steps.length) return;
    current = index;
    render();
    nav.scrollIntoView({block: 'start'});
    stepButtons[current].focus({preventScroll: true});
    const item = stepButtons[current];
    const left = item.offsetLeft;
    if (left < list.scrollLeft || left + item.offsetWidth > list.scrollLeft + list.clientWidth) {
      list.scrollLeft = left;
    }
  }

  render();
})();
