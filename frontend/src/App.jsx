import { useState } from "react";

export default function App() {
  const [posts, setPosts] = useState([]);

  function handleSubmit(event) {
    event.preventDefault();
    const data = new FormData(event.target);
    const post = Object.fromEntries(data);
    setPosts([...posts, { ...post, id: Date.now(), claimed: false }]);
    event.target.reset();
  }

  function claim(id) {
    setPosts(posts.map(p => (p.id === id ? { ...p, claimed: true } : p)));
  }

  return (
    <>
      <header>
        <h1>FoodBridge</h1>
        <p>Share surplus food before it goes to waste.</p>
      </header>
      <main>
        <form onSubmit={handleSubmit}>
          <input name="food" placeholder="Food name" required />
          <input name="quantity" type="number" min="1" placeholder="Servings" required />
          <input name="location" placeholder="Pickup location" required />
          <button type="submit">Post Food</button>
        </form>
        <ul>
          {posts.map(p => (
            <li key={p.id}>
              {p.food} - {p.quantity} servings - {p.location}
              <button onClick={() => claim(p.id)} disabled={p.claimed}>
                {p.claimed ? "Claimed" : "Claim"}
              </button>
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}