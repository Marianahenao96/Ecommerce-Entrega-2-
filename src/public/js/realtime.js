const socket = io();

const productGrid = document.getElementById('productGrid');
const form = document.getElementById('productForm');

function renderProducts(products) {
  productGrid.innerHTML = '';
  products.forEach(p => {
    const col = document.createElement('div');
    col.className = 'col';
    const card = document.createElement('div');
    card.className = 'card h-100';
    const imgHtml = p.thumbnails && p.thumbnails[0] ? `<img src="${p.thumbnails[0]}" class="card-img-top" style="height:160px; object-fit:cover;">` : '';
    card.innerHTML = `
      ${imgHtml}
      <div class="card-body">
        <h5 class="card-title">${p.title}</h5>
        <p class="card-text">${p.description}</p>
      </div>
      <ul class="list-group list-group-flush">
        <li class="list-group-item">Precio: $${p.price}</li>
        <li class="list-group-item">Stock: ${p.stock}</li>
        <li class="list-group-item">Categoría: ${p.category}</li>
      </ul>
      <div class="card-body">
        <button class="btn btn-sm btn-danger btn-delete" data-id="${p.id}">Eliminar</button>
      </div>
    `;
    col.appendChild(card);
    productGrid.appendChild(col);

    col.querySelector('.btn-delete').addEventListener('click', () => {
      socket.emit('deleteProduct', p.id);
    });
  });
}

socket.on('products', (products) => {
  renderProducts(products);
});

socket.on('error', (err) => {
  alert(err.message || 'Error del servidor');
});

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const formData = new FormData(form);
  const obj = Object.fromEntries(formData.entries());
  if (obj.thumbnails) {
    obj.thumbnails = obj.thumbnails.split(',').map(s => s.trim()).filter(Boolean);
  } else {
    obj.thumbnails = [];
  }
  socket.emit('newProduct', obj);
  form.reset();
});
