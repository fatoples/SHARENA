const bcrypt = require('bcryptjs');
const { pool } = require('../../src/config/db');

async function seedDatabase() {
  console.log('🌱 Starting database seeding for SHARENA...');
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Clean existing data
    await client.query(`
      TRUNCATE TABLE admin_logs, booking_status_history, rental_agreements, favorites, product_condition_reports,
      disputes, notifications, reviews, payments, bookings, product_images,
      products, categories, users RESTART IDENTITY CASCADE
    `);

    // 1. Password hashes
    const saltRounds = 10;
    const adminPasswordHash = await bcrypt.hash('Admin123!', saltRounds);
    const ownerPasswordHash = await bcrypt.hash('Owner123!', saltRounds);
    const renterPasswordHash = await bcrypt.hash('Renter123!', saltRounds);

    console.log('Creating users...');
    // 2. Insert Users
    const usersData = [
      // Admin
      ['Admin Utama SHARENA', 'admin@sharena.test', '081234567890', adminPasswordHash, 'ADMIN', 'verified', '/images/avatars/admin-utama.jpg', 'Administrator Sistem SHARENA.'],
      // Owners
      ['Reza Pratama (Camera & Gear)', 'owner@sharena.test', '081211223344', ownerPasswordHash, 'OWNER', 'verified', '/images/avatars/owner-reza.jpg', 'Kolektor fotografi dan videografi profesional di Jakarta Selatan. Senang berbagi peralatan berkualitas.'],
      ['Budi Santoso Outdoor', 'budi.outdoor@sharena.test', '081222334455', ownerPasswordHash, 'OWNER', 'verified', '/images/avatars/owner-budi.jpg', 'Pecinta alam dan pendaki gunung di Bandung. Menyewakan gear camping terawat dan bersih.'],
      ['Citra Lestari Audio & Party', 'citra.event@sharena.test', '081233445566', ownerPasswordHash, 'OWNER', 'verified', '/images/avatars/owner-citra.jpg', 'Penyedia perlengkapan event, lighting, dan sound system ramah kantong di Yogyakarta.'],
      ['Dimas Saputra Tech', 'dimas.tech@sharena.test', '081244556677', ownerPasswordHash, 'OWNER', 'verified', '/images/avatars/owner-dimas.jpg', 'Spesialis rental gadget, proyektor, dan konsol game di Surabaya.'],
      ['Eka Prasetya Tools', 'eka.tools@sharena.test', '081255667788', ownerPasswordHash, 'OWNER', 'verified', '/images/avatars/owner-eka.jpg', 'Penyedia alat perkakas, perbaikan rumah, dan pembersih higienis di Depok.'],
      // Renters
      ['Rian Hidayat (Penyewa Utama)', 'renter@sharena.test', '081399887766', renterPasswordHash, 'RENTER', 'verified', '/images/avatars/renter-rian.jpg', 'Mahasiswa tingkat akhir yang hobi fotografi dan hiking.'],
      ['Nadia Putri', 'nadia.putri@sharena.test', '081388776655', renterPasswordHash, 'RENTER', 'verified', '/images/avatars/renter-nadia.jpg', 'Event organizer freelance yang sering membutuhkan peralatan event tambahan.'],
      ['Agus Wicaksono', 'agus.wicaksono@sharena.test', '081377665544', renterPasswordHash, 'RENTER', 'verified', '/images/avatars/renter-agus.jpg', 'Content creator pemula yang bereksperimen dengan berbagai kamera.'],
      ['Siti Rahmawati', 'siti.rahma@sharena.test', '081366554433', renterPasswordHash, 'RENTER', 'unverified', '/images/avatars/renter-siti.jpg', 'Ibu rumah tangga yang sesekali butuh alat pembersih sofa & karpet.'],
      ['Faris Maulana', 'faris.maulana@sharena.test', '081355443322', renterPasswordHash, 'RENTER', 'verified', '/images/avatars/renter-faris.jpg', 'Pecinta olahraga bersepeda dan marathon akhir pekan.']
    ];

    const insertedUsers = [];
    for (const u of usersData) {
      const res = await client.query(
        `INSERT INTO users (full_name, email, phone, password_hash, role, verification_status, profile_photo, bio)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id, full_name, email, role`,
        u
      );
      insertedUsers.push(res.rows[0]);
    }

    console.log('Creating categories...');
    // 3. Categories
    const categoriesData = [
      ['Elektronik', 'elektronik', 'Proyektor, audio, gadget, tablet, dan konsol game', 'Laptop'],
      ['Kamera & Fotografi', 'kamera', 'Kamera mirrorless, DSLR, lensa, stabilizer, dan drone', 'Camera'],
      ['Outdoor & Camping', 'outdoor-camping', 'Tenda, tas carrier, sleeping bag, nesting, dan kompor portable', 'Tent'],
      ['Olahraga', 'olahraga', 'Sepeda, raket, dumbell, matras yoga, dan perlengkapan olahraga', 'Activity'],
      ['Rumah Tangga', 'rumah-tangga', 'Vacuum cleaner, high pressure washer, tangga teleskopik, dan steamer', 'Home'],
      ['Event & Party', 'event-party', 'Sound system portable, lighting panggung, backdrop, dan mic wireless', 'PartyPopper'],
      ['Produktivitas & Lainnya', 'produktivitas-lainnya', 'Pen tablet, barcode scanner, perkakas tukang, dan genset portable', 'Briefcase']
    ];

    const categoryMap = {};
    for (const c of categoriesData) {
      const res = await client.query(
        `INSERT INTO categories (name, slug, description, icon) VALUES ($1, $2, $3, $4) RETURNING id, slug`,
        c
      );
      categoryMap[res.rows[0].slug] = res.rows[0].id;
    }

    console.log('Creating products...');
    // 4. Products (21 realistic items)
    const ownerReza = 2; // owner@sharena.test
    const ownerBudi = 3;
    const ownerCitra = 4;
    const ownerDimas = 5;
    const ownerEka = 6;

    const productsData = [
      {
        owner_id: ownerReza,
        category_id: categoryMap['kamera'],
        name: 'Sony Alpha A7 III + Lensa 28-70mm Kit',
        slug: 'sony-alpha-a7-iii-kit',
        description: 'Kamera full-frame mirrorless legendaris untuk foto & video profesional. Kondisi sensor bersih, shutter count rendah (di bawah 15.000). Paket lengkap termasuk 2 baterai original Sony NP-FZ100, charger dual, memori SanDisk Extreme Pro 64GB, dan tas kamera Vanguard.',
        price_per_day: 220000,
        deposit_amount: 300000,
        condition: 'Sangat Baik',
        location: 'Jakarta Selatan, DKI Jakarta',
        status: 'active',
        social_price: false,
        est_retail_price: 24000000,
        rules: 'Wajib membawa KTP asli saat serah terima. Hindari penggunaan di air atau debu pekat tanpa pelindung. Pengembalian telat dikenakan denda Rp 50.000/jam.',
        images: [
          '/images/products/sony-alpha-a7-iii-kit-1.jpg',
          '/images/products/sony-alpha-a7-iii-kit-2.jpg'
        ]
      },
      {
        owner_id: ownerReza,
        category_id: categoryMap['kamera'],
        name: 'DJI RS 3 Pro Gimbal Stabilizer',
        slug: 'dji-rs-3-pro-gimbal',
        description: 'Gimbal stabilizer 3-axis kelas sinema dengan payload hingga 4.5kg. Dilengkapi teknologi automated axis locks dan layar sentuh OLED 1.8 inci full-color. Mendukung kamera DSLR maupun kamera sinema mini.',
        price_per_day: 150000,
        deposit_amount: 200000,
        condition: 'Seperti Baru',
        location: 'Jakarta Selatan, DKI Jakarta',
        status: 'active',
        social_price: false,
        est_retail_price: 11000000,
        rules: 'Kalibrasi wajib dilakukan dengan benar sebelum motor dinyalakan. Jangan dipaksakan beban melebihi spesifikasi.',
        images: [
          '/images/products/dji-rs-3-pro-gimbal.jpg'
        ]
      },
      {
        owner_id: ownerReza,
        category_id: categoryMap['kamera'],
        name: 'DJI Mini 3 Pro Drone Combo',
        slug: 'dji-mini-3-pro-drone-combo',
        description: 'Drone ringkas di bawah 249g dengan kemampuan rekam 4K HDR 60fps dan true vertical shooting. Dilengkapi 3 baterai intelligent flight battery (terbang hingga 90 menit total), remote DJI RC dengan layar terintegrasi, dan tas travel.',
        price_per_day: 250000,
        deposit_amount: 350000,
        condition: 'Sangat Baik',
        location: 'Jakarta Selatan, DKI Jakarta',
        status: 'active',
        social_price: false,
        est_retail_price: 13500000,
        rules: 'Penyewa wajib memahami dasar menerbangkan drone. Dilarang menerbangkan di area terlarang/bandara (No Fly Zone). Kerusakan fisik baling-baling ditanggung penyewa.',
        images: [
          '/images/products/dji-mini-3-pro-drone-combo.jpg'
        ]
      },
      {
        owner_id: ownerReza,
        category_id: categoryMap['kamera'],
        name: 'Canon EOS 80D Kit 18-135mm USM [Tarif Sosial Mahasiswa]',
        slug: 'canon-eos-80d-kit-social',
        description: 'Kamera DSLR andalan mahasiswa tugas akhir DKV / Multimedia. Dual Pixel CMOS AF cepat dan akurat. Tarif subsidi khusus untuk mendukung proyek akademik dan edukasi generasi muda.',
        price_per_day: 85000,
        deposit_amount: 100000,
        condition: 'Baik',
        location: 'Jakarta Selatan, DKI Jakarta',
        status: 'active',
        social_price: true,
        est_retail_price: 12000000,
        rules: 'Tarif khusus pelajar/mahasiswa. Mohon perlihatkan Kartu Tanda Mahasiswa (KTM) aktif. Rawat dengan baik.',
        images: [
          '/images/products/canon-eos-80d-kit-social.jpg'
        ]
      },
      {
        owner_id: ownerBudi,
        category_id: categoryMap['outdoor-camping'],
        name: 'Tenda Dome Eiger Guardian 4 Person Double Layer',
        slug: 'tenda-eiger-guardian-4p',
        description: 'Tenda camping waterproof rating 3000mm tahan hujan lebat dan angin kencang. Frame aluminium kokoh dan ringan. Kapasitas nyaman 4 orang dewasa dengan vestibule luas untuk masak dan simpan sepatu/carrier.',
        price_per_day: 60000,
        deposit_amount: 100000,
        condition: 'Sangat Baik',
        location: 'Bandung, Jawa Barat',
        status: 'active',
        social_price: false,
        est_retail_price: 1800000,
        rules: 'Dilarang merokok di dalam tenda. Pastikan tenda dikembalikan dalam keadaan kering dan bersih dari tanah basah.',
        images: [
          '/images/products/tenda-eiger-guardian-4p.jpg'
        ]
      },
      {
        owner_id: ownerBudi,
        category_id: categoryMap['outdoor-camping'],
        name: 'Tas Carrier Osprey Atmos AG 65L',
        slug: 'tas-carrier-osprey-atmos-65l',
        description: 'Carrier premium dengan sistem suspensi Anti-Gravity 3D mesh yang mendistribusikan beban secara luar biasa nyaman di pinggang dan punggung. Dilengkapi rain cover original.',
        price_per_day: 55000,
        deposit_amount: 100000,
        condition: 'Sangat Baik',
        location: 'Bandung, Jawa Barat',
        status: 'active',
        social_price: false,
        est_retail_price: 3800000,
        rules: 'Dilarang memasukkan benda tajam tanpa pelindung. Kembalikan bersih dari sisa makanan atau sampah pendakian.',
        images: [
          '/images/products/tas-carrier-osprey-atmos-65l.jpg'
        ]
      },
      {
        owner_id: ownerBudi,
        category_id: categoryMap['outdoor-camping'],
        name: 'Paket Alat Masak Camping Ultralight + Kompor Windproof',
        slug: 'paket-cooking-set-camping',
        description: 'Set nesting anodized tebal anti karat, teko mini 0.8L, sendok garpu lipat, dan kompor gas mawar windproof dengan pemantik piezo elektrik. Praktis dan ringan.',
        price_per_day: 30000,
        deposit_amount: 50000,
        condition: 'Baik',
        location: 'Bandung, Jawa Barat',
        status: 'active',
        social_price: true,
        est_retail_price: 450000,
        rules: 'Cuci bersih sebelum dikembalikan. Tabung gas portable dapat dibeli terpisah atau bawa sendiri.',
        images: [
          '/images/products/paket-cooking-set-camping.jpg'
        ]
      },
      {
        owner_id: ownerBudi,
        category_id: categoryMap['outdoor-camping'],
        name: 'Sleeping Bag Bulu Angsa Naturehike Ultralight Cwm400',
        slug: 'sleeping-bag-naturehike-cwm400',
        description: 'Sleeping bag bulu angsa (goose down) super hangat dengan batas kenyamanan suhu hingga 0°C. Bobot hanya 790 gram dan dapat dikompres hingga seukuran botol air 1 liter.',
        price_per_day: 40000,
        deposit_amount: 80000,
        condition: 'Sangat Baik',
        location: 'Bandung, Jawa Barat',
        status: 'active',
        social_price: false,
        est_retail_price: 1250000,
        rules: 'Gunakan sleeping bag liner saat tidur. Dilarang mencuci sendiri dengan deterjen biasa.',
        images: [
          '/images/products/sleeping-bag-naturehike-cwm400.jpg'
        ]
      },
      {
        owner_id: ownerCitra,
        category_id: categoryMap['event-party'],
        name: 'Portable PA Speaker JBL EON ONE Compact 120W',
        slug: 'jbl-eon-one-compact',
        description: 'Speaker all-in-one baterai tahan 12 jam dengan mixer 4 channel built-in, efek Lexicon & dbx, serta kontrol Bluetooth via aplikasi smartphone. Suara jernih dan bass bertenaga hingga 112dB.',
        price_per_day: 200000,
        deposit_amount: 250000,
        condition: 'Seperti Baru',
        location: 'Sleman, D.I. Yogyakarta',
        status: 'active',
        social_price: false,
        est_retail_price: 9500000,
        rules: 'Gunakan di tempat teduh terhindar dari air hujan langsung. Charger dan kabel daya disertakan.',
        images: [
          '/images/products/jbl-eon-one-compact.jpg'
        ]
      },
      {
        owner_id: ownerCitra,
        category_id: categoryMap['event-party'],
        name: 'Paket Wireless Microphone Shure BLX288 Dual Handheld',
        slug: 'shure-blx288-dual-mic',
        description: 'Sistem mikrofon wireless UHF ganda dengan kapsul PG58 legendaris. Jangkauan sinyal stabil hingga 100 meter tanpa distorsi suara. Ideal untuk resepsi, seminar, dan acara pentas seni.',
        price_per_day: 120000,
        deposit_amount: 150000,
        condition: 'Sangat Baik',
        location: 'Sleman, D.I. Yogyakarta',
        status: 'active',
        social_price: false,
        est_retail_price: 7800000,
        rules: 'Baterai AA baru disediakan 2 pasang. Jangan sampai mikrofon terjatuh atau terbentur lantai.',
        images: [
          '/images/products/shure-blx288-dual-mic.png'
        ]
      },
      {
        owner_id: ownerCitra,
        category_id: categoryMap['event-party'],
        name: 'Lighting RGB Godox TL60 RGB Tube Light Dual Kit',
        slug: 'godox-tl60-rgb-tube-light-kit',
        description: 'Lampu tabung kreatif full color 360 warna dengan kontrol nirkabel DMX dan smartphone app. Dilengkapi grid, clamp, dan tas jinjing. Sangat populer untuk syuting MV dan photo booth aesthetic.',
        price_per_day: 130000,
        deposit_amount: 150000,
        condition: 'Seperti Baru',
        location: 'Sleman, D.I. Yogyakarta',
        status: 'active',
        social_price: true,
        est_retail_price: 5900000,
        rules: 'Kabel charger USB-C disertakan. Kembalikan tabung dalam hard case pelindung.',
        images: [
          '/images/products/godox-tl60-rgb-tube-light-kit.jpg'
        ]
      },
      {
        owner_id: ownerDimas,
        category_id: categoryMap['elektronik'],
        name: 'Proyektor Epson EB-E500 3300 Lumens XGA 3LCD',
        slug: 'proyektor-epson-eb-e500',
        description: 'Proyektor kecerahan tinggi 3300 lumens dengan teknologi 3LCD warna akurat. Tetap terang dan tajam meski lampu ruangan menyala. Mendukung input HDMI dan VGA. Sudah termasuk kabel HDMI 5 meter dan remote.',
        price_per_day: 95000,
        deposit_amount: 150000,
        condition: 'Sangat Baik',
        location: 'Surabaya Timur, Jawa Timur',
        status: 'active',
        social_price: false,
        est_retail_price: 5200000,
        rules: 'Biarkan kipas pendingin berhenti berputar sebelum mencabut stop kontak. Hindari goncangan saat proyektor masih panas.',
        images: [
          '/images/products/proyektor-epson-eb-e500.jpg'
        ]
      },
      {
        owner_id: ownerDimas,
        category_id: categoryMap['elektronik'],
        name: 'Sony PlayStation 5 Disc Edition + 2 DualSense Stik',
        slug: 'sony-playstation-5-disc-edition',
        description: 'Konsol PS5 edisi disc dengan 2 stik controller original. Sudah terinstall game populer (FC 24, Spider-Man 2, Gran Turismo 7, Tekken 8). Siap dimainkan bersama teman dan keluarga.',
        price_per_day: 130000,
        deposit_amount: 200000,
        condition: 'Sangat Baik',
        location: 'Surabaya Timur, Jawa Timur',
        status: 'active',
        social_price: false,
        est_retail_price: 8900000,
        rules: 'Dilarang membongkar unit atau merubah akun PlayStation Network yang telah disetel. Kabel HDMI 2.1 dan kabel power wajib disertakan lengkap.',
        images: [
          '/images/products/sony-playstation-5-disc-edition.jpg'
        ]
      },
      {
        owner_id: ownerDimas,
        category_id: categoryMap['elektronik'],
        name: 'Apple iPad Pro 11 Inci M2 (128GB) + Apple Pencil Gen 2',
        slug: 'ipad-pro-11-m2-apple-pencil',
        description: 'Tablet bertenaga chip M2 dengan layar Liquid Retina ProMotion 120Hz. Cocok untuk ilustrator, editing video kilat, dan presentasi bisnis. Sudah terpasang screen protector matte (paperlike).',
        price_per_day: 160000,
        deposit_amount: 250000,
        condition: 'Seperti Baru',
        location: 'Surabaya Timur, Jawa Timur',
        status: 'active',
        social_price: false,
        est_retail_price: 15500000,
        rules: 'Pastikan logout akun iCloud pribadi sebelum masa sewa berakhir. Gunakan casing lipat pelindung saat bepergian.',
        images: [
          '/images/products/ipad-pro-11-m2-apple-pencil.jpg'
        ]
      },
      {
        owner_id: ownerEka,
        category_id: categoryMap['rumah-tangga'],
        name: 'Kärcher K2 High Pressure Washer Pembersih Bertekanan',
        slug: 'karcher-k2-pressure-washer',
        description: 'Mesin steam cuci motor, mobil, dan lantai garasi bertekanan tinggi 110 bar. Hemat air hingga 80% dibanding selang biasa. Dilengkapi nozzle Dirt Blaster dan selang tekanan tinggi 4 meter.',
        price_per_day: 65000,
        deposit_amount: 100000,
        condition: 'Baik',
        location: 'Depok, Jawa Barat',
        status: 'active',
        social_price: false,
        est_retail_price: 1950000,
        rules: 'Pastikan pasokan air bersih dan mengalir sebelum menyalakan mesin. Dilarang menyalakan mesin dalam kondisi kering tanpa air.',
        images: [
          '/images/products/karcher-k2-pressure-washer.jpg'
        ]
      },
      {
        owner_id: ownerEka,
        category_id: categoryMap['rumah-tangga'],
        name: 'Vacuum Cleaner Ekstraktor Sofa & Karpet Deerma BY200',
        slug: 'deerma-by200-carpet-cleaner',
        description: 'Alat cuci sofa, springbed, jok mobil, dan karpet dengan teknologi semprot air panas 50°C dan hisapan ekstraksi kuat 12kPa. Kotoran membandel langsung terangkat ke tangki air kotor.',
        price_per_day: 75000,
        deposit_amount: 100000,
        condition: 'Sangat Baik',
        location: 'Depok, Jawa Barat',
        status: 'active',
        social_price: true,
        est_retail_price: 1600000,
        rules: 'Kosongkan dan bilas tangki air kotor setelah pemakaian. Jangan menggunakan pemutih pakaian berkonsentrasi tinggi.',
        images: [
          '/images/products/deerma-by200-carpet-cleaner.jpg'
        ]
      },
      {
        owner_id: ownerEka,
        category_id: categoryMap['rumah-tangga'],
        name: 'Tangga Teleskopik Lipat Aluminium 4.4 Meter Double',
        slug: 'tangga-teleskopik-4-4m',
        description: 'Tangga lipat teleskopik model segitiga dan lurus hingga panjang 4.4 meter. Material paduan aluminium tebal dengan sertifikasi keamanan EN131, mampu menahan beban hingga 150 kg.',
        price_per_day: 50000,
        deposit_amount: 80000,
        condition: 'Baik',
        location: 'Depok, Jawa Barat',
        status: 'active',
        social_price: false,
        est_retail_price: 1400000,
        rules: 'Pastikan setiap anak tangga terkunci sempurna sebelum dinaiki. Gunakan helm dan sepatu kerja yang tidak licin.',
        images: [
          '/images/products/tangga-teleskopik-4-4m.jpg'
        ]
      },
      {
        owner_id: ownerReza,
        category_id: categoryMap['olahraga'],
        name: 'Sepeda Lipat Brompton M6L Racing Green',
        slug: 'brompton-m6l-racing-green',
        description: 'Sepeda lipat ikonik asal Inggris dengan transmisi 6-percepatan dan stang tipe M klasik. Mudah dilipat dalam 15 detik dan bisa dibawa masuk ke dalam KRL, MRT, atau bagasi taksi.',
        price_per_day: 150000,
        deposit_amount: 300000,
        condition: 'Sangat Baik',
        location: 'Jakarta Selatan, DKI Jakarta',
        status: 'active',
        social_price: false,
        est_retail_price: 35000000,
        rules: 'Gunakan kunci gembok U-lock yang kami sertakan saat parkir di tempat umum. Selalu kenakan helm pelindung kepala.',
        images: [
          '/images/products/brompton-m6l-racing-green.jpg'
        ]
      },
      {
        owner_id: ownerReza,
        category_id: categoryMap['olahraga'],
        name: 'Raket Badminton Yonex Astrox 88D Pro Original 4UG5',
        slug: 'yonex-astrox-88d-pro',
        description: 'Raket badminton spesialis smash bertenaga pilihan atlet dunia. Terpasang senar Yonex BG66 Ultimax tarikan 28 lbs. Grip overgrip baru dan nyaman digenggam.',
        price_per_day: 35000,
        deposit_amount: 50000,
        condition: 'Sangat Baik',
        location: 'Jakarta Selatan, DKI Jakarta',
        status: 'active',
        social_price: true,
        est_retail_price: 2600000,
        rules: 'Hanya untuk pemakaian di lapangan badminton berkarpet atau parket kayu. Dilarang memukulkan raket ke lantai semen/tiang net.',
        images: [
          '/images/products/yonex-astrox-88d-pro.jpg'
        ]
      },
      {
        owner_id: ownerEka,
        category_id: categoryMap['produktivitas-lainnya'],
        name: 'Wacom Intuos Pro Medium Graphic Tablet PTH-660',
        slug: 'wacom-intuos-pro-medium',
        description: 'Pen tablet standar industri kreatif dengan 8192 tingkat sensitivitas tekanan pena Pro Pen 2 dan pengenalan sudut kemiringan alami. Konektivitas Bluetooth nirkabel atau kabel USB-C.',
        price_per_day: 65000,
        deposit_amount: 100000,
        condition: 'Sangat Baik',
        location: 'Depok, Jawa Barat',
        status: 'active',
        social_price: false,
        est_retail_price: 5400000,
        rules: 'Jangan menggunakan nib yang sudah tergores tajam. Simpan pena selalu di pen stand saat istirahat.',
        images: [
          '/images/products/wacom-intuos-pro-medium.jpg'
        ]
      },
      {
        owner_id: ownerDimas,
        category_id: categoryMap['produktivitas-lainnya'],
        name: 'Mesin Bor Baterai Cordless Impact Drill Bosch GSB 185-LI',
        slug: 'bosch-cordless-drill-gsb185',
        description: 'Bor impact tanpa kabel bertenaga 18V brushless motor. Mampu mengebor tembok beton, kayu, dan besi dengan torsi hingga 50Nm. Paket mencakup 2 baterai 2.0Ah, charger cepat, dan set mata bor komplit.',
        price_per_day: 55000,
        deposit_amount: 80000,
        condition: 'Baik',
        location: 'Surabaya Timur, Jawa Timur',
        status: 'active',
        social_price: false,
        est_retail_price: 1850000,
        rules: 'Gunakan mata bor sesuai jenis material. Bersihkan debu pengeboran dari ventilasi mesin setelah selesai digunakan.',
        images: [
          '/images/products/bosch-cordless-drill-gsb185.jpg'
        ]
      }
    ];

    const insertedProducts = [];
    for (const p of productsData) {
      const res = await client.query(
        `INSERT INTO products (
          owner_id, category_id, name, slug, description,
          price_per_day, deposit_amount, condition, location,
          status, social_price, est_retail_price, rules
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
        RETURNING id, name, price_per_day, deposit_amount, owner_id`,
        [
          p.owner_id, p.category_id, p.name, p.slug, p.description,
          p.price_per_day, p.deposit_amount, p.condition, p.location,
          p.status, p.social_price, p.est_retail_price, p.rules
        ]
      );
      const prod = res.rows[0];
      insertedProducts.push(prod);

      // Add images
      for (let i = 0; i < p.images.length; i++) {
        await client.query(
          `INSERT INTO product_images (product_id, image_url, is_primary) VALUES ($1, $2, $3)`,
          [prod.id, p.images[i], i === 0]
        );
      }
    }

    console.log('Creating sample bookings across different statuses...');
    // 5. Seed Bookings across statuses
    // Renter 7 is renter@sharena.test
    const renterMain = 7;
    const renterNadia = 8;
    const renterAgus = 9;

    const sampleBookings = [
      // Booking 1: COMPLETED (Sony Alpha A7 III) with review & payment
      {
        code: 'BK-202611-001',
        renter_id: renterMain,
        owner_id: ownerReza,
        product_id: insertedProducts[0].id,
        start_date: '2026-11-01',
        end_date: '2026-11-04',
        duration: 3,
        rental_price: 660000,
        deposit_amount: 300000,
        total_amount: 960000,
        status: 'completed',
        notes: 'Untuk syuting tugas akhir dokumenter di Kota Tua.',
        created_at: '2026-10-28 09:15:00+07',
        review: {
          rating: 5,
          comment: 'Kamera sangat terawat, sensor bersih, dan baterainya awet banget! Mas Reza sangat ramah dan kooperatif saat serah terima. Rekomendasi banget!'
        },
        agreement: true,
        refund_deposit: 'refunded'
      },
      // Booking 2: ONGOING (DJI RS 3 Pro)
      {
        code: 'BK-202611-002',
        renter_id: renterMain,
        owner_id: ownerReza,
        product_id: insertedProducts[1].id,
        start_date: '2026-11-20',
        end_date: '2026-11-25',
        duration: 5,
        rental_price: 750000,
        deposit_amount: 200000,
        total_amount: 950000,
        status: 'ongoing',
        notes: 'Untuk event pernikahan outdoor akhir pekan.',
        created_at: '2026-11-18 14:20:00+07',
        agreement: true,
        refund_deposit: 'held'
      },
      // Booking 3: PENDING (Canon EOS 80D Tarif Sosial) - awaiting owner approval
      {
        code: 'BK-202611-003',
        renter_id: renterMain,
        owner_id: ownerReza,
        product_id: insertedProducts[3].id,
        start_date: '2026-11-28',
        end_date: '2026-11-30',
        duration: 2,
        rental_price: 170000,
        deposit_amount: 100000,
        total_amount: 270000,
        status: 'pending',
        notes: 'KTM terlampir, butuh kamera untuk wawancara narasumber skripsi.',
        created_at: '2026-11-22 10:00:00+07',
        agreement: true
      },
      // Booking 4: APPROVED / AWAITING PAYMENT (Tenda Eiger)
      {
        code: 'BK-202611-004',
        renter_id: renterNadia,
        owner_id: ownerBudi,
        product_id: insertedProducts[4].id,
        start_date: '2026-12-05',
        end_date: '2026-12-07',
        duration: 2,
        rental_price: 120000,
        deposit_amount: 100000,
        total_amount: 220000,
        status: 'awaiting_payment',
        notes: 'Camping keluarga ke Ranca Upas.',
        created_at: '2026-11-21 16:30:00+07',
        agreement: true
      },
      // Booking 5: PAID (PA Speaker JBL)
      {
        code: 'BK-202611-005',
        renter_id: renterAgus,
        owner_id: ownerCitra,
        product_id: insertedProducts[8].id,
        start_date: '2026-12-01',
        end_date: '2026-12-02',
        duration: 1,
        rental_price: 200000,
        deposit_amount: 250000,
        total_amount: 450000,
        status: 'paid',
        notes: 'Acara syukuran kelulusan.',
        created_at: '2026-11-20 11:00:00+07',
        agreement: true,
        refund_deposit: 'held'
      },
      // Booking 6: RETURN REQUESTED (Vacuum Deerma)
      {
        code: 'BK-202611-006',
        renter_id: 10, // Siti Rahma
        owner_id: ownerEka,
        product_id: insertedProducts[15].id,
        start_date: '2026-11-21',
        end_date: '2026-11-22',
        duration: 1,
        rental_price: 75000,
        deposit_amount: 100000,
        total_amount: 175000,
        status: 'return_requested',
        notes: 'Alat sudah selesai digunakan dan dibersihkan.',
        created_at: '2026-11-21 08:00:00+07',
        agreement: true,
        refund_deposit: 'held'
      },
      // Booking 7: DISPUTED (Proyektor Epson)
      {
        code: 'BK-202611-007',
        renter_id: 11, // Faris Maulana
        owner_id: ownerDimas,
        product_id: insertedProducts[11].id,
        start_date: '2026-11-10',
        end_date: '2026-11-12',
        duration: 2,
        rental_price: 190000,
        deposit_amount: 150000,
        total_amount: 340000,
        status: 'disputed',
        notes: 'Kabel HDMI dilaporkan tidak menyala saat barang diterima.',
        created_at: '2026-11-09 13:00:00+07',
        agreement: true,
        refund_deposit: 'held'
      }
    ];

    for (const b of sampleBookings) {
      const bRes = await client.query(
        `INSERT INTO bookings (
          booking_code, renter_id, owner_id, product_id,
          start_date, end_date, duration, rental_price, deposit_amount,
          total_amount, status, notes, created_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
        RETURNING id`,
        [
          b.code, b.renter_id, b.owner_id, b.product_id,
          b.start_date, b.end_date, b.duration, b.rental_price,
          b.deposit_amount, b.total_amount, b.status, b.notes,
          b.created_at || new Date()
        ]
      );
      const bookingId = bRes.rows[0].id;

      // Agreement
      if (b.agreement) {
        await client.query(
          `INSERT INTO rental_agreements (booking_id, agreement_text, accepted_by_renter, accepted_by_owner)
           VALUES ($1, $2, $3, $4)`,
          [
            bookingId,
            `Perjanjian Sewa Digital SHARENA untuk booking #${b.code}. Penyewa setuju menjaga kondisi barang sesuai spesifikasi dan mematuhi aturan penyerahan kembali tepat waktu.`,
            true,
            true
          ]
        );
      }

      // Payments if status is paid, ongoing, return_requested, completed, or disputed
      if (['paid', 'ongoing', 'return_requested', 'completed', 'disputed'].includes(b.status)) {
        await client.query(
          `INSERT INTO payments (booking_id, amount, payment_method, payment_status, transaction_reference, refund_deposit_status)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [
            bookingId,
            b.total_amount,
            'Transfer Virtual Account BCA (Simulasi)',
            'completed',
            `TXN-${b.code}`,
            b.refund_deposit || 'held'
          ]
        );
      }

      // Reviews if completed
      if (b.review) {
        await client.query(
          `INSERT INTO reviews (booking_id, reviewer_id, reviewed_user_id, product_id, rating, comment)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [
            bookingId,
            b.renter_id,
            b.owner_id,
            b.product_id,
            b.review.rating,
            b.review.comment
          ]
        );
      }

      // Condition report for ongoing/completed
      if (['ongoing', 'completed'].includes(b.status)) {
        await client.query(
          `INSERT INTO product_condition_reports (booking_id, submitted_by, report_type, photo_url, description)
           VALUES ($1, $2, $3, $4, $5)`,
          [
            bookingId,
            b.owner_id,
            'before_handover',
            '/images/products/sony-alpha-a7-iii-kit-1.jpg',
            'Kondisi fisik barang mulus tidak ada cacat sebelum diserahkan ke penyewa.'
          ]
        );
      }

      // Dispute for disputed
      if (b.status === 'disputed') {
        await client.query(
          `INSERT INTO disputes (booking_id, reporter_id, description, evidence_url, status, admin_notes)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [
            bookingId,
            b.renter_id,
            'Kabel HDMI bawaan proyektor tidak dapat memproyeksikan sinyal video saat dihubungkan ke laptop.',
            '/images/products/proyektor-epson-eb-e500.jpg',
            'under_review',
            'Admin sedang memverifikasi laporan dengan pemilik barang.'
          ]
        );
      }

      // Booking status history timeline
      const statusPaths = {
        pending: [{ s: 'pending', by: b.renter_id, note: 'Booking diajukan oleh penyewa.' }],
        awaiting_payment: [
          { s: 'pending', by: b.renter_id, note: 'Booking diajukan oleh penyewa.' },
          { s: 'awaiting_payment', by: b.owner_id, note: 'Pemilik menyetujui booking dan menunggu pembayaran.' }
        ],
        paid: [
          { s: 'pending', by: b.renter_id, note: 'Booking diajukan oleh penyewa.' },
          { s: 'approved', by: b.owner_id, note: 'Pemilik menyetujui booking.' },
          { s: 'paid', by: b.renter_id, note: 'Pembayaran simulasi diselesaikan oleh penyewa.' }
        ],
        ongoing: [
          { s: 'pending', by: b.renter_id, note: 'Booking diajukan oleh penyewa.' },
          { s: 'approved', by: b.owner_id, note: 'Pemilik menyetujui booking.' },
          { s: 'paid', by: b.renter_id, note: 'Pembayaran simulasi diselesaikan oleh penyewa.' },
          { s: 'ongoing', by: b.owner_id, note: 'Barang diserahkan ke penyewa dan masa sewa dimulai.' }
        ],
        return_requested: [
          { s: 'pending', by: b.renter_id, note: 'Booking diajukan oleh penyewa.' },
          { s: 'approved', by: b.owner_id, note: 'Pemilik menyetujui booking.' },
          { s: 'paid', by: b.renter_id, note: 'Pembayaran simulasi diselesaikan oleh penyewa.' },
          { s: 'ongoing', by: b.owner_id, note: 'Barang diserahkan ke penyewa.' },
          { s: 'return_requested', by: b.renter_id, note: 'Penyewa mengajukan pengembalian barang.' }
        ],
        completed: [
          { s: 'pending', by: b.renter_id, note: 'Booking diajukan oleh penyewa.' },
          { s: 'approved', by: b.owner_id, note: 'Pemilik menyetujui booking.' },
          { s: 'paid', by: b.renter_id, note: 'Pembayaran simulasi diselesaikan oleh penyewa.' },
          { s: 'ongoing', by: b.owner_id, note: 'Barang diserahkan ke penyewa.' },
          { s: 'return_requested', by: b.renter_id, note: 'Penyewa mengajukan pengembalian barang.' },
          { s: 'completed', by: b.owner_id, note: 'Pemilik mengonfirmasi pengembalian. Deposit dikembalikan (simulasi).' }
        ],
        disputed: [
          { s: 'pending', by: b.renter_id, note: 'Booking diajukan oleh penyewa.' },
          { s: 'approved', by: b.owner_id, note: 'Pemilik menyetujui booking.' },
          { s: 'paid', by: b.renter_id, note: 'Pembayaran simulasi diselesaikan.' },
          { s: 'ongoing', by: b.owner_id, note: 'Barang diserahkan ke penyewa.' },
          { s: 'disputed', by: b.renter_id, note: 'Kendala dilaporkan untuk ditengahi oleh Admin.' }
        ]
      };
      const pathEntries = statusPaths[b.status] || [{ s: b.status, by: b.renter_id, note: 'Status awal booking.' }];
      for (const entry of pathEntries) {
        await client.query(
          `INSERT INTO booking_status_history (booking_id, status, changed_by, notes)
           VALUES ($1, $2, $3, $4)`,
          [bookingId, entry.s, entry.by, entry.note]
        );
      }
    }

    console.log('Creating sample favorites...');
    // 6. Favorites for renter@sharena.test
    await client.query(
      `INSERT INTO favorites (user_id, product_id) VALUES ($1, $2), ($1, $3), ($1, $4)
       ON CONFLICT DO NOTHING`,
      [renterMain, insertedProducts[0].id, insertedProducts[1].id, insertedProducts[4].id]
    );

    console.log('Creating sample notifications...');
    // 7. Notifications
    const notificationsData = [
      [renterMain, 'Booking Berhasil Diajukan', 'Permintaan booking BK-202611-003 Anda telah diteruskan kepada pemilik barang.', false, '/booking/3'],
      [renterMain, 'Transaksi Selesai & Deposit Dikembalikan', 'Transaksi BK-202611-001 telah selesai. Deposit Rp 300.000 telah disimulasikan kembali ke akun Anda.', true, '/booking/1'],
      [ownerReza, 'Permintaan Booking Baru Masuk', 'Rian Hidayat mengajukan sewa untuk Canon EOS 80D (BK-202611-003). Silakan periksa dan setujui.', false, '/dashboard/owner'],
      [ownerReza, 'Pembayaran Simulasi Berhasil Diterima', 'Penyewa telah menyelesaikan pembayaran simulasi untuk booking BK-202611-002.', true, '/dashboard/owner'],
      [1, 'Pengaduan Baru Terdaftar', 'Pengaduan baru terdaftar pada booking BK-202611-007. Memerlukan moderasi admin.', false, '/admin']
    ];

    for (const n of notificationsData) {
      await client.query(
        `INSERT INTO notifications (user_id, title, message, is_read, action_url)
         VALUES ($1, $2, $3, $4, $5)`,
        n
      );
    }

    console.log('Creating admin audit logs...');
    // 8. Admin log
    await client.query(
      `INSERT INTO admin_logs (admin_id, action, description)
       VALUES ($1, $2, $3), ($1, $4, $5)`,
      [
        1,
        'VERIFY_USER', 'Memverifikasi status identitas pemilik Reza Pratama.',
        'SEED_SYSTEM', 'Inisialisasi sistem basis data awal SHARENA.'
      ]
    );

    await client.query('COMMIT');
    console.log('✅ Database seeded successfully with realistic data!');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;
