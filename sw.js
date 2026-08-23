"use strict";
/*
 * 円グラフ角度チェッカー用 Service Worker
 * オフラインでも動作するよう、必要なファイルをまるごとキャッシュする（cache-first方式）。
 *
 * 中身を修正したときは、必ず下の CACHE_NAME のバージョン番号（v1, v2, ...）を
 * 上げてから公開すること。番号を上げ忘れると、利用者のスマホには古いキャッシュが
 * 残り続け、修正が反映されない。
 */
const CACHE_NAME = "pie-angle-v1";

const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png"
];

/* インストール時：必要なファイルを先読みしてキャッシュに保存する */
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

/* 有効化時：古いバージョンのキャッシュを削除し、すぐに新しいSWへ切り替える */
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(
        names
          .filter((name) => name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      ))
      .then(() => self.clients.claim())
  );
});

/* リクエスト時：まずキャッシュを見て、無ければネットワークから取得する（cache-first） */
self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((cached) => {
      return cached || fetch(event.request);
    })
  );
});
