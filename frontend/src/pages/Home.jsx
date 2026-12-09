import ServiceCard from '../components/ServiceCard'

function Home() {
  return (
    <section>
      <h1>Welcome to Mtaani</h1>
      <p className="tagline">Everything in your neighbourhood, one tap away.</p>
      <div className="card-grid">
        <ServiceCard
          icon="🍲"
          title="Chakula Rescue"
          description="Grab discounted leftovers from kibandas and restaurants before they close."
          to="/chakula"
        />
        <ServiceCard
          icon="🧰"
          title="Kazi Micro-Gigs"
          description="Post a small job or pick one up and earn, right in your area."
          to="/kazi"
        />
      </div>
    </section>
  )
}

export default Home