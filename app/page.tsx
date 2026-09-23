import Link from "next/link";

const featuredItems = [
  { name: "Air Pro Headphones", price: "$149", tag: "Audio", image: "🎧" },
  { name: "Luna Smartwatch", price: "$219", tag: "Wearables", image: "⌚" },
  { name: "Cloud Knit Set", price: "$89", tag: "Apparel", image: "🧶" },
  { name: "Terra Lamp", price: "$64", tag: "Home", image: "💡" },
];

export default function Home() {
  return (
    <main className="home-page">
      <section style={{ maxWidth: "1400px", margin: "0 auto", padding: "3rem 7rem" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1.5rem" }}>
          {featuredItems.map((item) => (
            <article
              key={item.name}
              style={{
                background: "#fff",
                border: "1px solid #dfe7df",
                padding: "1.5rem",
                boxShadow: "0 16px 30px rgba(24, 63, 58, 0.04)",
              }}
            >
              <div
                style={{
                  display: "grid",
                  placeItems: "center",
                  minHeight: "180px",
                  marginBottom: "1rem",
                  background: "linear-gradient(135deg, #eef2ff, #fdf3dd)",
                  color: "#183f3a",
                  fontWeight: 700,
                  letterSpacing: "0.12em",
                  textTransform: "uppercase",
                  fontSize: "0.72rem",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                <div
                  aria-label={item.tag}
                  style={{
                    display: "grid",
                    placeItems: "center",
                    width: "100%",
                    height: "100%",
                    fontSize: "4.5rem",
                    background: "radial-gradient(circle at top, rgba(255,255,255,0.7), rgba(255,255,255,0) 60%)",
                  }}
                >
                  {item.image}
                </div>
                <span
                  style={{
                    position: "absolute",
                    left: "1rem",
                    bottom: "0.8rem",
                    background: "rgba(24, 63, 58, 0.8)",
                    color: "#f5f3ed",
                    padding: "0.35rem 0.6rem",
                    fontSize: "0.62rem",
                    letterSpacing: "0.12em",
                  }}
                >
                  {item.tag}
                </span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", alignItems: "center" }}>
                <div>
                  <h3 style={{ margin: "0 0 0.6rem", fontSize: "1.25rem", fontWeight: 500, color: "#183f3a" }}>{item.name}</h3>
                  <p style={{ margin: 0, color: "#40514a" }}>{item.price}</p>
                </div>
                <button
                  type="button"
                  style={{
                    border: "none",
                    background: "#183f3a",
                    color: "#f5f3ed",
                    padding: "0.75rem 1rem",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  Add
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
