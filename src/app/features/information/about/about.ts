import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../../core/services/product.service';
import { Icon } from '../../../shared/components/icon/icon';
import { FOOTER_CONFIG } from '../../../layouts/footer/data/footer.config';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [RouterLink, Icon],
  templateUrl: './about.html',
  styleUrls: ['../information-page.scss', './about.scss']
})
export class About {
  private readonly catalog = inject(ProductService);
  readonly config = FOOTER_CONFIG;
  private readonly failedImages = signal<readonly string[]>([]);

  readonly heroImage = computed(() => {
    for (const product of this.catalog.products()) {
      const color = product.productDetails?.find(item => item.productVariants.some(variant => variant.quantity > 0))
        ?? product.productDetails?.[0];
      const images = color?.productImages.map(item => item.image) ?? [];
      const front = images.find(image => /front\./i.test(image));
      const candidates = [front ?? '', product.image, ...images, ...(product.images ?? [])];
      const available = candidates.find(image => image && !this.failedImages().includes(image));
      if (available) return available;
    }
    return '';
  });

  imageFailed(image: string): void {
    this.failedImages.update(images => images.includes(image) ? images : [...images, image]);
  }
}
