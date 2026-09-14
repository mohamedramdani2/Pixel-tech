// ==========================================
// Pixel Tech - Data Module
// Complete product database & localStorage helpers
// ==========================================

const DEFAULT_PRODUCTS = [
  {
    id: 1,
    name: "Pixel Tech Quantum X1 Gaming PC",
    category: "Gaming PCs",
    brand: "Pixel Tech",
    price: 500000,
    oldPrice: 580000,
    rating: 4.8,
    stock: 15,
    image: "img/prod-gaming-pc.png",
    images: ["img/prod-gaming-pc.png", "img/prod-mini-pc.png", "img/prod-cooler.png"],
    specs: { CPU: "Intel Core i9-14900K", GPU: "RTX 4090 24GB", RAM: "64GB DDR5-6000", Storage: "2TB NVMe Gen5 SSD", PSU: "1000W 80+ Platinum", Cooling: "360mm AIO Liquid" },
    description: "The ultimate gaming powerhouse. The Quantum X1 features the latest Intel Core i9 processor paired with NVIDIA's flagship RTX 4090 graphics card. With 64GB of blazing-fast DDR5 memory and Gen5 NVMe storage, experience gaming at its absolute peak.",
    featured: true,
    flashSale: true,
    flashPrice: 460000,
    flashEnds: new Date(Date.now() + 48 * 3600 * 1000).toISOString()
  },
  {
    id: 2,
    name: "Apex Blade Pro Gaming Laptop",
    category: "Laptops",
    brand: "Apex",
    price: 380000,
    oldPrice: 440000,
    rating: 4.7,
    stock: 23,
    image: "img/prod-laptop.png",
    images: ["img/prod-laptop.png", "img/prod-tablet.png"],
    specs: { CPU: "Intel Core i7-14700HX", GPU: "RTX 4070 8GB Laptop", RAM: "32GB DDR5-5200", Display: "16\" QHD+ 240Hz", Storage: "1TB NVMe SSD", Battery: "99Wh" },
    description: "Dominate everywhere with the Apex Blade Pro. Featuring a stunning 16-inch QHD+ 240Hz display and RTX 4070 graphics, this laptop delivers desktop-class performance in a sleek, portable chassis.",
    featured: true,
    flashSale: false
  },
  {
    id: 3,
    name: "NVIDIA RTX 4090 Founders Edition",
    category: "Graphics Cards",
    brand: "NVIDIA",
    price: 320000,
    oldPrice: 360000,
    rating: 4.9,
    stock: 8,
    image: "img/prod-gpu.png",
    images: ["img/prod-gpu.png", "img/prod-cooler.png"],
    specs: { "CUDA Cores": "16384", "Boost Clock": "2.52 GHz", "Memory": "24GB GDDR6X", "TDP": "450W", "Ports": "3x DP 1.4a, 1x HDMI 2.1a", "Power Connectors": "1x 16-pin" },
    description: "The most powerful GeForce GPU ever created. DLSS 3 with Frame Generation delivers breakthrough performance and AI-enhanced graphics. Experience fully ray-traced worlds with unprecedented detail.",
    featured: true,
    flashSale: true,
    flashPrice: 300000,
    flashEnds: new Date(Date.now() + 24 * 3600 * 1000).toISOString()
  },
  {
    id: 4,
    name: "Intel Core i9-14900K Processor",
    category: "Processors",
    brand: "Intel",
    price: 118000,
    oldPrice: 130000,
    rating: 4.6,
    stock: 42,
    image: "img/prod-cpu.png",
    images: ["img/prod-cpu.png", "img/prod-motherboard.png"],
    specs: { Cores: "24 (8P+16E)", Threads: "32", "Base Clock": "3.2 GHz", "Boost Clock": "6.0 GHz", Cache: "36MB Intel Smart Cache", TDP: "125W / 253W" },
    description: "Intel's fastest gaming processor reaches 6.0 GHz. With 24 cores and 32 threads, the 14900K handles anything from competitive gaming to heavy content creation workloads with ease.",
    featured: true,
    flashSale: false
  },
  {
    id: 5,
    name: "Spectrum Ultra 27\" 4K 144Hz Monitor",
    category: "Monitors",
    brand: "Spectrum",
    price: 140000,
    oldPrice: 170000,
    rating: 4.5,
    stock: 31,
    image: "img/prod-monitor.png",
    images: ["img/prod-monitor.png", "img/prod-ultrawide.png"],
    specs: { Resolution: "3840 x 2160", Refresh: "144Hz", Panel: "Fast IPS", Response: "1ms GTG", HDR: "DisplayHDR 600", Color: "98% DCI-P3" },
    description: "Crystal clear 4K gaming at 144Hz. The Spectrum Ultra combines a stunning Fast IPS panel with 1ms response time and DisplayHDR 600 for breathtaking visuals in every game.",
    featured: true,
    flashSale: true,
    flashPrice: 120000,
    flashEnds: new Date(Date.now() + 72 * 3600 * 1000).toISOString()
  },
  {
    id: 6,
    name: "Chroma Strike RGB Mechanical Keyboard",
    category: "Keyboards",
    brand: "Chroma",
    price: 30000,
    oldPrice: 36000,
    rating: 4.4,
    stock: 67,
    image: "img/prod-keyboard.png",
    images: ["img/prod-keyboard.png", "img/prod-mouse.png"],
    specs: { Switches: "Chroma Red Linear", Layout: "75% Compact", Connection: "USB-C / Bluetooth 5.1", Battery: "200 hours", Lighting: "Per-key RGB", Keycaps: "PBT Double-shot" },
    description: "Premium 75% mechanical keyboard with Chroma Red linear switches. Per-key RGB lighting, hot-swappable PCB, and 200-hour wireless battery life make this the perfect gaming companion.",
    featured: false,
    flashSale: false
  },
  {
    id: 7,
    name: "Quantum Phone X5 Pro",
    category: "Smartphones",
    brand: "Pixel Tech",
    price: 240000,
    oldPrice: 260000,
    rating: 4.7,
    stock: 55,
    image: "img/prod-phone.png",
    images: ["img/prod-phone.png", "img/prod-hub.png"],
    specs: { Chipset: "Snapdragon 8 Gen 3", Display: "6.8\" AMOLED 120Hz", RAM: "16GB LPDDR5X", Storage: "512GB UFS 4.0", Camera: "200MP Main + 50MP Ultra", Battery: "5500mAh" },
    description: "The Quantum Phone X5 Pro pushes mobile gaming to new heights. Snapdragon 8 Gen 3, 200MP camera system, and a stunning 120Hz AMOLED display wrapped in aerospace-grade titanium.",
    featured: true,
    flashSale: false
  },
  {
    id: 8,
    name: "Nexus Pro X Gaming Console",
    category: "Consoles",
    brand: "Nexus",
    price: 100000,
    oldPrice: 110000,
    rating: 4.6,
    stock: 18,
    image: "img/prod-console.png",
    images: ["img/prod-console.png", "img/prod-controller.png"],
    specs: { Chipset: "Custom Zen 4 + RDNA 3", GPU: "12 TFLOPS", RAM: "16GB GDDR6", Storage: "1TB Custom SSD", RayTracing: "Hardware Accelerated", Resolution: "Up to 4K 120fps" },
    description: "Next-gen gaming console with custom Zen 4 and RDNA 3 architecture. Hardware-accelerated ray tracing, 4K 120fps gaming, and instant load times with the custom SSD.",
    featured: false,
    flashSale: true,
    flashPrice: 90000,
    flashEnds: new Date(Date.now() + 36 * 3600 * 1000).toISOString()
  },
  {
    id: 9,
    name: "Phantom X Ultra Gaming Mouse",
    category: "Mice",
    brand: "Phantom",
    price: 18000,
    oldPrice: 22000,
    rating: 4.5,
    stock: 89,
    image: "img/prod-mouse.png",
    images: ["img/prod-mouse.png", "img/prod-mousepad.png"],
    specs: { Sensor: "PAW 3395 26K DPI", Switches: "Optical 80M clicks", Weight: "58g Ultralight", Connection: "2.4GHz / BT / Wired", Battery: "120 hours", Polling: "4000Hz" },
    description: "Ultra-lightweight at just 58g with the PAW 3395 26K DPI sensor. 4000Hz polling rate delivers sub-millisecond response times. The perfect mouse for competitive gaming.",
    featured: false,
    flashSale: false
  },
  {
    id: 10,
    name: "Echo Surround Pro Gaming Headset",
    category: "Headsets",
    brand: "Echo",
    price: 36000,
    oldPrice: 44000,
    rating: 4.3,
    stock: 45,
    image: "img/prod-headset.png",
    images: ["img/prod-headset.png", "img/prod-mic.png"],
    specs: { Drivers: "50mm Neodymium", Response: "5Hz-40kHz", Mic: "Detachable Boom", Connection: "USB-C / 3.5mm", Surround: "DTS Headphone:X", Weight: "320g" },
    description: "Immersive 7.1 surround sound with 50mm neodymium drivers. The detachable noise-canceling microphone and memory foam ear cushions ensure comfort during marathon gaming sessions.",
    featured: false,
    flashSale: false
  },
  {
    id: 11,
    name: "Vortex DDR5-6000 64GB Kit",
    category: "PC Components",
    brand: "Vortex",
    price: 60000,
    oldPrice: 70000,
    rating: 4.6,
    stock: 72,
    image: "img/prod-ram.png",
    images: ["img/prod-ram.png", "img/prod-motherboard.png"],
    specs: { Capacity: "64GB (2x32GB)", Speed: "DDR5-6000", Timings: "CL30-38-38-96", Voltage: "1.35V", Cooling: "Aluminum Heatsink RGB", XMP: "Intel XMP 3.0 Ready" },
    description: "Blazing fast DDR5-6000 memory with ultra-tight CL30 timings. The massive 64GB capacity handles the most demanding games and creative workflows with headroom to spare.",
    featured: false,
    flashSale: true,
    flashPrice: 50000,
    flashEnds: new Date(Date.now() + 18 * 3600 * 1000).toISOString()
  },
  {
    id: 12,
    name: "Specter NVMe Gen5 2TB SSD",
    category: "PC Components",
    brand: "Specter",
    price: 66000,
    oldPrice: 80000,
    rating: 4.7,
    stock: 38,
    image: "img/prod-ssd.png",
    images: ["img/prod-ssd.png", "img/prod-motherboard.png"],
    specs: { Interface: "PCIe 5.0 x4", Read: "14,000 MB/s", Write: "11,800 MB/s", Controller: "Phison E26", NAND: "3D TLC", Endurance: "1400 TBW" },
    description: "Break the speed barrier with PCIe 5.0. 14,000 MB/s read speeds make game loading instant and file transfers fly. The Phison E26 controller ensures sustained performance.",
    featured: false,
    flashSale: false
  },
  {
    id: 13,
    name: "Dragon X870E Gaming Motherboard",
    category: "PC Components",
    brand: "Dragon",
    price: 90000,
    oldPrice: 100000,
    rating: 4.5,
    stock: 22,
    image: "img/prod-motherboard.png",
    images: ["img/prod-motherboard.png", "img/prod-cpu.png"],
    specs: { Socket: "AM5", Chipset: "X870E", VRM: "18+2+2 Phase", Memory: "4x DDR5-8000+", PCIe: "2x Gen5 x16", Network: "WiFi 7 + 10GbE" },
    description: "The ultimate AM5 platform with an 18-phase VRM ready for the most demanding CPUs. Dual PCIe 5.0 x16 slots, WiFi 7, and 10GbE networking make this the foundation of any dream build.",
    featured: false,
    flashSale: false
  },
  {
    id: 14,
    name: "Titan Ergo RGB Gaming Chair",
    category: "PC Components",
    brand: "Titan",
    price: 80000,
    oldPrice: 100000,
    rating: 4.4,
    stock: 15,
    image: "img/prod-chair.png",
    images: ["img/prod-chair.png", "img/prod-lamp.png"],
    specs: { Material: "Premium PU Leather", Frame: "Steel", Recline: "165 degrees", Armrests: "4D Adjustable", Weight: "150kg capacity", Warranty: "5 Years" },
    description: "Ergonomic gaming chair with 4D armrests and 165-degree recline. Premium PU leather over a steel frame supports up to 150kg. The built-in RGB strips sync with your setup.",
    featured: false,
    flashSale: true,
    flashPrice: 70000,
    flashEnds: new Date(Date.now() + 60 * 3600 * 1000).toISOString()
  },
  {
    id: 15,
    name: "Visionary Stream Pro 4K Webcam",
    category: "PC Components",
    brand: "Visionary",
    price: 26000,
    oldPrice: 32000,
    rating: 4.3,
    stock: 53,
    image: "img/prod-webcam.png",
    images: ["img/prod-webcam.png", "img/prod-cam4k.png"],
    specs: { Resolution: "4K @ 30fps / 1080p @ 60fps", Lens: "Sony STARVIS Sensor", FOV: "90 degrees", Focus: "Auto with AI Tracking", Mic: "Dual Noise-Canceling", Privacy: "Built-in Shutter" },
    description: "Crystal clear 4K streaming with Sony STARVIS sensor. AI-powered auto-tracking keeps you in frame, while dual noise-canceling mics ensure your voice comes through perfectly.",
    featured: false,
    flashSale: false
  },
  {
    id: 16,
    name: "Volt 850W 80+ Gold PSU",
    category: "PC Components",
    brand: "Volt",
    price: 24000,
    oldPrice: 28000,
    rating: 4.5,
    stock: 64,
    image: "img/prod-psu.png",
    images: ["img/prod-psu.png", "img/prod-motherboard.png"],
    specs: { Wattage: "850W", Efficiency: "80+ Gold", Modular: "Full Modular", Fan: "135mm Fluid Dynamic", Rails: "Single +12V", Warranty: "10 Years" },
    description: "Rock-solid power delivery with 80+ Gold efficiency. Fully modular design with braided cables keeps your build clean. The 135mm fluid dynamic fan runs whisper quiet under load.",
    featured: false,
    flashSale: false
  },
  {
    id: 17,
    name: "Glacier 360 Pro AIO Liquid Cooler",
    category: "PC Components",
    brand: "Glacier",
    price: 38000,
    oldPrice: 46000,
    rating: 4.6,
    stock: 29,
    image: "img/prod-cooler.png",
    images: ["img/prod-cooler.png", "img/prod-gaming-pc.png"],
    specs: { Radiator: "360mm", Fans: "3x 120mm ARGB", Pump: "Ceramic Bearing", TDP: "350W+", Display: "2.1\" LCD Screen", Compatibility: "Intel LGA1700 / AM5" },
    description: "Premium 360mm AIO with a built-in 2.1-inch LCD screen for real-time stats. The ceramic bearing pump and high-static pressure fans handle 350W+ CPUs with ease.",
    featured: false,
    flashSale: false
  },
  {
    id: 18,
    name: "Fusion Pro Wireless Controller",
    category: "Controllers",
    brand: "Fusion",
    price: 16000,
    oldPrice: 20000,
    rating: 4.4,
    stock: 81,
    image: "img/prod-controller.png",
    images: ["img/prod-controller.png", "img/prod-console.png"],
    specs: { Connection: "2.4GHz / BT / Wired", Battery: "40 hours", Features: "Hall Effect Joysticks", Triggers: "Hair Trigger Mode", Weight: "280g", Compatibility: "PC / Console / Mobile" },
    description: "Precision gaming with Hall Effect joysticks that never drift. Hair trigger mode for competitive FPS gaming. 40-hour battery life and universal compatibility across all platforms.",
    featured: false,
    flashSale: false
  },
  {
    id: 19,
    name: "Horizon 49\" UltraWide Curved Monitor",
    category: "Monitors",
    brand: "Horizon",
    price: 260000,
    oldPrice: 300000,
    rating: 4.7,
    stock: 12,
    image: "img/prod-ultrawide.png",
    images: ["img/prod-ultrawide.png", "img/prod-monitor.png"],
    specs: { Resolution: "5120 x 1440", Refresh: "240Hz", Panel: "QD-OLED", Response: "0.03ms GTG", HDR: "DisplayHDR True Black 400", Curve: "1800R" },
    description: "Immersive 49-inch QD-OLED ultrawide with 240Hz refresh rate. The 1800R curve wraps around your vision, while 0.03ms response time eliminates ghosting completely.",
    featured: true,
    flashSale: false
  },
  {
    id: 20,
    name: "QuantumNet AXE11000 WiFi 6E Router",
    category: "Accessories",
    brand: "QuantumNet",
    price: 110000,
    oldPrice: 130000,
    rating: 4.5,
    stock: 19,
    image: "img/prod-router.png",
    images: ["img/prod-router.png", "img/prod-wifi-card.png"],
    specs: { WiFi: "WiFi 6E AXE11000", Bands: "Tri-Band 2.4/5/6GHz", Ports: "1x 10GbE WAN, 4x 2.5GbE LAN", Antennas: "8x High-Gain", CPU: "Quad-core 2.0GHz", Coverage: "3000 sq ft" },
    description: "Blazing fast WiFi 6E with a combined 11Gbps speed. The 10GbE WAN port ensures your internet connection never bottlenecks. 8 high-gain antennas blanket 3000 sq ft in coverage.",
    featured: false,
    flashSale: true,
    flashPrice: 100000,
    flashEnds: new Date(Date.now() + 12 * 3600 * 1000).toISOString()
  },
  {
    id: 21,
    name: "Nova Mini ITX Gaming PC",
    category: "Gaming PCs",
    brand: "Pixel Tech",
    price: 300000,
    oldPrice: 340000,
    rating: 4.5,
    stock: 20,
    image: "img/prod-mini-pc.png",
    images: ["img/prod-mini-pc.png", "img/prod-gaming-pc.png"],
    specs: { CPU: "AMD Ryzen 7 7800X3D", GPU: "RTX 4070 Super 12GB", RAM: "32GB DDR5-5600", Storage: "1TB NVMe SSD", PSU: "750W SFX", Cooling: "240mm AIO" },
    description: "Compact powerhouse in a Mini-ITX form factor. The Ryzen 7 7800X3D with 3D V-Cache delivers incredible gaming performance, while the RTX 4070 Super handles ray tracing with ease.",
    featured: false,
    flashSale: false
  },
  {
    id: 22,
    name: "Immersio VR Elite Headset",
    category: "Consoles",
    brand: "Immersio",
    price: 180000,
    oldPrice: 200000,
    rating: 4.4,
    stock: 16,
    image: "img/prod-vr.png",
    images: ["img/prod-vr.png", "img/prod-controller.png"],
    specs: { Resolution: "Dual 4K OLED", Refresh: "120Hz", FOV: "110 degrees", Tracking: "Inside-out 6DoF", Controllers: "Precision Touch", Connection: "Wireless PC VR" },
    description: "Step into new worlds with dual 4K OLED displays and 120Hz refresh rate. Inside-out 6DoF tracking requires no base stations. Wireless PC VR delivers untethered freedom.",
    featured: false,
    flashSale: false
  },
  {
    id: 23,
    name: "StreamMaster Pro Condenser Mic",
    category: "Microphones",
    brand: "StreamMaster",
    price: 32000,
    oldPrice: 40000,
    rating: 4.6,
    stock: 37,
    image: "img/prod-mic.png",
    images: ["img/prod-mic.png", "img/prod-webcam.png"],
    specs: { Capsule: "25mm Condenser", Pattern: "Cardioid / Omni / Bidirectional", Sample: "24-bit/192kHz", Connection: "USB-C / XLR", Mount: "Shock Mount Included", Lighting: "RGB Ring" },
    description: "Professional-grade condenser microphone with 25mm capsule. Dual USB-C and XLR connections adapt to any setup. The included shock mount and RGB ring light complete your streaming setup.",
    featured: false,
    flashSale: false
  },
  {
    id: 24,
    name: "OmniDock 12-in-1 USB-C Hub",
    category: "Accessories",
    brand: "OmniDock",
    price: 20000,
    oldPrice: 26000,
    rating: 4.3,
    stock: 95,
    image: "img/prod-dock.png",
    images: ["img/prod-dock.png", "img/prod-hub.png"],
    specs: { Ports: "12-in-1", HDMI: "2x 4K@60Hz", USB: "3x USB-A 3.2, 2x USB-C", Network: "2.5GbE", Card: "SD/microSD", Power: "100W PD Pass-through" },
    description: "Expand your laptop with 12 ports including dual 4K HDMI, 2.5GbE ethernet, and 100W power delivery. The aluminum chassis matches any premium laptop perfectly.",
    featured: false,
    flashSale: false
  },
  {
    id: 25,
    name: "Lumina RGB Ambient Desk Lamp",
    category: "Accessories",
    brand: "Lumina",
    price: 14000,
    oldPrice: 18000,
    rating: 4.2,
    stock: 78,
    image: "img/prod-lamp.png",
    images: ["img/prod-lamp.png", "img/prod-chair.png"],
    specs: { LEDs: "Full Spectrum RGBIC", Brightness: "1500 Lumens", Control: "App / Voice / Touch", Sync: "Screen/Music Sync", Height: "Adjustable 15-25\"", Power: "USB-C 30W" },
    description: "Smart ambient lighting that syncs with your screen and music. 1500 lumens of full-spectrum RGBIC light with app, voice, and touch control. The adjustable arm positions light exactly where you need it.",
    featured: false,
    flashSale: false
  }
];

