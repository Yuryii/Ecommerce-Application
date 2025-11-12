import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-slides',
  templateUrl: './slides.component.html',
  styleUrls: ['./slides.component.css']
})
export class SlidesComponent implements OnInit {

  currentIndex: number = 0;
  constructor() { }

  ngOnInit(): void {
    this.showSlide(this.currentIndex);
  }
   showSlide(index: number) {
    const slider = document.querySelector(".slider");
    const totalSlides = document.querySelectorAll(".slide").length;
    if (index >= totalSlides) this.currentIndex = 0;
    else if (index < 0) this.currentIndex = totalSlides - 1;
    else this.currentIndex = index;
    if (slider instanceof HTMLElement) {
      slider.style.transform = `translateX(${-this.currentIndex * 100}%)`;
    }
}

   prevSlide() {
    this.showSlide(this.currentIndex - 1);
}

   nextSlide() {
    this.showSlide(this.currentIndex + 1);
}

}
