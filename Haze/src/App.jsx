import { useState } from 'react'

const bouquets = [
  { id: 1, image: 'b1', name: 'Blush Stargazer', category: 'Pink', price: 89, note: 'Pink oriental lilies, eucalyptus', petal: '#eaa6ba', bg: 'from-primary/30 to-base-200' },
  { id: 2, image: 'b2', name: 'Pure Casablanca', category: 'White', price: 95, note: 'White lilies, baby’s breath', petal: '#ffffff', bg: 'from-secondary/40 to-base-200' },
  { id: 3, image: 'b3', name: 'Garden Whisper', category: 'Mixed', price: 110, note: 'Pink & white lilies, sage greens', petal: '#f6c9d5', bg: 'from-base-300 to-secondary/30' },
  { id: 4, image: 'b4', name: 'Rosy Morning', category: 'Pink', price: 75, note: 'Soft pink Asiatic lilies', petal: '#f2b9c9', bg: 'from-primary/20 to-base-100' },
  { id: 5, image: 'b5', name: 'Snow Petal', category: 'White', price: 82, note: 'White lilies, ruscus leaves', petal: '#fffafa', bg: 'from-secondary/30 to-base-100' },
  { id: 6, image: 'b6', name: 'Lily Meadow', category: 'Mixed', price: 128, note: 'Signature hand-tied mixed bouquet', petal: '#eebfcc', bg: 'from-primary/25 to-secondary/30' },
]

const categories = ['All', 'Pink', 'White', 'Mixed']

// Every image inside src/assets, looked up by file name without the extension
const assetFiles = import.meta.glob('./assets/**/*.{jpg,jpeg,png,webp,avif,gif,JPG,JPEG,PNG,WEBP}', { eager: true, import: 'default' })
const assetByName = {}
for (const [path, url] of Object.entries(assetFiles)) {
  const name = path.split('/').pop().replace(/\.[^.]+$/, '').toLowerCase()
  assetByName[name] = url
}

// Use the file from src/assets if it exists, otherwise try the public folder
const sourcesFor = (name) =>
  assetByName[name]
    ? [assetByName[name]]
    : ['jpg', 'jpeg', 'png', 'webp'].flatMap((ext) => [`/${name}.${ext}`, `/images/${name}.${ext}`])

function Lily({ petal = '#eaa6ba', className = '' }) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <path d="M60 62 C58 85 60 100 62 116" stroke="#6f9274" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M61 96 C74 90 82 92 88 84 C76 82 66 86 61 96Z" fill="#b9d1b3" />
      {[0, 60, 120, 180, 240, 300].map((angle) => (
        <path
          key={angle}
          d="M60 60 C50 44 52 24 60 12 C68 24 70 44 60 60Z"
          fill={petal}
          stroke="#e3a1b4"
          strokeWidth="0.8"
          transform={`rotate(${angle} 60 60)`}
        />
      ))}
      {[30, 150, 270].map((angle) => (
        <g key={angle} transform={`rotate(${angle} 60 60)`}>
          <line x1="60" y1="60" x2="60" y2="42" stroke="#6f9274" strokeWidth="1" />
          <circle cx="60" cy="41" r="2" fill="#d99a5b" />
        </g>
      ))}
      <circle cx="60" cy="60" r="3.5" fill="#b9d1b3" />
    </svg>
  )
}

// Shows the photo; falls back to the drawn lily if no file is found
function Photo({ name, alt, className, children }) {
  const sources = sourcesFor(name)
  const [index, setIndex] = useState(0)
  if (index >= sources.length) return children
  return <img src={sources[index]} alt={alt} className={className} onError={() => setIndex(index + 1)} />
}

