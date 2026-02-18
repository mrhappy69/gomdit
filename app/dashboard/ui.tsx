"use client";

import { useEffect, useMemo, useState } from "react";

type Material = { code: string; title: string; body: string; media_url: string | null; updated_at?: string };
type Product = { key: string; name: string; url: string; category: string | null; updated_at?: string };
type Rate = { id: number; product_key: string; age_min: number; age_max: number; rate_monthly: number; currency: string; updated_at?: string };
type Story = { id: number; name: string; level: string; year: number; quote: string | null; detail: string | null; updated_at?: string };

function Section({ title, children }: any) {
  return (
    <div className="card" style={{ marginTop: 14 }}>
      <div className="row" style={{ alignItems: "center", justifyContent: "space-between" }}>
        <h2 className="h2">{title}</h2>
      </div>
      <div className="hr" />
      {children}
    </div>
  );
}

export default function DashboardClient() {
  const [tab, setTab] = useState<"materials"|"products"|"rates"|"stories">("materials");
  const [materials, setMaterials] = useState<Material[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [rates, setRates] = useState<Rate[]>([]);
  const [stories, setStories] = useState<Story[]>([]);
  const [msg, setMsg] = useState("");

  async function loadAll() {
    setMsg("");
    const [m,p,r,s] = await Promise.all([
      fetch("/api/admin/materials").then(x=>x.json()),
      fetch("/api/admin/products").then(x=>x.json()),
      fetch("/api/admin/rates").then(x=>x.json()),
      fetch("/api/admin/stories").then(x=>x.json()),
    ]);
    setMaterials(m.rows||[]);
    setProducts(p.rows||[]);
    setRates(r.rows||[]);
    setStories(s.rows||[]);
  }

  useEffect(() => { loadAll(); }, []);

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.href = "/dashboard/login";
  }

  return (
    <div className="container">
      <div className="row" style={{ justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div className="badge">🛠️ Admin Dashboard</div>
          <p className="small">Update konten bot tanpa edit kode. Simpan — lalu bot langsung pakai data terbaru dari DB.</p>
        </div>
        <div className="row">
          <button onClick={loadAll}>Refresh</button>
          <button onClick={logout}>Logout</button>
        </div>
      </div>

      <div className="row" style={{ marginTop: 12 }}>
        <button onClick={() => setTab("materials")} style={{ opacity: tab==="materials" ? 1 : .6 }}>Materi Kelas</button>
        <button onClick={() => setTab("products")} style={{ opacity: tab==="products" ? 1 : .6 }}>Produk & Link</button>
        <button onClick={() => setTab("rates")} style={{ opacity: tab==="rates" ? 1 : .6 }}>Tabel Premi</button>
        <button onClick={() => setTab("stories")} style={{ opacity: tab==="stories" ? 1 : .6 }}>Kisah Sukses</button>
      </div>

      {msg ? <p className="small" style={{ marginTop: 10 }}>{msg}</p> : null}

      {tab === "materials" ? <MaterialsUI materials={materials} setMsg={setMsg} onSaved={loadAll} /> : null}
      {tab === "products" ? <ProductsUI products={products} setMsg={setMsg} onSaved={loadAll} /> : null}
      {tab === "rates" ? <RatesUI rates={rates} products={products} setMsg={setMsg} onSaved={loadAll} /> : null}
      {tab === "stories" ? <StoriesUI stories={stories} setMsg={setMsg} onSaved={loadAll} /> : null}

      <p className="small" style={{ marginTop: 16, color: "rgba(255,255,255,.65)" }}>
        Catatan: endpoint webhook bot ada di <code>/api/telegram/webhook</code>, worker QStash di <code>/api/worker/process</code>.
      </p>
    </div>
  );
}

function MaterialsUI({ materials, setMsg, onSaved }: { materials: Material[]; setMsg: any; onSaved: any }) {
  const [code, setCode] = useState("VC1");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [media, setMedia] = useState("");

  useEffect(() => {
    const m = materials.find(x => x.code === code);
    if (m) { setTitle(m.title||""); setBody(m.body||""); setMedia(m.media_url||""); }
  }, [code, materials]);

  async function save() {
    setMsg("");
    const res = await fetch("/api/admin/materials", { method:"POST", headers:{ "content-type":"application/json" }, body: JSON.stringify({ code, title, body, media_url: media }) });
    if (!res.ok) { setMsg("Gagal simpan materi"); return; }
    setMsg("✅ Materi tersimpan");
    onSaved();
  }

  async function del() {
    if (!confirm("Hapus materi ini?")) return;
    const res = await fetch(`/api/admin/materials?code=${encodeURIComponent(code)}`, { method:"DELETE" });
    if (!res.ok) { setMsg("Gagal hapus"); return; }
    setMsg("🗑️ Materi dihapus");
    onSaved();
  }

  const codes = ["VC1","VC2","VC3","VC4","VC5","VC6","VC7","BSP"];

  return (
    <Section title="Materi Kelas (VC1–VC7 + BSP)">
      <div className="row">
        <select value={code} onChange={(e)=>setCode(e.target.value)}>
          {codes.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <input style={{ flex: 1 }} placeholder="Judul" value={title} onChange={(e)=>setTitle(e.target.value)} />
      </div>
      <div className="row" style={{ marginTop: 10 }}>
        <textarea placeholder="Isi materi (teks biasa, bot akan kirim sebagai HTML escaped)" value={body} onChange={(e)=>setBody(e.target.value)} />
      </div>
      <div className="row" style={{ marginTop: 10 }}>
        <input style={{ flex: 1 }} placeholder="Media URL (opsional)" value={media} onChange={(e)=>setMedia(e.target.value)} />
      </div>
      <div className="row" style={{ marginTop: 10 }}>
        <button onClick={save}>Simpan</button>
        <button onClick={del} style={{ background:"rgba(255,80,80,.12)", borderColor:"rgba(255,80,80,.3)" }}>Hapus</button>
      </div>
    </Section>
  );
}

function ProductsUI({ products, setMsg, onSaved }: { products: Product[]; setMsg:any; onSaved:any }) {
  const [key, setKey] = useState("allianz_health");
  const [name, setName] = useState("Allianz Health");
  const [url, setUrl] = useState("https://www.allianz.co.id/");
  const [category, setCategory] = useState("Health");

  useEffect(() => {
    const p = products.find(x => x.key === key);
    if (p) { setName(p.name||""); setUrl(p.url||""); setCategory(p.category||""); }
  }, [key, products]);

  async function save() {
    setMsg("");
    const res = await fetch("/api/admin/products", { method:"POST", headers:{ "content-type":"application/json" }, body: JSON.stringify({ key, name, url, category }) });
    if (!res.ok) { setMsg("Gagal simpan produk"); return; }
    setMsg("✅ Produk tersimpan");
    onSaved();
  }

  async function del() {
    if (!confirm("Hapus produk ini?")) return;
    const res = await fetch(`/api/admin/products?key=${encodeURIComponent(key)}`, { method:"DELETE" });
    if (!res.ok) { setMsg("Gagal hapus"); return; }
    setMsg("🗑️ Produk dihapus");
    onSaved();
  }

  return (
    <Section title="Produk & Link Resmi">
      <div className="row">
        <select value={key} onChange={(e)=>setKey(e.target.value)}>
          {products.map(p => <option key={p.key} value={p.key}>{p.key}</option>)}
          <option value="__new">+ tambah baru…</option>
        </select>
        <input placeholder="Key (unique)" value={key === "__new" ? "" : key} onChange={(e)=>setKey(e.target.value)} />
      </div>
      <div className="row" style={{ marginTop: 10 }}>
        <input style={{ flex: 1 }} placeholder="Nama produk" value={name} onChange={(e)=>setName(e.target.value)} />
        <input style={{ flex: 1 }} placeholder="Kategori (opsional)" value={category} onChange={(e)=>setCategory(e.target.value)} />
      </div>
      <div className="row" style={{ marginTop: 10 }}>
        <input style={{ flex: 1 }} placeholder="URL resmi (allianz.co.id)" value={url} onChange={(e)=>setUrl(e.target.value)} />
      </div>
      <div className="row" style={{ marginTop: 10 }}>
        <button onClick={save}>Simpan</button>
        <button onClick={del} style={{ background:"rgba(255,80,80,.12)", borderColor:"rgba(255,80,80,.3)" }}>Hapus</button>
      </div>
      <p className="small">Bot akan share link resmi ini saat user tanya produk.</p>
    </Section>
  );
}

function RatesUI({ rates, products, setMsg, onSaved }: { rates: Rate[]; products: Product[]; setMsg:any; onSaved:any }) {
  const [id, setId] = useState<number | null>(null);
  const [product_key, setPk] = useState(products[0]?.key || "allianz_health");
  const [age_min, setMin] = useState(0);
  const [age_max, setMax] = useState(99);
  const [rate_monthly, setRate] = useState(1200000);
  const [currency, setCur] = useState("IDR");

  useEffect(() => {
    if (!products.length) return;
    setPk(products[0].key);
  }, [products]);

  function pick(r: Rate) {
    setId(r.id);
    setPk(r.product_key);
    setMin(r.age_min);
    setMax(r.age_max);
    setRate(r.rate_monthly);
    setCur(r.currency || "IDR");
  }

  async function save() {
    setMsg("");
    const res = await fetch("/api/admin/rates", { method:"POST", headers:{ "content-type":"application/json" }, body: JSON.stringify({ id, product_key, age_min, age_max, rate_monthly, currency }) });
    if (!res.ok) { setMsg("Gagal simpan rate"); return; }
    setMsg("✅ Rate tersimpan");
    setId(null);
    onSaved();
  }

  async function del(rid?: number) {
    const did = rid ?? id;
    if (!did) return;
    if (!confirm("Hapus rate ini?")) return;
    const res = await fetch(`/api/admin/rates?id=${did}`, { method:"DELETE" });
    if (!res.ok) { setMsg("Gagal hapus rate"); return; }
    setMsg("🗑️ Rate dihapus");
    setId(null);
    onSaved();
  }

  const filtered = useMemo(() => rates.filter(r => r.product_key === product_key), [rates, product_key]);

  return (
    <Section title="Tabel Premi (usia → rate)">
      <div className="row">
        <select value={product_key} onChange={(e)=>setPk(e.target.value)}>
          {products.map(p => <option key={p.key} value={p.key}>{p.name}</option>)}
        </select>
        <input type="number" placeholder="Usia min" value={age_min} onChange={(e)=>setMin(Number(e.target.value))} />
        <input type="number" placeholder="Usia max" value={age_max} onChange={(e)=>setMax(Number(e.target.value))} />
      </div>
      <div className="row" style={{ marginTop: 10 }}>
        <input type="number" style={{ flex: 1 }} placeholder="Rate per bulan (IDR)" value={rate_monthly} onChange={(e)=>setRate(Number(e.target.value))} />
        <input style={{ width: 120 }} placeholder="Currency" value={currency} onChange={(e)=>setCur(e.target.value)} />
      </div>
      <div className="row" style={{ marginTop: 10 }}>
        <button onClick={save}>{id ? "Update" : "Tambah"} Rate</button>
        {id ? <button onClick={()=>del()} style={{ background:"rgba(255,80,80,.12)", borderColor:"rgba(255,80,80,.3)" }}>Hapus</button> : null}
      </div>

      <div className="hr" />
      <p className="small">Klik item untuk edit:</p>
      <div className="row" style={{ flexDirection:"column" }}>
        {filtered.map(r => (
          <div key={r.id} className="row" style={{ justifyContent:"space-between" }}>
            <button onClick={()=>pick(r)} style={{ width:"100%", textAlign:"left" }}>
              {r.age_min}–{r.age_max} tahun → {new Intl.NumberFormat("id-ID").format(r.rate_monthly)} / bulan
            </button>
            <button onClick={()=>del(r.id)} style={{ background:"rgba(255,80,80,.10)", borderColor:"rgba(255,80,80,.25)" }}>🗑️</button>
          </div>
        ))}
      </div>
    </Section>
  );
}

function StoriesUI({ stories, setMsg, onSaved }: { stories: Story[]; setMsg:any; onSaved:any }) {
  const [id, setId] = useState<number|null>(null);
  const [name, setName] = useState("");
  const [level, setLevel] = useState("MDRT");
  const [year, setYear] = useState(new Date().getFullYear());
  const [quote, setQuote] = useState("");
  const [detail, setDetail] = useState("");

  function pick(s: Story) {
    setId(s.id);
    setName(s.name||"");
    setLevel(s.level||"");
    setYear(s.year||new Date().getFullYear());
    setQuote(s.quote||"");
    setDetail(s.detail||"");
  }

  async function save() {
    setMsg("");
    const res = await fetch("/api/admin/stories", { method:"POST", headers:{ "content-type":"application/json" }, body: JSON.stringify({ id, name, level, year, quote, detail }) });
    if (!res.ok) { setMsg("Gagal simpan kisah"); return; }
    setMsg("✅ Kisah tersimpan");
    setId(null);
    setName(""); setQuote(""); setDetail("");
    onSaved();
  }

  async function del(sid?: number) {
    const did = sid ?? id;
    if (!did) return;
    if (!confirm("Hapus kisah ini?")) return;
    const res = await fetch(`/api/admin/stories?id=${did}`, { method:"DELETE" });
    if (!res.ok) { setMsg("Gagal hapus"); return; }
    setMsg("🗑️ Kisah dihapus");
    setId(null);
    onSaved();
  }

  return (
    <Section title="Kisah Sukses (MDRT/MDiT/TOT)">
      <div className="row">
        <input style={{ flex: 1 }} placeholder="Nama agen" value={name} onChange={(e)=>setName(e.target.value)} />
        <select value={level} onChange={(e)=>setLevel(e.target.value)}>
          <option value="MDRT">MDRT</option>
          <option value="MDiT">MDiT</option>
          <option value="TOT">TOT</option>
        </select>
        <input type="number" style={{ width: 120 }} placeholder="Tahun" value={year} onChange={(e)=>setYear(Number(e.target.value))} />
      </div>
      <div className="row" style={{ marginTop: 10 }}>
        <input style={{ flex: 1 }} placeholder="Quote singkat (opsional)" value={quote} onChange={(e)=>setQuote(e.target.value)} />
      </div>
      <div className="row" style={{ marginTop: 10 }}>
        <textarea placeholder="Detail kisah (opsional)" value={detail} onChange={(e)=>setDetail(e.target.value)} />
      </div>
      <div className="row" style={{ marginTop: 10 }}>
        <button onClick={save}>{id ? "Update" : "Tambah"} Kisah</button>
        {id ? <button onClick={()=>del()} style={{ background:"rgba(255,80,80,.12)", borderColor:"rgba(255,80,80,.3)" }}>Hapus</button> : null}
      </div>

      <div className="hr" />
      <p className="small">Klik item untuk edit:</p>
      <div className="row" style={{ flexDirection:"column" }}>
        {stories.map(s => (
          <div key={s.id} className="row" style={{ justifyContent:"space-between" }}>
            <button onClick={()=>pick(s)} style={{ width:"100%", textAlign:"left" }}>
              {s.name} — {s.level} {s.year}
            </button>
            <button onClick={()=>del(s.id)} style={{ background:"rgba(255,80,80,.10)", borderColor:"rgba(255,80,80,.25)" }}>🗑️</button>
          </div>
        ))}
      </div>
    </Section>
  );
}
