import { Link } from "react-router";
import { TomatoIllustration } from "./TomatoIllustration";

export function RecipesHero() {
  return (
    <section className="recipes-hero">
      <div className="recipes-hero-decoration" aria-hidden="true">
        <div className="lavender-blob" />
        <TomatoIllustration />
      </div>

      <div className="recipes-hero-content">
        <h1>
          What's
          <br />
          cooking
          <br />
          today?
        </h1>

        <p>
          Your personal recipe book
          <br />
          for everyday deliciousness.
        </p>

        <Link to="/recipes/new" className="button button-primary hero-button">
          <span aria-hidden="true">+</span>
          New recipe
        </Link>
      </div>
    </section>
  );
}
