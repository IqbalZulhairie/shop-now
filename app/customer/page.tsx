import CategorySidebar from "@/app/components/category-sidebar";

export default function HomePage() {
  return (
    <div className="home-shell">
    <CategorySidebar />
    <main className="home-page">
        <section style={{ maxWidth: "1400px", margin: "0 auto", padding: "3rem 7rem" }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1.5rem" }}>
                <h1 style={{ gridColumn: "1 / -1", textAlign: "center", fontSize: "2rem", marginBottom: "2rem" }}>Customer Dashboard</h1>
        </div>
        </section>
    </main>
    </div>
  );
}
