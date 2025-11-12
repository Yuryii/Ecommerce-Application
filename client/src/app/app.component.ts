import {Component, OnInit, Renderer2} from '@angular/core';
import {AccountService} from './_service/account.service';
import { User } from './_model/User';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  title = 'Chợ DNTU';

  constructor(private accountService: AccountService,
    private titleService: Title,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private renderer: Renderer2
  ) {
  }

  ngOnInit(): void {
    this.setCurrentUser();
    this.setTitle();
    this.disableScrollForMessages();
  }

  setCurrentUser() {
    var userString = localStorage.getItem('user');

    if (userString != null) {
      var user: User = JSON.parse(userString);
      this.accountService.setCurrentUser(user)
    }
  }

  setTitle(){
    this.router.events
      .pipe(
        filter(event => event instanceof NavigationEnd),
        map(() => {
          let route = this.activatedRoute;
          while (route.firstChild) route = route.firstChild;
          return route.snapshot.data['title'] || 'Chợ DNTU - Nơi Mua Bán Hàng Chất Lượng, Uy Tín Hàng Đầu Việt Nam';
        })
      )
      .subscribe(title => {
        this.titleService.setTitle(title);
      });
  }

  disableScrollForMessages(){
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        if (event.urlAfterRedirects.includes('/messages')) {
          this.renderer.addClass(document.body, 'no-scroll');
        } else {
          this.renderer.removeClass(document.body, 'no-scroll');
        }
      });
  }
}
