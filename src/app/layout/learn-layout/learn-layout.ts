import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-learn-layout',
  imports: [RouterOutlet, RouterLink],
  templateUrl: "learn-layout.html",
  styleUrl: "learn-layout.css"
})
export class LearnLayout {}
