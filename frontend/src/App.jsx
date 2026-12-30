import { useEffect, useState } from "react";

const API = "http://127.0.0.1:8000/api/posts/";

export default function App() {
  const [posts, setPosts] = useState([]);

  async function loadPosts() {
    const response = await fetch(API);
    setPosts(await response.json());
  }

  useEffect(() => {
    loadPosts();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.target;
    await fetch(API, { method: "POST", body: new FormData(form) });
    form.reset();
    loadPosts();
  }

  async function claim(id) {
    await fetch(`${API}${id}/`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ claimed: true }),
    });
    loadPosts();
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