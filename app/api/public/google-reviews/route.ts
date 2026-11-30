import { NextRequest, NextResponse } from 'next/server';
import db, { initDB } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    initDB();
    const profile = db.prepare('SELECT google_maps_api_key, google_place_id FROM company_profile WHERE id = 1').get() as any;

    if (!profile || !profile.google_maps_api_key || !profile.google_place_id) {
      return NextResponse.json({
        success: false,
        message: 'Google Maps API Key atau Place ID belum dikonfigurasi di Pengaturan Perusahaan.',
        reviews: [],
        rating: 5.0,
        total_reviews: 0
      });
    }

    // Check cache (valid for 24 hours)
    const cached = db.prepare('SELECT * FROM cached_google_reviews WHERE place_id = ? ORDER BY fetched_at DESC LIMIT 1').get(profile.google_place_id) as any;
    const now = Date.now();
    const cacheAge = cached ? now - new Date(cached.fetched_at).getTime() : Infinity;
    const CACHE_TTL = 24 * 60 * 60 * 1000; // 24 hours

    if (cached && cacheAge < CACHE_TTL) {
      return NextResponse.json({
        success: true,
        source: 'cache',
        rating: cached.rating,
        total_reviews: cached.total_reviews,
        reviews: JSON.parse(cached.reviews_json || '[]')
      });
    }

    // Fetch from Google Places API
    const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${profile.google_place_id}&fields=name,rating,reviews,user_ratings_total&key=${profile.google_maps_api_key}`;
    const googleRes = await fetch(url);
    const googleData = await googleRes.json();

    if (googleData.status !== 'OK' || !googleData.result) {
      // If fetch fails but we have stale cache, return stale cache
      if (cached) {
        return NextResponse.json({
          success: true,
          source: 'stale-cache',
          rating: cached.rating,
          total_reviews: cached.total_reviews,
          reviews: JSON.parse(cached.reviews_json || '[]')
        });
      }
      return NextResponse.json({
        success: false,
        message: 'Gagal mengambil data dari Google Places API: ' + (googleData.error_message || googleData.status),
        reviews: [],
        rating: 5.0,
        total_reviews: 0
      });
    }

    const result = googleData.result;
    const rating = result.rating || 5.0;
    const total_reviews = result.user_ratings_total || 0;
    const reviews = result.reviews || [];
    const reviewsJson = JSON.stringify(reviews);

    // Save to cache
    db.prepare(`
      INSERT INTO cached_google_reviews (place_id, rating, total_reviews, reviews_json, fetched_at)
      VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
    `).run(profile.google_place_id, rating, total_reviews, reviewsJson);

    return NextResponse.json({
      success: true,
      source: 'live',
      rating,
      total_reviews,
      reviews
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