const CATEGORIES = [
  { id: "gaming-pcs", name: "Gaming PCs", icon: "fas fa-desktop", image: "img/prod-gaming-pc.png", count: 2 },
  { id: "laptops", name: "Laptops", icon: "fas fa-laptop", image: "img/prod-laptop.png", count: 2 },
  { id: "graphics-cards", name: "Graphics Cards", icon: "fas fa-microchip", image: "img/prod-gpu.png", count: 1 },
  { id: "processors", name: "Processors", icon: "fas fa-memory", image: "img/prod-cpu.png", count: 1 },
  { id: "monitors", name: "Monitors", icon: "fas fa-tv", image: "img/prod-monitor.png", count: 2 },
  { id: "keyboards", name: "Keyboards", icon: "fas fa-keyboard", image: "img/prod-keyboard.png", count: 1 },
  { id: "mice", name: "Mice", icon: "fas fa-mouse", image: "img/prod-mouse.png", count: 1 },
  { id: "headsets", name: "Headsets", icon: "fas fa-headphones", image: "img/prod-headset.png", count: 1 },
  { id: "controllers", name: "Controllers", icon: "fas fa-gamepad", image: "img/prod-controller.png", count: 1 },
  { id: "microphones", name: "Microphones", icon: "fas fa-microphone", image: "img/prod-mic.png", count: 1 },
  { id: "pc-components", name: "PC Components", icon: "fas fa-tools", image: "img/prod-motherboard.png", count: 5 },
  { id: "smartphones", name: "Smartphones", icon: "fas fa-mobile-alt", image: "img/prod-phone.png", count: 1 },
  { id: "consoles", name: "Consoles", icon: "fas fa-gamepad", image: "img/prod-console.png", count: 3 }
];

