import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-instructor-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: "instructor-layout.html",
  styleUrl: "instructor-layout.css"
})
export class InstructorLayout {
  private readonly authService = inject(AuthService);

  logout(): void {
    this.authService.logout();
  }
}