function App() {
  const [filter, setFilter] = useState('All')
  const [cart, setCart] = useState([])
  const [sent, setSent] = useState(false)

  const shown = filter === 'All' ? bouquets : bouquets.filter((b) => b.category === filter)
  const total = cart.reduce((sum, item) => sum + item.price, 0)

  const handleSubmit = (e) => {
    e.preventDefault()
    setSent(true)
    e.target.reset()
  }

  return (
    <div data-theme="lily" className="min-h-screen bg-base-100 text-base-content">
      {/* Navbar */}
      <header className="navbar sticky top-0 z-20 bg-base-100/80 px-4 backdrop-blur md:px-10">
        <div className="navbar-start">
          <a href="#home" className="flex items-center gap-2">
            <Lily className="h-8 w-8" />
            <span className="font-serif text-2xl tracking-wide">Lily &amp; Bloom</span>
          </a>
        </div>
        <nav className="navbar-center hidden md:flex">
          <ul className="menu menu-horizontal gap-2 text-sm tracking-widest uppercase">
            <li><a href="#shop">Shop</a></li>
            <li><a href="#about">About</a></li>
            <li><a href="#contact">Contact</a></li>
          </ul>
        </nav>
        <div className="navbar-end">
          <div className="dropdown dropdown-end">
            <button tabIndex={0} className="btn btn-ghost btn-circle" aria-label="Cart">
              <div className="indicator">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 8h12l-1 12H7L6 8zm3 0V6a3 3 0 016 0v2" />
                </svg>
                {cart.length > 0 && <span className="badge badge-primary badge-sm indicator-item">{cart.length}</span>}
              </div>
            </button>
            <div tabIndex={0} className="card dropdown-content card-sm z-30 mt-3 w-64 border border-base-300 bg-base-100">
              <div className="card-body">
                <h3 className="font-serif text-xl">Your basket</h3>
                {cart.length === 0 ? (
                  <p className="text-sm opacity-70">Nothing here yet.</p>
                ) : (
                  <>
                    <ul className="space-y-1 text-sm">
                      {cart.map((item, i) => (
                        <li key={i} className="flex justify-between">
                          <span>{item.name}</span>
                          <span>RM{item.price}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="divider my-1"></div>
                    <p className="flex justify-between font-semibold">
                      <span>Total</span>
                      <span>RM{total}</span>
                    </p>
                    <button className="btn btn-ghost btn-sm" onClick={() => setCart([])}>Clear basket</button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section id="home" className="relative flex min-h-[34rem] items-center justify-center overflow-hidden bg-[#4a0f24] px-4 py-24 md:min-h-[40rem]">
        {/* Background photo: a file named hero-bg */}
        <Photo name="hero-bg" alt="" className="absolute inset-0 h-full w-full object-cover">
          <div className="absolute inset-0 bg-gradient-to-br from-[#5c1830] to-[#3a0b1c]"></div>
        </Photo>
        {/* Dark tint so the text stays readable over the photo */}
        <div className="absolute inset-0 bg-[#3a0b1c]/55"></div>

        <div className="relative max-w-2xl text-center text-white">
          <p className="mb-3 text-xs tracking-[0.3em] text-secondary uppercase">Fresh lilies, daily</p>
          <h1 className="font-serif text-5xl leading-tight md:text-7xl">
            Soft blooms for <em className="text-primary">sweet</em> moments
          </h1>
          <p className="mx-auto mt-5 max-w-md opacity-90">
            Hand-tied lily bouquets in blush pink, pure white and garden green, wrapped with love and delivered to your door.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href="#shop" className="btn btn-primary px-8">Shop bouquets</a>
            <a href="#about" className="btn btn-outline border-white px-8 text-white hover:bg-white hover:text-[#4a0f24]">Our story</a>
          </div>
        </div>
      </section>

      {/* Promises */}
      <section className="mx-auto grid max-w-5xl gap-4 px-4 py-10 text-center sm:grid-cols-3">
        {[
          ['Freshly cut', 'Picked every morning'],
          ['Same-day delivery', 'Order before 2pm'],
          ['Gift ready', 'Free handwritten card'],
        ].map(([title, text]) => (
          <div key={title} className="rounded-box bg-base-200 p-6">
            <h3 className="font-serif text-xl">{title}</h3>
            <p className="text-sm opacity-70">{text}</p>
          </div>
        ))}
      </section>

      {/* Shop */}
      <section id="shop" className="mx-auto max-w-5xl scroll-mt-20 px-4 py-14">
        <div className="text-center">
          <p className="text-xs tracking-[0.3em] text-accent uppercase">The collection</p>
          <h2 className="mt-2 font-serif text-4xl">Lily bouquets</h2>
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setFilter(c)}
              className={`btn btn-sm px-5 ${filter === c ? 'btn-primary' : 'btn-ghost'}`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((b) => (
            <article key={b.id} className="card border border-base-300 bg-base-100 transition hover:-translate-y-1">
              <figure className={`h-64 bg-gradient-to-br ${b.bg}`}>
                <Photo name={b.image} alt={b.name} className="h-full w-full object-cover">
                  <Lily petal={b.petal} className="h-36 w-36" />
                </Photo>
              </figure>
              <div className="card-body">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="card-title font-serif text-2xl font-medium">{b.name}</h3>
                  <span className="badge badge-secondary badge-sm mt-2">{b.category}</span>
                </div>
                <p className="text-sm opacity-70">{b.note}</p>
                <div className="card-actions mt-3 items-center justify-between">
                  <span className="text-lg font-semibold">RM{b.price}</span>
                  <button className="btn btn-primary btn-sm" onClick={() => setCart([...cart, b])}>
                    Add to basket
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* About */}
      <section id="about" className="scroll-mt-20 bg-secondary/25 px-4 py-16">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs tracking-[0.3em] text-accent uppercase">Our story</p>
          <h2 className="mt-2 font-serif text-4xl">A little shop that loves lilies</h2>
          <p className="mt-5 opacity-80">
            Lily &amp; Bloom began with one bucket of pink lilies at a weekend market. Today we still arrange every bouquet by hand, keeping things simple, soft and full of heart.
          </p>
          <div className="stats stats-vertical mt-8 bg-base-100 sm:stats-horizontal">
            <div className="stat">
              <div className="stat-value font-serif font-medium text-primary">2,400+</div>
              <div className="stat-desc">bouquets delivered</div>
            </div>
            <div className="stat">
              <div className="stat-value font-serif font-medium text-accent">12</div>
              <div className="stat-desc">lily varieties</div>
            </div>
            <div className="stat">
              <div className="stat-value font-serif font-medium text-primary">4.9</div>
              <div className="stat-desc">customer rating</div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="mx-auto max-w-xl scroll-mt-20 px-4 py-16">
        <div className="text-center">
          <p className="text-xs tracking-[0.3em] text-accent uppercase">Say hello</p>
          <h2 className="mt-2 font-serif text-4xl">Order a custom bouquet</h2>
        </div>

        {sent && (
          <div role="alert" className="alert alert-success mt-6">
            <span>Thank you! We’ll reply to your message soon.</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input type="text" required placeholder="Your name" className="input w-full" />
          <input type="email" required placeholder="Email address" className="input w-full" />
          <select className="select w-full" defaultValue="">
            <option value="" disabled>Choose an occasion</option>
            <option>Birthday</option>
            <option>Anniversary</option>
            <option>Wedding</option>
            <option>Just because</option>
          </select>
          <textarea required placeholder="Tell us about your dream bouquet" className="textarea h-28 w-full rounded-3xl"></textarea>
          <button type="submit" className="btn btn-primary btn-block">Send message</button>
        </form>
      </section>

      {/* Footer */}
      <footer className="footer footer-center gap-3 bg-base-200 p-8 text-sm">
        <div className="flex items-center gap-2">
          <Lily className="h-6 w-6" />
          <span className="font-serif text-xl">Lily &amp; Bloom</span>
        </div>
        <p className="opacity-70">Open daily, 9am – 7pm · hello@lilyandbloom.com</p>
        <p className="opacity-50">© 2026 Lily &amp; Bloom Florist</p>
      </footer>
    </div>
  )
}

export default App
