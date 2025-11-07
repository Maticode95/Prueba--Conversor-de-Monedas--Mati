const btnUser = document.getElementById("btnUser");
const nombre = document.getElementById("nombre");
const email = document.getElementById("email");
const foto = document.getElementById("foto");

async function getRandomUser() {
  const res = await fetch("https://randomuser.me/api/");
  const data = await res.json();
  const user = data.results[0];

  nombre.innerHTML = `Nombre: ${user.name.first} ${user.name.last}`;
  email.innerHTML = `Email: ${user.email}`;
  foto.src = user.picture.large;
}

btnUser.addEventListener("click", getRandomUser);