// ============================
// LocalStorage Helpers
// ============================

const DB = {
  init() {
    if (!localStorage.getItem("pt_dzd_products")) {
      localStorage.setItem("pt_dzd_products", JSON.stringify(DEFAULT_PRODUCTS));
    }
    if (!localStorage.getItem("pt_dzd_cart")) {
      localStorage.setItem("pt_dzd_cart", JSON.stringify([]));
    }
    if (!localStorage.getItem("pt_dzd_reviews")) {
      localStorage.setItem("pt_dzd_reviews", JSON.stringify({}));
    }
    if (!localStorage.getItem("pt_dzd_orders")) {
      localStorage.setItem("pt_dzd_orders", JSON.stringify([]));
    }
    if (!localStorage.getItem("pt_dzd_categories") || JSON.parse(localStorage.getItem("pt_dzd_categories")).length < CATEGORIES.length) {
      localStorage.setItem("pt_dzd_categories", JSON.stringify(CATEGORIES));
    }
    if (!localStorage.getItem("pt_dzd_flash_sales")) {
      const flashProducts = DEFAULT_PRODUCTS.filter(p => p.flashSale);
      localStorage.setItem("pt_dzd_flash_sales", JSON.stringify(flashProducts));
    }
    if (!localStorage.getItem("pt_dzd_builds")) {
      localStorage.setItem("pt_dzd_builds", JSON.stringify([]));
    }
    if (!localStorage.getItem("pt_dzd_wishlist")) {
      localStorage.setItem("pt_dzd_wishlist", JSON.stringify([]));
    }
    if (!localStorage.getItem("pt_dzd_admin_session")) {
      localStorage.setItem("pt_dzd_admin_session", JSON.stringify({ loggedIn: false }));
    }
  },

  getProducts() {
    return JSON.parse(localStorage.getItem("pt_dzd_products") || "[]");
  },

  getProduct(id) {
    return this.getProducts().find(p => p.id === Number(id));
  },

  saveProducts(products) {
    localStorage.setItem("pt_dzd_products", JSON.stringify(products));
  },

  addProduct(product) {
    const products = this.getProducts();
    product.id = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
    products.push(product);
    this.saveProducts(products);
    return product;
  },

  updateProduct(id, updates) {
    const products = this.getProducts();
    const idx = products.findIndex(p => p.id === Number(id));
    if (idx !== -1) {
      products[idx] = { ...products[idx], ...updates };
      this.saveProducts(products);
      return products[idx];
    }
    return null;
  },

  deleteProduct(id) {
    let products = this.getProducts();
    products = products.filter(p => p.id !== Number(id));
    this.saveProducts(products);
  },

  deleteAllProducts() {
    this.saveProducts([]);
  },

  getCart() {
    return JSON.parse(localStorage.getItem("pt_dzd_cart") || "[]");
  },

  addToCart(productId, qty = 1) {
    const cart = this.getCart();
    const existing = cart.find(item => item.productId === Number(productId));
    if (existing) {
      existing.qty += qty;
    } else {
      cart.push({ productId: Number(productId), qty });
    }
    localStorage.setItem("pt_dzd_cart", JSON.stringify(cart));
    return cart;
  },

  removeFromCart(productId) {
    let cart = this.getCart();
    cart = cart.filter(item => item.productId !== Number(productId));
    localStorage.setItem("pt_dzd_cart", JSON.stringify(cart));
    return cart;
  },

  updateCartQty(productId, qty) {
    const cart = this.getCart();
    const item = cart.find(i => i.productId === Number(productId));
    if (item) {
      item.qty = Math.max(1, qty);
      localStorage.setItem("pt_dzd_cart", JSON.stringify(cart));
    }
    return cart;
  },

  clearCart() {
    localStorage.setItem("pt_dzd_cart", JSON.stringify([]));
  },

  getCartTotal() {
    const cart = this.getCart();
    const products = this.getProducts();
    return cart.reduce((total, item) => {
      const product = products.find(p => p.id === item.productId);
      if (product) {
        const price = product.flashSale && product.flashPrice ? product.flashPrice : product.price;
        return total + (price * item.qty);
      }
      return total;
    }, 0);
  },

  getCartCount() {
    return this.getCart().reduce((sum, item) => sum + item.qty, 0);
  },

  getReviews(productId) {
    const reviews = JSON.parse(localStorage.getItem("pt_dzd_reviews") || "{}");
    return reviews[productId] || [];
  },

  addReview(productId, review) {
    const reviews = JSON.parse(localStorage.getItem("pt_dzd_reviews") || "{}");
    if (!reviews[productId]) reviews[productId] = [];
    review.id = Date.now();
    review.date = new Date().toISOString();
    reviews[productId].push(review);
    localStorage.setItem("pt_dzd_reviews", JSON.stringify(reviews));
    return review;
  },

  getFeaturedProducts() {
    return this.getProducts().filter(p => p.featured);
  },

  getFlashSaleProducts() {
    return this.getProducts().filter(p => p.flashSale);
  },

  getProductsByCategory(category) {
    return this.getProducts().filter(p => p.category === category);
  },

  getCategories() {
    return JSON.parse(localStorage.getItem("pt_dzd_categories") || "[]");
  },

  searchProducts(query) {
    const q = query.toLowerCase();
    return this.getProducts().filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q)
    );
  },

  getOrders() {
    return JSON.parse(localStorage.getItem("pt_dzd_orders") || "[]");
  },

  addOrder(order) {
    const orders = this.getOrders();
    order.id = Date.now();
    order.date = new Date().toISOString();
    orders.push(order);
    localStorage.setItem("pt_dzd_orders", JSON.stringify(orders));
    return order;
  },

  isAdminLoggedIn() {
    const session = JSON.parse(localStorage.getItem("pt_dzd_admin_session") || "{}");
    return session.loggedIn === true;
  },

  loginAdmin(username, password) {
    if (username === "admin" && password === "pixeltech123") {
      localStorage.setItem("pt_dzd_admin_session", JSON.stringify({ loggedIn: true, username, time: Date.now() }));
      return true;
    }
    return false;
  },

  logoutAdmin() {
    localStorage.setItem("pt_dzd_admin_session", JSON.stringify({ loggedIn: false }));
  },

  reset() {
    if (confirm('Are you sure you want to reset the entire database to defaults? This will clear all products, orders, and cart data.')) {
      localStorage.clear();
      location.reload();
    }
  },

  // Stats for admin dashboard
  getStats() {
    const products = this.getProducts();
    const orders = this.getOrders();
    const cart = this.getCart();
    const totalRevenue = orders.reduce((sum, o) => sum + (o.total || 0), 0);
    return {
      totalProducts: products.length,
      totalOrders: orders.length,
      totalRevenue: totalRevenue.toFixed(0),
      cartItems: cart.reduce((sum, i) => sum + i.qty, 0),
      lowStock: products.filter(p => p.stock < 20).length,
      flashSales: products.filter(p => p.flashSale).length
    };
  }
};

