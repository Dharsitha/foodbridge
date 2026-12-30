const form = document.getElementById("donateForm");

form.addEventListener("submit", function (event) {
  event.preventDefault(); // stop the page from reloading

  const food = document.getElementById("food").value;
  const quantity = document.getElementById("quantity").value;
  const place = document.getElementById("location").value;

  const item = document.createElement("li");
  item.textContent = food + " - " + quantity + " servings - " + place;
  document.getElementById("list").appendChild(item);

  form.reset();
});