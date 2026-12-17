import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

interface Categoria {
  id: number;
  nombre: string;
  descripcion: string;
}

interface Producto {
  id: number;
  nombre: string;
  precio: number | null;
  categoria_id: number | null;
  categoria_nombre?: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/api';

  categorias: Categoria[] = [];
  productos: Producto[] = [];
  mensajeError = '';
  mensajeExito = '';

  categoriaForm = { nombre: '', descripcion: '' };
  editCategoriaId: number | null = null;

  productoForm = { nombre: '', precio: null as number | null, categoria_id: null as number | null };
  editProductoId: number | null = null;

  ngOnInit(): void {
    this.cargarTodo();
  }

  private notificar(msg: string): void {
    this.mensajeExito = msg;
    setTimeout(() => {
      if (this.mensajeExito === msg) this.mensajeExito = '';
    }, 2500);
  }

  cargarTodo(): void {
    this.mensajeError = '';

    this.http.get<Categoria[]>(`${this.apiUrl}/categorias`).subscribe({
      next: (data) => {
        this.categorias = [...data].sort((a, b) => a.id - b.id);
        if (this.categorias.length === 0) {
          this.productoForm.categoria_id = null;
        } else if (
          !this.productoForm.categoria_id ||
          !this.categorias.some((c) => c.id === this.productoForm.categoria_id)
        ) {
          this.productoForm.categoria_id = this.categorias[0].id;
        }
      },
      error: (err) => {
        this.mensajeError = 'Error al cargar categorías: ' + (err.error?.error || err.message);
      }
    });

    this.http.get<Producto[]>(`${this.apiUrl}/productos`).subscribe({
      next: (data) => {
        this.productos = [...data].sort((a, b) => a.id - b.id);
      },
      error: (err) => {
        this.mensajeError = 'Error al cargar productos: ' + (err.error?.error || err.message);
      }
    });
  }

  guardarCategoria(): void {
    const nombre = this.categoriaForm.nombre.trim();
    const descripcion = this.categoriaForm.descripcion.trim();
    if (!nombre) return;

    if (this.editCategoriaId !== null) {
      this.http
        .put(`${this.apiUrl}/categorias/${this.editCategoriaId}`, { nombre, descripcion })
        .subscribe({
          next: () => {
            this.cancelarCategoria();
            this.cargarTodo();
            this.notificar('Categoría actualizada');
          },
          error: (err) => {
            this.mensajeError = 'Error al actualizar categoría: ' + (err.error?.error || err.message);
          }
        });
    } else {
      this.http.post(`${this.apiUrl}/categorias`, { nombre, descripcion }).subscribe({
        next: () => {
          this.cancelarCategoria();
          this.cargarTodo();
          this.notificar('Categoría creada');
        },
        error: (err) => {
          this.mensajeError = 'Error al crear categoría: ' + (err.error?.error || err.message);
        }
      });
    }
  }

  editarCategoria(cat: Categoria): void {
    this.editCategoriaId = cat.id;
    this.categoriaForm = { nombre: cat.nombre, descripcion: cat.descripcion || '' };
  }

  cancelarCategoria(): void {
    this.editCategoriaId = null;
    this.categoriaForm = { nombre: '', descripcion: '' };
  }

  eliminarCategoria(id: number): void {
    this.http.delete(`${this.apiUrl}/categorias/${id}`).subscribe({
      next: () => {
        if (this.editCategoriaId === id) this.cancelarCategoria();
        this.cargarTodo();
        this.notificar('Categoría eliminada');
      },
      error: (err) => {
        this.mensajeError = 'Error al eliminar categoría: ' + (err.error?.error || err.message);
      }
    });
  }

  guardarProducto(): void {
    const nombre = this.productoForm.nombre.trim();
    const precio = Number(this.productoForm.precio);
    const categoria_id = Number(this.productoForm.categoria_id);

    if (!nombre || isNaN(precio) || precio < 0 || !categoria_id) return;

    if (this.editProductoId !== null) {
      this.http
        .put(`${this.apiUrl}/productos/${this.editProductoId}`, { nombre, precio, categoria_id })
        .subscribe({
          next: () => {
            this.cancelarProducto();
            this.cargarTodo();
            this.notificar('Producto actualizado');
          },
          error: (err) => {
            this.mensajeError = 'Error al actualizar producto: ' + (err.error?.error || err.message);
          }
        });
    } else {
      this.http.post(`${this.apiUrl}/productos`, { nombre, precio, categoria_id }).subscribe({
        next: () => {
          this.cancelarProducto();
          this.cargarTodo();
          this.notificar('Producto creado');
        },
        error: (err) => {
          this.mensajeError = 'Error al crear producto: ' + (err.error?.error || err.message);
        }
      });
    }
  }

  editarProducto(prod: Producto): void {
    this.editProductoId = prod.id;
    this.productoForm = {
      nombre: prod.nombre,
      precio: prod.precio,
      categoria_id: prod.categoria_id
    };
  }

  cancelarProducto(): void {
    this.editProductoId = null;
    this.productoForm = {
      nombre: '',
      precio: null,
      categoria_id: this.categorias[0]?.id ?? null
    };
  }

  eliminarProducto(id: number): void {
    this.http.delete(`${this.apiUrl}/productos/${id}`).subscribe({
      next: () => {
        if (this.editProductoId === id) this.cancelarProducto();
        this.cargarTodo();
        this.notificar('Producto eliminado');
      },
      error: (err) => {
        this.mensajeError = 'Error al eliminar producto: ' + (err.error?.error || err.message);
      }
    });
  }
}
