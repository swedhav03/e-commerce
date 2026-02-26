# 🌸 Bloom & Stem - Flower Shop E-Commerce Website

A beautiful, modern e-commerce website for a flower shop, built with HTML, CSS, and JavaScript. This project features a complete multi-page application with product catalog, checkout flow, and responsive design.

## 📋 Features

### Pages Included
1. **Home Page** (`index.html`) - Hero section with specialties and features
2. **Products Page** (`products.html`) - Filterable product gallery with "Deal of the Day"
3. **About Page** (`about.html`) - Company story and values
4. **Reviews Page** (`reviews.html`) - Customer testimonials and contact information
5. **Checkout Page** (`checkout.html`) - Order form with Google Pay integration
6. **Confirmation Page** (`confirmation.html`) - Order success page

### Key Features
- ✨ Modern, clean design with green accent color (#13ec5b)
- 📱 Fully responsive mobile-first design
- 🎨 Smooth animations and transitions
- 🛒 Shopping cart functionality with localStorage
- 🔍 Product filtering by category
- 📝 Form validation
- 🎯 Intersection Observer for scroll animations
- 🌐 SEO-optimized with proper meta tags
- ♿ Accessible design with ARIA labels

## 🚀 Getting Started

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, Edge)
- A local web server (optional, but recommended)

### Installation

1. **Clone or download** this project to your local machine

2. **Add Product Images** (Important!)
   The website references images in the `assets/` folder. You need to add the following images:
   
   ```
   assets/
   ├── hero-flowers.jpg          (Hero section - elegant flower arrangement)
   ├── velvet-crimson.jpg         (Product - red roses)
   ├── white-elegance.jpg         (Product - white lilies)
   ├── spring-meadow.jpg          (Product - colorful tulips)
   ├── morning-dew.jpg            (Product - pink roses)
   ├── majestic-orchids.jpg       (Deal of the day - purple orchids)
   └── about-story.jpg            (About page - flower shop interior)
   ```

   **Image Recommendations:**
   - Use high-quality images (at least 1200px wide)
   - Optimize for web (compress to reduce file size)
   - Use JPG format for photos
   - Maintain consistent aspect ratios

3. **Run the Website**
   
   **Option A: Using a Local Server (Recommended)**
   ```bash
   # Using Python 3
   python -m http.server 8000
   
   # Using Node.js (http-server)
   npx http-server
   
   # Using PHP
   php -S localhost:8000
   ```
   Then open `http://localhost:8000` in your browser

   **Option B: Direct File Opening**
   Simply open `index.html` in your web browser (some features may be limited)

## 📁 Project Structure

```
e-commerce-mini/
├── index.html              # Home page
├── products.html           # Products gallery
├── about.html             # About us page
├── reviews.html           # Reviews and contact
├── checkout.html          # Checkout form
├── confirmation.html      # Order confirmation
├── styles.css             # All CSS styles
├── script.js              # JavaScript functionality
├── assets/                # Images folder
│   └── (add your images here)
└── README.md             # This file
```

## 🎨 Design System

### Color Palette
- **Primary Color:** `#13ec5b` (Vibrant Green)
- **Primary Dark:** `#0fc04a`
- **Primary Light:** `#6fff96`
- **Text Primary:** `#1a1a1a`
- **Text Secondary:** `#666666`
- **Background:** `#ffffff`
- **Background Secondary:** `#f8f9fa`

### Typography
- **Font Family:** Plus Jakarta Sans (Google Fonts)
- **Font Weights:** 300, 400, 500, 600, 700, 800

### Border Radius
- Small: 4px
- Medium: 8px
- Large: 12px
- Extra Large: 16px

## 🛠️ Customization

### Changing Colors
Edit the CSS variables in `styles.css`:
```css
:root {
    --primary-color: #13ec5b;  /* Change this to your brand color */
    --primary-dark: #0fc04a;
    /* ... other variables */
}
```

### Adding New Products
1. Open `products.html`
2. Copy a product card
3. Update the image, name, price, and category
4. Add the corresponding image to the `assets/` folder

### Modifying Navigation
Edit the navigation menu in each HTML file's `<nav>` section

## 📱 Responsive Breakpoints

- **Desktop:** > 768px
- **Mobile:** ≤ 768px

The design uses CSS Grid and Flexbox for responsive layouts.

## 🔧 JavaScript Features

### Cart Functionality
- Items are stored in `localStorage`
- Add to cart with visual feedback
- Cart notification animation

### Product Filtering
- Filter products by category (All, Roses, Lilies, Tulips, Sunflowers)
- Smooth fade animations

### Form Handling
- Client-side validation
- Order data stored in `localStorage`
- Redirect to confirmation page

### Animations
- Scroll-triggered animations using Intersection Observer
- Smooth transitions on hover
- Mobile menu animations

## 🌐 Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## 📝 To-Do / Future Enhancements

- [ ] Add real payment gateway integration
- [ ] Implement backend API for order processing
- [ ] Add product detail pages
- [ ] Create shopping cart page
- [ ] Add user authentication
- [ ] Implement product search functionality
- [ ] Add product reviews system
- [ ] Create admin dashboard
- [ ] Add email notifications
- [ ] Implement inventory management

## 🎯 Performance Tips

1. **Optimize Images:**
   - Use WebP format for better compression
   - Implement lazy loading for images
   - Use responsive images with `srcset`

2. **Minify Assets:**
   - Minify CSS and JavaScript for production
   - Use a build tool like Webpack or Vite

3. **Caching:**
   - Implement service workers for offline functionality
   - Use browser caching headers

## 📄 License

This project is open source and available for personal and commercial use.

## 🤝 Contributing

Feel free to fork this project and customize it for your needs!

## 📧 Support

For questions or issues, please create an issue in the repository.

---

**Built with ❤️ for flower lovers everywhere** 🌺🌸🌼🌻🌷

## 🖼️ Where to Find Free Flower Images

Since the image generation quota was exhausted, here are recommended sources for high-quality, free flower images:

### Free Stock Photo Websites:
1. **Unsplash** (https://unsplash.com/s/photos/flowers)
   - Search for: "roses", "lilies", "tulips", "orchids", "flower arrangement"
   
2. **Pexels** (https://www.pexels.com/search/flowers/)
   - High-quality, free-to-use images
   
3. **Pixabay** (https://pixabay.com/images/search/flowers/)
   - Large collection of flower images

### Recommended Search Terms:
- "elegant flower arrangement"
- "red roses bouquet"
- "white lilies"
- "spring tulips"
- "purple orchids"
- "flower shop interior"
- "fresh flowers"

### Image Specifications:
- **Minimum Width:** 1200px
- **Format:** JPG or WebP
- **Aspect Ratio:** 4:3 or 16:9 for hero images, 1:1 for product images
- **File Size:** Compress to under 500KB per image

Simply download the images and rename them to match the filenames in the code!
