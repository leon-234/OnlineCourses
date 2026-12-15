import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-progress-bar',
  templateUrl: "progress-bar.html",
  styleUrl: "progress-bar.css"
})
export class ProgressBar {
  readonly percentage = input.required<number>();
  readonly label = input<string>('Прогресс');
}
