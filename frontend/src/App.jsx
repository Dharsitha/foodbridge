import { useEffect, useState } from "react";

const API = "http://127.0.0.1:8000/api/";

export default function App() {
  const [auth, setAuth] = useState(JSON.parse(localStorage.getItem("auth")));
  const [isNew, setIsNew] = useState(false);
  const [posts, setPosts] = useState([]);

  function saveAuth(value) {
    localStorage.setItem("auth", JSON.stringify(value));
    setAuth(value);
  }

  async function request(path, body) {
    const response = await fetch(API + path, {
      method: body ? "POST" : "GET",
      headers: auth ? { Authorization: `Token ${auth.token}` } : {},
      body,
    });
    const data = await response.json();
    if (response.status === 401) saveAuth(null);
    if (!response.ok) {
      alert(Object.values(data).flat().join(" "));
      return null;
    }
    return data;
  }

  async function loadPosts() {
    const data = await request("posts/");
    if (data) setPosts(data);
  }

    useEffect(() => {
    if (!auth) return;
    loadPosts();
    const timer = setInterval(loadPosts, 5000);
    return () => clearInterval(timer);
  }, [auth]);

  async function handleLogin(event) {
    event.preventDefault();
    const data = await request(isNew ? "register/" : "login/", new FormData(event.target));
    if (data) saveAuth(data);
  }

  async function handlePost(event) {
    event.preventDefault();
    const form = event.target;
    if (await request("posts/", new FormData(form))) form.reset();
    loadPosts();
  }

  async function claim(id) {
    await request(`posts/${id}/claim/`, new FormData());
    loadPosts();
  }

  return (
    <>
      <header>
        <h1>FoodBridge</h1>
        <p>Share surplus food before it goes to waste.</p>
      </header>
      <main>
        {!auth ? (
          <form onSubmit={handleLogin}>
            <input name="username" placeholder="Username" required />
            <input name="password" type="password" placeholder="Password (8+ characters)" required />
            {isNew && (
              <select name="role">
                <option value="donor">I am a donor</option>
                <option value="ngo">I am an NGO</option>
              </select>
            )}
            <button type="submit">{isNew ? "Register" : "Login"}</button>
            <button type="button" onClick={() => setIsNew(!isNew)}>
              {isNew ? "I have an account" : "Create account"}
            </button>
          </form>
        ) : (
          <>
            <button onClick={() => saveAuth(null)}>Logout ({auth.role})</button>
            {auth.role === "donor" && (
              <form onSubmit={handlePost}>
                <input name="food" placeholder="Food name" required />
                <input name="quantity" type="number" min="1" placeholder="Servings" required />
                <input name="location" placeholder="Pickup location" required />
                <button type="submit">Post Food</button>
              </form>
            )}
            <ul>
              {posts.map(p => (
                <li key={p.id}>
                  {p.food} - {p.quantity} servings - {p.location}
                  {p.claimed && " (Claimed)"}
                  {auth.role === "ngo" && !p.claimed && (
                    <button onClick={() => claim(p.id)}>Claim</button>
                  )}
                </li>
              ))}
            </ul>
          </>
        )}
      </main>
    </>
  );
}