// PC Builder presets
const PC_BUILDER_PARTS = {
  CPU: [
    { name: "Intel Core i9-14900K", price: 118000, specs: "24C/32T, 6.0GHz" },
    { name: "Intel Core i7-14700K", price: 84000, specs: "20C/28T, 5.6GHz" },
    { name: "AMD Ryzen 9 7950X3D", price: 120000, specs: "16C/32T, 5.7GHz" },
    { name: "AMD Ryzen 7 7800X3D", price: 74000, specs: "8C/16T, 5.0GHz" }
  ],
  GPU: [
    { name: "NVIDIA RTX 4090 24GB", price: 320000, specs: "24GB GDDR6X" },
    { name: "NVIDIA RTX 4080 Super 16GB", price: 200000, specs: "16GB GDDR6X" },
    { name: "NVIDIA RTX 4070 Ti Super 16GB", price: 160000, specs: "16GB GDDR6X" },
    { name: "AMD RX 7900 XTX 24GB", price: 180000, specs: "24GB GDDR6" }
  ],
  RAM: [
    { name: "64GB DDR5-6000 RGB", price: 60000, specs: "CL30, RGB" },
    { name: "32GB DDR5-5600", price: 26000, specs: "CL36" },
    { name: "32GB DDR5-6000 RGB", price: 32000, specs: "CL30, RGB" },
    { name: "128GB DDR5-5200", price: 100000, specs: "ECC" }
  ],
  Storage: [
    { name: "2TB NVMe Gen5 SSD", price: 66000, specs: "14GB/s Read" },
    { name: "4TB NVMe Gen4 SSD", price: 70000, specs: "7GB/s Read" },
    { name: "1TB NVMe Gen4 SSD", price: 18000, specs: "7GB/s Read" },
    { name: "8TB NVMe Gen4 SSD", price: 160000, specs: "7GB/s Read" }
  ],
  PSU: [
    { name: "1000W 80+ Platinum", price: 40000, specs: "Full Modular" },
    { name: "850W 80+ Gold", price: 24000, specs: "Full Modular" },
    { name: "750W 80+ Gold SFX", price: 28000, specs: "SFX Form Factor" },
    { name: "1200W 80+ Titanium", price: 70000, specs: "Full Modular" }
  ],
  Case: [
    { name: "Quantum X Full Tower", price: 36000, specs: "E-ATX, TG Panel" },
    { name: "Nova Mini ITX Case", price: 26000, specs: "ITX, TG Panel" },
    { name: "Mesh Pro Mid Tower", price: 20000, specs: "ATX, High Airflow" },
    { name: "Stealth Silent Case", price: 30000, specs: "ATX, Sound Dampened" }
  ]
};

const PC_BUILD_PRESETS = {
  Gaming: { CPU: 0, GPU: 0, RAM: 0, Storage: 0, PSU: 0, Case: 0 },
  Streaming: { CPU: 1, GPU: 1, RAM: 1, Storage: 1, PSU: 1, Case: 0 },
  Editing: { CPU: 2, GPU: 2, RAM: 3, Storage: 3, PSU: 2, Case: 0 },
  Budget: { CPU: 3, GPU: 2, RAM: 1, Storage: 2, PSU: 1, Case: 2 }
};

// Initialize database on load
DB.init();

// Expose to global scope
window.DB = DB;
window.PC_BUILDER_PARTS = PC_BUILDER_PARTS;
window.PC_BUILD_PRESETS = PC_BUILD_PRESETS;
window.DEFAULT_PRODUCTS = DEFAULT_PRODUCTS;
window.CATEGORIES = CATEGORIES;
