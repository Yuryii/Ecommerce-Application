import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ProductCategory } from 'src/app/_model/Product/ProductCategory';
import { ProductService } from 'src/app/_service/product.service';

@Component({
  selector: 'app-category-list',
  templateUrl: './category-list.component.html',
  styleUrls: ['./category-list.component.css']
})
export class CategoryListComponent implements OnInit {
  Categories: ProductCategory[] = [];
  pagedCategories: ProductCategory[] = [];
  currentPage = 1;
  itemsPerPage = 8;
  totalPages = 1;

  constructor(private productService: ProductService, private router: Router) {}

  ngOnInit(): void {
    this.getCategoryList();
  }

  getCategoryList() {
    this.productService.getcategory().subscribe({
      next: category => {
        this.Categories = category ?? [];
        this.totalPages = Math.ceil(this.Categories.length / this.itemsPerPage);
        this.updatePagedCategories();
      }
    });
  }

  updatePagedCategories() {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    this.pagedCategories = this.Categories.slice(start, end);
  }

  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.updatePagedCategories();
    }
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePagedCategories();
    }
  }

  navigateToProductSearchResult(categoryId: string | undefined) {
    const trimmedValue = categoryId!.trim();
      this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
        this.router.navigate(['/product-search-result'], {
          state: { categoryIdSearchQuery: trimmedValue },
        });
      }); 
  }

}
