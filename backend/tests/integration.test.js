const http = require('http');

const BASE_URL = 'http://127.0.0.1:5000/api';

function request(endpoint, options = {}) {
  return new Promise((resolve, reject) => {
    const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    const fullUrl = new URL(`${BASE_URL}${cleanEndpoint}`);
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    };

    const reqOptions = {
      method: options.method || 'GET',
      headers,
      hostname: fullUrl.hostname,
      port: fullUrl.port,
      path: fullUrl.pathname + fullUrl.search
    };

    const req = http.request(reqOptions, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          resolve({ status: res.statusCode, data: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, text: body });
        }
      });
    });

    req.on('error', reject);

    if (options.body) {
      req.write(typeof options.body === 'object' ? JSON.stringify(options.body) : options.body);
    }
    req.end();
  });
}

async function runTests() {
  console.log('🧪 Starting Comprehensive SHARENA Backend Test Suite...\n');
  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✅ PASS: ${message}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${message}`);
      failed++;
    }
  }

  try {
    // 1. Health Check
    console.log('1. Testing System Health...');
    const health = await request('/health');
    assert(health.status === 200, 'GET /api/health returns 200 OK');
    assert(health.data.database?.connected === true, 'PostgreSQL Database is connected');
    assert(health.data.database?.database_name === 'sharena', 'Connected database is "sharena"');

    // 2. Categories
    console.log('\n2. Testing Categories API...');
    const categories = await request('/categories');
    assert(categories.status === 200, 'GET /api/categories returns 200');
    assert(Array.isArray(categories.data.categories) && categories.data.categories.length >= 7, 'Has at least 7 categories');

    // 3. Products
    console.log('\n3. Testing Products Catalog & Filters...');
    const products = await request('/products?limit=5');
    assert(products.status === 200, 'GET /api/products returns 200');
    assert(products.data.data.length > 0, 'Products list is non-empty');
    assert(products.data.pagination?.total >= 20, 'Has at least 20 seeded products in database');

    const searchRes = await request('/products?search=Sony');
    assert(searchRes.status === 200 && searchRes.data.data.length > 0, 'Search by keyword "Sony" works');

    const socialRes = await request('/products?social_price=true');
    assert(socialRes.status === 200 && socialRes.data.data.every(p => p.social_price === true), 'Filter by social_price=true works');

    // 4. Single Product Detail
    console.log('\n4. Testing Product Detail...');
    const firstProduct = products.data.data[0];
    const detail = await request(`/products/${firstProduct.id}`);
    assert(detail.status === 200, `GET /api/products/${firstProduct.id} returns 200`);
    assert(detail.data.product?.name === firstProduct.name, 'Product name matches');
    assert(Array.isArray(detail.data.product?.booked_dates), 'Returns booked_dates array for calendar collision check');

    // 5. Impact Public Stats
    console.log('\n5. Testing Public Impact Metrics...');
    const impact = await request('/impact');
    assert(impact.status === 200, 'GET /api/impact returns 200');
    assert(impact.data.data?.total_products >= 20, 'Impact reports total_products >= 20');
    assert(impact.data.data?.estimated_renter_savings > 0, 'Impact reports positive renter savings');

    // 6. Authentication: Renter, Owner, Admin
    console.log('\n6. Testing Authentication & JWT...');
    const renterAuth = await request('/auth/login', {
      method: 'POST',
      body: { email: 'renter@sharena.test', password: 'Renter123!' }
    });
    assert(renterAuth.status === 200 && renterAuth.data.token, 'Renter login successful with token');
    const renterToken = renterAuth.data.token;

    const ownerAuth = await request('/auth/login', {
      method: 'POST',
      body: { email: 'owner@sharena.test', password: 'Owner123!' }
    });
    assert(ownerAuth.status === 200 && ownerAuth.data.token, 'Owner login successful with token');
    const ownerToken = ownerAuth.data.token;

    const adminAuth = await request('/auth/login', {
      method: 'POST',
      body: { email: 'admin@sharena.test', password: 'Admin123!' }
    });
    assert(adminAuth.status === 200 && adminAuth.data.token, 'Admin login successful with token');
    const adminToken = adminAuth.data.token;

    // Me endpoint
    const meRes = await request('/auth/me', {
      headers: { Authorization: `Bearer ${renterToken}` }
    });
    assert(meRes.status === 200 && meRes.data.user.email === 'renter@sharena.test', 'GET /api/auth/me returns valid user');

    // 7. Role-Based Access Control (RBAC)
    console.log('\n7. Testing Security & Role-Based Access Control...');
    const unauthorizedAdmin = await request('/admin/dashboard', {
      headers: { Authorization: `Bearer ${renterToken}` }
    });
    assert(unauthorizedAdmin.status === 403, 'Renter is blocked from /api/admin/dashboard (403 Forbidden)');

    const unauthorizedOwner = await request('/owner/dashboard', {
      headers: { Authorization: `Bearer ${renterToken}` }
    });
    assert(unauthorizedOwner.status === 403, 'Renter is blocked from /api/owner/dashboard (403 Forbidden)');

    const authorizedAdmin = await request('/admin/dashboard', {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert(authorizedAdmin.status === 200, 'Admin can access /api/admin/dashboard');

    // 8. Booking Flow & Collision Prevention
    console.log('\n8. Testing Booking Creation & Collision Prevention...');
    // Find a product owned by owner@sharena.test (owner_id: 2)
    const ownerProduct = products.data.data.find(p => p.owner_id === 2) || (await request('/products?limit=30')).data.data.find(p => p.owner_id === 2);
    assert(ownerProduct && ownerProduct.owner_id === 2, `Found product owned by owner@sharena.test: "${ownerProduct.name}" (ID: ${ownerProduct.id})`);

    // Create non-conflicting booking far in the future
    const uniqueFutureStart = '2027-01-10';
    const uniqueFutureEnd = '2027-01-12';

    const newBooking = await request('/bookings', {
      method: 'POST',
      headers: { Authorization: `Bearer ${renterToken}` },
      body: {
        product_id: ownerProduct.id,
        start_date: uniqueFutureStart,
        end_date: uniqueFutureEnd,
        notes: 'Uji coba booking integrasi otomatis'
      }
    });
    assert(newBooking.status === 201, 'Renter successfully created new booking');
    const createdBookingId = newBooking.data.booking.id;

    // Owner approves the booking
    const approveRes = await request(`/bookings/${createdBookingId}/status`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${ownerToken}` },
      body: { status: 'approved' }
    });
    assert(approveRes.status === 200, 'Owner approved the booking (status: approved)');

    // ATTEMPT TO CREATE CONFLICTING BOOKING ON OVERLAPPING DATES
    const conflictingBooking = await request('/bookings', {
      method: 'POST',
      headers: { Authorization: `Bearer ${renterToken}` },
      body: {
        product_id: ownerProduct.id,
        start_date: '2027-01-11', // overlaps with 2027-01-10 to 2027-01-12!
        end_date: '2027-01-15',
        notes: 'Harusnya ditolak karena benturan jadwal'
      }
    });
    assert(conflictingBooking.status === 409, 'Collision detected: Conflicting date booking correctly rejected (409 Conflict)');

    // 9. Full Transaction State Machine Lifecycle
    console.log('\n9. Testing Full Lifecycle State Machine...');
    // Simulate Payment
    const payRes = await request('/payments/simulate', {
      method: 'POST',
      headers: { Authorization: `Bearer ${renterToken}` },
      body: {
        booking_id: createdBookingId,
        payment_method: 'BCA Virtual Account (Simulasi Test)'
      }
    });
    assert(payRes.status === 200, 'Simulated payment succeeded -> status becomes paid');

    // Owner confirms Handover -> ongoing
    const handoverRes = await request(`/bookings/${createdBookingId}/status`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${ownerToken}` },
      body: {
        status: 'ongoing',
        condition_photo: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800',
        condition_description: 'Unit diserahkan dalam keadaan prima dan lengkap'
      }
    });
    assert(handoverRes.status === 200, 'Owner handover confirmed -> status becomes ongoing');

    // Renter requests Return -> return_requested
    const returnReqRes = await request(`/bookings/${createdBookingId}/status`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${renterToken}` },
      body: {
        status: 'return_requested',
        condition_photo: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800',
        condition_description: 'Barang telah dikembalikan dalam kondisi bersih'
      }
    });
    assert(returnReqRes.status === 200, 'Renter return requested -> status becomes return_requested');

    // Owner confirms Return & Complete -> completed + deposit simulated refund
    const completeRes = await request(`/bookings/${createdBookingId}/status`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${ownerToken}` },
      body: { status: 'completed' }
    });
    assert(completeRes.status === 200, 'Owner confirmed return -> status becomes completed & deposit refunded');

    // 10. Review Submission
    console.log('\n10. Testing Review Creation after Completion...');
    const reviewRes = await request('/reviews', {
      method: 'POST',
      headers: { Authorization: `Bearer ${renterToken}` },
      body: {
        booking_id: createdBookingId,
        rating: 5,
        comment: 'Sangat memuaskan! Barang sesuai deskripsi dan pemilik responsif.'
      }
    });
    assert(reviewRes.status === 201, 'Renter submitted review for completed booking');

    // 11. Notifications
    console.log('\n11. Testing Notifications...');
    const notifs = await request('/notifications', {
      headers: { Authorization: `Bearer ${renterToken}` }
    });
    assert(notifs.status === 200 && notifs.data.notifications.length > 0, 'Notifications created and retrieved');

    // 12. Booking Status History & State Machine Guards
    console.log('\n12. Testing Status History & State Machine Guards...');
    const bookingDetailRes = await request(`/bookings/${createdBookingId}`, {
      headers: { Authorization: `Bearer ${renterToken}` }
    });
    assert(
      bookingDetailRes.status === 200 && Array.isArray(bookingDetailRes.data.booking?.status_history) && bookingDetailRes.data.booking.status_history.length >= 4,
      'Booking detail includes multi-step status_history'
    );

    const cancelCompletedRes = await request(`/bookings/${createdBookingId}/status`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${renterToken}` },
      body: { status: 'cancelled' }
    });
    assert(cancelCompletedRes.status === 400, 'Cannot cancel an already completed booking (400)');

    // 13. Renter My Reviews & Admin Moderation / Categories / Account Toggle
    console.log('\n13. Testing Renter Reviews & Admin Category/Account Management...');
    const myReviewsRes = await request('/reviews/my', {
      headers: { Authorization: `Bearer ${renterToken}` }
    });
    assert(myReviewsRes.status === 200 && myReviewsRes.data.reviews.length > 0, 'GET /api/reviews/my returns renter reviews');

    const adminCatsRes = await request('/admin/categories', {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert(adminCatsRes.status === 200 && adminCatsRes.data.categories.length >= 7, 'GET /api/admin/categories works');

    const newCatRes = await request('/admin/categories', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: { name: 'Uji Kategori Sementara', description: 'Kategori tes integrasi' }
    });
    assert(newCatRes.status === 201 && newCatRes.data.category?.id, 'Admin created temporary category');

    const delCatRes = await request(`/admin/categories/${newCatRes.data.category.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert(delCatRes.status === 200, 'Admin deleted temporary category');

    const adminReviewsRes = await request('/admin/reviews', {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert(adminReviewsRes.status === 200 && Array.isArray(adminReviewsRes.data.reviews), 'GET /api/admin/reviews works');

    console.log(`\n========================================`);
    console.log(`🎉 TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
    console.log(`========================================\n`);

    if (failed > 0) {
      process.exit(1);
    }
  } catch (error) {
    console.error('Test execution failed with error:', error);
    process.exit(1);
  }
}

runTests();
