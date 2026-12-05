const API_URL = window.location.port === '8080'
  ? '/api/productos'
  : 'http://localhost:8080/api/productos';

const state = {
  productos: [],
  pendingDeleteId: null,
};

const els = {
  count: document.getElementById('product-count'),
  searchInput: document.getElementById('search-input'),
  btnRefresh: document.getElementById('btn-refresh'),
  btnNew: document.getElementById('btn-new-product'),
  btnEmptyCreate: document.getElementById('btn-empty-create'),
  statusBanner: document.getElementById('status-banner'),
  loadingState: document.getElementById('loading-state'),
  emptyState: document.getElementById('empty-state'),
  tableRegion: document.getElementById('table-region'),
  tbody: document.getElementById('productos-tbody'),

  productDialog: document.getElementById('product-dialog'),
  productDialogTitle: document.getElementById('product-dialog-title'),
  productForm: document.getElementById('product-form'),
  productId: document.getElementById('product-id'),
  productName: document.getElementById('product-name'),
  productDescription: document.getElementById('product-description'),
  productPrice: document.getElementById('product-price'),
  formServerError: document.getElementById('form-server-error'),
  btnCloseProductDialog: document.getElementById('btn-close-product-dialog'),
  btnCancelProduct: document.getElementById('btn-cancel-product'),
  btnSaveProduct: document.getElementById('btn-save-product'),

  deleteDialog: document.getElementById('delete-dialog'),
  deleteDialogMessage: document.getElementById('delete-dialog-message'),
};

const currencyFormatter = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  minimumFractionDigits: 2,
});

let bannerTimer = null;

function showBanner(message, type = 'success') {
  clearTimeout(bannerTimer);
  els.statusBanner.textContent = message;
  els.statusBanner.className = `status-banner ${type}`;
  els.statusBanner.hidden = false;
  bannerTimer = setTimeout(() => {
    els.statusBanner.hidden = true;
  }, 4500);
}

function setLoading(isLoading) {
  els.loadingState.hidden = !isLoading;
  if (isLoading) {
    els.emptyState.hidden = true;
    els.tableRegion.hidden = true;
  }
}

function renderProductos() {
  const query = els.searchInput.value.trim().toLowerCase();
  const filtered = state.productos.filter((p) => {
    if (!query) return true;
    const nombre = (p.nombre || '').toLowerCase();
    const descripcion = (p.descripcion || '').toLowerCase();
    return nombre.includes(query) || descripcion.includes(query);
  });

  els.count.textContent = `${state.productos.length} ${state.productos.length === 1 ? 'producto' : 'productos'}`;

  if (filtered.length === 0) {
    els.tableRegion.hidden = true;
    els.emptyState.hidden = false;
    return;
  }

  els.emptyState.hidden = true;
  els.tableRegion.hidden = false;
  els.tbody.innerHTML = '';

  for (const producto of filtered) {
    const tr = document.createElement('tr');

    const tdId = document.createElement('td');
    tdId.textContent = String(producto.id);

    const thNombre = document.createElement('th');
    thNombre.scope = 'row';
    thNombre.textContent = producto.nombre;

    const tdDesc = document.createElement('td');
    tdDesc.textContent = producto.descripcion || '—';

    const tdPrecio = document.createElement('td');
    tdPrecio.className = 'num-col';
    tdPrecio.textContent = currencyFormatter.format(Number(producto.precio));

    const tdAcciones = document.createElement('td');
    tdAcciones.className = 'actions-col';

    const actionsWrap = document.createElement('div');
    actionsWrap.className = 'row-actions';

    const btnEdit = document.createElement('button');
    btnEdit.type = 'button';
    btnEdit.className = 'btn btn-secondary btn-sm';
    btnEdit.textContent = 'Editar';
    btnEdit.addEventListener('click', () => openEditModal(producto));

    const btnDelete = document.createElement('button');
    btnDelete.type = 'button';
    btnDelete.className = 'btn btn-danger btn-sm';
    btnDelete.textContent = 'Eliminar';
    btnDelete.addEventListener('click', () => openDeleteModal(producto));

    actionsWrap.append(btnEdit, btnDelete);
    tdAcciones.append(actionsWrap);

    tr.append(tdId, thNombre, tdDesc, tdPrecio, tdAcciones);
    els.tbody.append(tr);
  }
}

async function fetchProductos() {
  setLoading(true);
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error(`Error ${res.status} al cargar productos`);
    state.productos = await res.json();
    renderProductos();
  } catch (err) {
    showBanner(err.message || 'No se pudo conectar con la API.', 'error');
    els.emptyState.hidden = false;
  } finally {
    setLoading(false);
  }
}

