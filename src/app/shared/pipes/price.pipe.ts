import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'price',
})
export class PricePipe implements PipeTransform {
  transform(price: number, currency: string = 'RUB'): string {
    if (price === 0) return 'Бесплатно';

    const formatted = new Intl.NumberFormat('ru-RU').format(price);

    const symbols: Record<string, string> = {
      RUB: '₽',
      USD: '$',
      EUR: '€',
    };

    return `${formatted} ${symbols[currency] ?? currency}`;
  }
}
