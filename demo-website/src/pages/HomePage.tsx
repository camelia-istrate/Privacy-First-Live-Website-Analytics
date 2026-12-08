import { Link } from 'react-router'
import './pages.css'

export default function HomePage() {
  return (
    <div className="store-page home-page">
      <section className="home-hero">
        <div className="hero-copy">
          <p className="store-eyebrow">A slower kind of shopping</p>
          <h1>Good things for the everyday.</h1>
          <p className="hero-description">
            Considered objects for home, work, and all the small moments in
            between.
          </p>
          <Link className="store-button" to="/products">
            Explore the collection <span aria-hidden="true">→</span>
          </Link>
          <p className="hero-footnote">
            A little less, chosen a little better.
          </p>
        </div>
        <div
          className="hero-art"
          role="img"
          aria-label="Abstract illustration of a vase and a sun"
        >
          <div className="art-sun" />
          <div className="art-shadow" />
          <div className="art-vase">
            <span />
          </div>
          <div className="art-stem art-stem-one" />
          <div className="art-stem art-stem-two" />
          <span className="art-caption">OBJECTS FOR DAILY RITUALS</span>
        </div>
      </section>

      <section className="home-note">
        <span className="home-note-mark" aria-hidden="true">
          ✳
        </span>
        <p>
          A small, fictional shop made for exploring how people move through a
          website.
        </p>
      </section>
    </div>
  )
}
