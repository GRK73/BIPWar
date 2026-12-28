// 설치한 앱이 인터넷 없이도 열리게 한다. 인터넷이 되면 늘 새것을 받고, 안 되면 받아 둔 것을 쓴다.
// 큰 게임 조각(pck/)은 index.html이 따로 받아 두므로 건드리지 않는다.
const BOX = "bipwar-core", CORE = ["./", "index.js", "index.wasm", "index.icon.png", "index.audio.worklet.js", "index.audio.position.worklet.js", "manifest.json", "icon-192.png"];
const tag = r => r && (r.headers.get("etag") || r.headers.get("last-modified"));
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(BOX).then(b => b.addAll(CORE))); });
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
	const q = e.request, u = new URL(q.url);
	if (q.method !== "GET" || u.origin !== location.origin || u.pathname.includes("/pck/")) return;
	const name = q.mode === "navigate" ? "./" : u.origin + u.pathname;
	e.respondWith(fetch(q).then(r => {
		if (r.ok) {
			const copy = r.clone();
			e.waitUntil(caches.open(BOX).then(async b => { const had = await b.match(name); if (!had || !tag(copy) || tag(had) !== tag(copy)) await b.put(name, copy); }).catch(() => {}));
		}
		return r;
	}).catch(async err => { const had = await (await caches.open(BOX)).match(name); if (had) return had; throw err; }));
});