function resetProductForm() {
  els.productForm.reset();
  els.productId.value = '';
  els.formServerError.hidden = true;
  els.formServerError.textContent = '';
  for (const el of els.productForm.querySelectorAll('input, textarea')) {
    el.setAttribute('aria-invalid', 'false');
    el.classList.remove('user-invalid-fallback', 'user-valid-fallback');
  }
}

function openCreateModal() {
  resetProductForm();
  els.productDialogTitle.textContent = 'Nuevo producto';
  els.btnSaveProduct.textContent = 'Crear producto';
  els.productDialog.showModal();
  els.productName.focus();
}

function openEditModal(producto) {
  resetProductForm();
  els.productDialogTitle.textContent = `Editar producto #${producto.id}`;
  els.btnSaveProduct.textContent = 'Guardar cambios';
  els.productId.value = String(producto.id);
  els.productName.value = producto.nombre ?? '';
  els.productDescription.value = producto.descripcion ?? '';
  els.productPrice.value = producto.precio ?? '';
  els.productDialog.showModal();
  els.productName.focus();
}

function openDeleteModal(producto) {
  state.pendingDeleteId = producto.id;
  els.deleteDialogMessage.textContent = `Se eliminará "${producto.nombre}" (ID ${producto.id}). Esta acción no se puede deshacer.`;
  els.deleteDialog.showModal();
}

async function handleSaveProduct(event) {
  event.preventDefault();
  els.formServerError.hidden = true;

  if (!els.productForm.checkValidity()) {
    const firstInvalid = els.productForm.querySelector(':invalid');
    if (firstInvalid) firstInvalid.focus();
    return;
  }

  const id = els.productId.value.trim();
  const payload = {
    nombre: els.productName.value.trim(),
    descripcion: els.productDescription.value.trim(),
    precio: Number(els.productPrice.value),
  };

  els.btnSaveProduct.disabled = true;

  try {
    const isEdit = Boolean(id);
    const res = await fetch(isEdit ? `${API_URL}/${id}` : API_URL, {
      method: isEdit ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || `Error ${res.status} al guardar el producto`);
    }

    els.productDialog.close();
    showBanner(isEdit ? 'Producto actualizado correctamente.' : 'Producto creado correctamente.', 'success');
    await fetchProductos();
  } catch (err) {
    els.formServerError.textContent = err.message || 'Ocurrió un error al guardar.';
    els.formServerError.hidden = false;
  } finally {
    els.btnSaveProduct.disabled = false;
  }
}

async function handleDeleteConfirm() {
  const action = els.deleteDialog.returnValue;
  els.deleteDialog.returnValue = '';
  const id = state.pendingDeleteId;
  state.pendingDeleteId = null;

  if (action !== 'confirm' || !id) return;

  try {
    const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error(`Error ${res.status} al eliminar el producto`);
    showBanner('Producto eliminado correctamente.', 'success');
    await fetchProductos();
  } catch (err) {
    showBanner(err.message || 'No se pudo eliminar el producto.', 'error');
  }
}

// Sincronización de aria-invalid con :user-invalid
const syncAria = (el) => {
  if (!el.matches?.('input, select, textarea')) return;
  const isInvalid = CSS.supports('selector(:user-invalid)')
    ? el.matches(':user-invalid')
    : !el.validity.valid && el.classList.contains('user-invalid-fallback');
  el.setAttribute('aria-invalid', isInvalid ? 'true' : 'false');
};

els.productForm.addEventListener('blur', (e) => {
  if (!CSS.supports('selector(:user-invalid)') && e.target.checkValidity) {
    e.target.classList.toggle('user-invalid-fallback', !e.target.validity.valid);
    e.target.classList.toggle('user-valid-fallback', e.target.validity.valid);
  }
  syncAria(e.target);
}, true);

els.productForm.addEventListener('input', (e) => {
  if (!CSS.supports('selector(:user-invalid)') && e.target.classList.contains('user-invalid-fallback')) {
    e.target.classList.toggle('user-invalid-fallback', !e.target.validity.valid);
    e.target.classList.toggle('user-valid-fallback', e.target.validity.valid);
  }
  syncAria(e.target);
});

els.productForm.addEventListener('invalid', (e) => {
  if (!CSS.supports('selector(:user-invalid)')) {
    e.target.classList.add('user-invalid-fallback');
  }
  syncAria(e.target);
}, true);

els.btnNew.addEventListener('click', openCreateModal);
els.btnEmptyCreate.addEventListener('click', openCreateModal);
els.btnRefresh.addEventListener('click', fetchProductos);
els.searchInput.addEventListener('input', renderProductos);

els.btnCloseProductDialog.addEventListener('click', () => els.productDialog.close());
els.btnCancelProduct.addEventListener('click', () => els.productDialog.close());
els.productForm.addEventListener('submit', handleSaveProduct);
els.deleteDialog.addEventListener('close', handleDeleteConfirm);

fetchProductos();
