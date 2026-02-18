import Link from "next/link";

export default function Home() {
  return (
    <div className="container">
      <div className="card">
        <div className="badge">🤖 @gomdit_bot <span className="small">Next.js + Vercel + QStash + Neon</span></div>
        <h1 className="h1" style={{marginTop:12}}>GoMDiT — Hi Vision Bot</h1>
        <p className="muted">
          Ini project bot Telegram (webhook cepat + worker) + dashboard admin sederhana.
        </p>
        <div className="row" style={{marginTop:12}}>
          <Link href="/dashboard"><button>Masuk Dashboard Admin</button></Link>
          <a href="https://core.telegram.org/bots/api" target="_blank" rel="noreferrer"><button>Dokumentasi Telegram</button></a>
        </div>
        <div className="hr" />
        <p className="small">
          Setup lengkap ada di README.md — termasuk schema DB, seed, dan cara setWebhook.
        </p>
      </div>
    </div>
  );
}
