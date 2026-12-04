document.addEventListener('DOMContentLoaded', function () {
const modal = document.getElementById('photo-modal');
const modalImg = document.getElementById('modal-img');
const closeBtn = document.querySelector('.modal-close');
let openImage = null;
document.addEventListener('site-language-change', () => {
    if (openImage) modalImg.alt = openImage.alt;
});

document.querySelectorAll('.photo-frame img, .intro-photo').forEach(img => {
    img.addEventListener('click', function () {
    modal.style.display = "block";
    openImage = this;
    modalImg.src = this.src;
    modalImg.alt = this.alt;
    });
});

closeBtn.onclick = function () {
    modal.style.display = "none";
};

window.onclick = function (event) {
    if (event.target == modal) {
    modal.style.display = "none";
    }
};

// Enhanced horizontal scrolling for photo collections
document.querySelectorAll('.photo-collection, .album-scroll').forEach(container => {
    container.addEventListener('wheel', function(e) {
        if (e.deltaY !== 0) {
            e.preventDefault();
            container.scrollLeft += e.deltaY;
        }
    });
});
});

const menuToggle = document.getElementById('menu-toggle');
const navLinks = document.querySelector('.nav-links');

if (menuToggle && navLinks) {
  menuToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('active');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  });
}
  
