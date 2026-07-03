export function DemoArticle() {
  return (
    <article className="prose-demo">
      <p className="lead">
        Highlight any sentence below — or anywhere else on this page — by
        dragging your cursor across it. A translation popup will appear
        right where you left off.
      </p>

      <h2>The quiet architecture of a good translation tool</h2>
      <p>
        Most translation tools ask you to leave what you&rsquo;re reading,
        paste text into a separate box, and wait. The interesting design
        problem is the opposite: how do you translate something without
        ever pulling someone out of the page they&rsquo;re already on? The
        answer turns out to be selection itself. People already know how
        to select text — it needs no instructions, no onboarding, no
        button to find.
      </p>

      <h2>Offline by design</h2>
      <p>
        This demo talks to a Flask backend running entirely on your own
        machine. Translations are produced by Argos Translate, an
        open-source engine that runs locally once its language models are
        downloaded — no API keys, no per-request billing, no data leaving
        your computer.
      </p>

      <blockquote>
        &ldquo;Le meilleur outil est celui qu&rsquo;on ne remarque
        pas.&rdquo;
        <span>— roughly, &ldquo;the best tool is the one you don&rsquo;t notice&rdquo;</span>
      </blockquote>

      <h2>Try it in a few languages</h2>
      <ul>
        <li>Der schnelle braune Fuchs springt über den faulen Hund.</li>
        <li>El rápido zorro marrón salta sobre el perro perezoso.</li>
        <li>敏捷的棕色狐狸跳过懒狗。</li>
        <li>तेज़ भूरी लोमड़ी आलसी कुत्ते के ऊपर से कूदती है।</li>
      </ul>

      <p>
        Selecting only part of a sentence works too — try dragging across
        just a few words in the middle of this paragraph instead of the
        whole thing, and notice how the popup follows your selection
        rather than jumping to a fixed spot on the page.
      </p>
    </article>
  );
}
