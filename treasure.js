(() => {
  const stage = $('#treasureStage');
  const panel = $('#treasurePanel');
  const toggle = $('#treasureToggle');
  const items = $('#treasureItems');
  const deleteLabels = ['Delete', 'Eliminar', 'Suprimeix', '删除'];
  const catalog = [
    ['pc', 'Computer', 'Ordenador', 'Ordinador', '电脑'],
    ['rec', 'Recorder', 'Grabadora', 'Gravadora', '录音笔'],
    ['pink', 'Pink object', 'Objeto rosa', 'Objecte rosa', '粉色商品'],
    ['star', 'Star sticker', 'Pegatina de estrella', 'Adhesiu d’estrella', '星星贴纸'],
    ...Array.from({ length: 5 }, (_, i) => [
      'prop' + i, 'Accessory ' + (i + 1), 'Accesorio ' + (i + 1),
      'Accessori ' + (i + 1), '挂件 ' + (i + 1)
    ]),
    ['tag', 'Gift label', 'Etiqueta de regalo', 'Etiqueta de regal', '赠品标签']
  ];
  const title = ['BAZAR DUO Treasure Box', 'Caja de tesoros de BAZAR DUO',
    'Caixa de tresors de BAZAR DUO', '百元店百宝箱'];
  const help = [
    'Drag or tap an item to place it. Select a copy and press × to remove it, or drag it back here.',
    'Arrastra o toca un objeto para colocarlo. Selecciona una copia y pulsa × para eliminarla o arrástrala de vuelta.',
    'Arrossega o toca un objecte per col·locar-lo. Selecciona una còpia i prem × per suprimir-la o arrossega-la de tornada.',
    '拖拽或点击素材放到画面上。选中画面上的素材后点 × 删除，也可以拖回百宝箱。'
  ];

  function setOpen(open) {
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
  }

  toggle.onclick = () => setOpen(panel.hidden);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden) {
      if (panel.contains(document.activeElement)) toggle.focus();
      setOpen(false);
    }
  });

  function makeItem(id) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.asset = id;
    const image = new Image();
    image.src = id === 'tag' ? 'assets/803e0bf501cb.webp' : A[id];
    image.alt = '';
    image.draggable = false;
    button.append(image);
    return button;
  }

  function position(button, x, y) {
    button.style.left = x + '%';
    button.style.top = y + '%';
  }

  function makePlacement(id, source) {
    const placement = document.createElement('div');
    placement.className = 'treasurePlacement';
    const button = makeItem(id);
    button.className = 'treasureMove';
    button.setAttribute('aria-label', source.getAttribute('aria-label'));
    button.onclick = () => button.focus();
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'treasureRemove';
    remove.textContent = '×';
    remove.setAttribute('aria-label', deleteLabels[languageIndex()]);
    remove.onclick = () => {
      placement.remove();
      (panel.hidden ? toggle : source).focus();
    };
    placement.append(button, remove);
    placement.addEventListener('keydown', event => {
      if (event.key !== 'Delete' && event.key !== 'Backspace') return;
      event.preventDefault();
      remove.click();
    });
    attachDrag(button, id, placement);
    return placement;
  }

  function attachDrag(source, id, placement) {
    const fromBox = !placement;
    let drag;
    let suppressClick = false;
    source.addEventListener('pointerdown', event => {
      if (event.button !== 0 || !event.isPrimary || drag) return;
      suppressClick = false;
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
      source.setPointerCapture(event.pointerId);
    });
    source.addEventListener('pointermove', event => {
      if (drag?.id !== event.pointerId) return;
      const { clientX: x, clientY: y } = event;
      if (!drag.item) {
        if (Math.hypot(x - drag.x, y - drag.y) < 6) return;
        suppressClick = true;
        drag.item = placement || makePlacement(id, source);
        drag.startLeft = drag.item.style.left;
        drag.startTop = drag.item.style.top;
        const bounds = drag.item.getBoundingClientRect();
        drag.offsetX = fromBox ? 0 : bounds.left + bounds.width / 2 - drag.x;
        drag.offsetY = fromBox ? 0 : bounds.top + bounds.height / 2 - drag.y;
        if (fromBox) stage.append(drag.item);
        drag.item.classList.add('treasureDragging');
      }
      moveToPointer(x, y);
    });

    function moveToPointer(x, y) {
      const bounds = stage.getBoundingClientRect();
      const clamp = value => Math.max(0, Math.min(100, value));
      position(drag.item,
        clamp((x + drag.offsetX - bounds.left) / bounds.width * 100),
        clamp((y + drag.offsetY - bounds.top) / bounds.height * 100));
    }

    function finish(event, dropped) {
      if (drag?.id !== event.pointerId) return;
      const { item, startLeft, startTop } = drag;
      if (item && stage.contains(item)) {
        const { clientX: x, clientY: y } = event;
        const target = dropped && document.elementFromPoint(x, y);
        if (target && stage.parentElement.contains(target)) {
          moveToPointer(x, y);
          item.firstElementChild.focus({ preventScroll: true });
        } else if (target && !fromBox && target.closest('#treasurePanel, #treasureToggle')) {
          item.remove();
          toggle.focus();
        } else if (placement) {
          item.style.left = startLeft;
          item.style.top = startTop;
        } else {
          item.remove();
        }
        item.classList.remove('treasureDragging');
      }
      drag = null;
    }

    source.addEventListener('pointerup', event => finish(event, true));
    source.addEventListener('pointercancel', event => finish(event, false));
    source.addEventListener('lostpointercapture', event => finish(event, false));
    if (fromBox) {
      source.onclick = event => {
        if (suppressClick && event.detail) return;
        const item = makePlacement(id, source);
        const offset = stage.children.length % 5 * 6;
        position(item, 38 + offset, 40 + offset);
        stage.append(item);
        item.firstElementChild.focus({ preventScroll: true });
      };
    }
  }

  for (const [id] of catalog) {
    const button = makeItem(id);
    items.append(button);
    attachDrag(button, id);
  }

  const languageIndex = () => ['en', 'es', 'ca', 'zh'].indexOf(siteLanguage);

  function localize() {
    const language = languageIndex();
    toggle.textContent = title[language];
    $('#treasureHelp').textContent = help[language];
    for (const [id, ...labels] of catalog) {
      const label = labels[language];
      const button = items.querySelector('[data-asset="' + id + '"]');
      button.title = label;
      button.setAttribute('aria-label', label);
      for (const copy of stage.querySelectorAll('[data-asset="' + id + '"]')) {
        copy.setAttribute('aria-label', label);
        copy.nextElementSibling.setAttribute('aria-label', deleteLabels[language]);
      }
    }
  }

  stage.parentElement.addEventListener('scenechange', () => stage.replaceChildren());
  $('#lang').addEventListener('change', localize);
  localize();
})();
