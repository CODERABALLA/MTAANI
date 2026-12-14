import ServiceCard from '../components/ServiceCard'

function Home() {
  return (
    <section>
      <h1>Welcome to Mtaani</h1>
      <p className="tagline">
        Rescue good food and find small jobs in your neighbourhood, and pay with M-Pesa.
      </p>
      <div className="card-grid">
        <ServiceCard
          image="/static/home-chakula.jpg"
          title="Chakula Rescue"
          description="Grab discounted leftovers from kibandas and restaurants before they close."
          to="/chakula"
        />
        <ServiceCard
          image="/static/home-kazi.jpg"
          title="Kazi Micro-Gigs"
          description="Post a small job or pick one up and earn, right in your area."
          to="/kazi"
        />
      </div>
    </section>
  )
}

export default Home