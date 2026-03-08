const creatures = [
  {
    id: 1,
    name: "Curupira",
    origin: "Brazil",
    category: "Forest Guardian",
    dangerLevel: "Medium",
    description:
      "A creature from Brazilian folklore known for protecting the forest. It has backward feet that confuse hunters.",
    image: "https://via.placeholder.com/300x200?text=Curupira"
  },

  {
    id: 2,
    name: "Banshee",
    origin: "Ireland",
    category: "Spirit",
    dangerLevel: "High",
    description:
      "A female spirit from Irish folklore whose scream warns of an approaching death.",
    image: "https://via.placeholder.com/300x200?text=Banshee"
  },

  {
    id: 3,
    name: "Yeti",
    origin: "Himalayas",
    category: "Humanoid",
    dangerLevel: "Unknown",
    description:
      "A legendary ape-like creature said to inhabit the Himalayan mountains.",
    image: "https://via.placeholder.com/300x200?text=Yeti"
  }
];

const creatureList = document.getElementById("creatureList");

function renderCreatures(list) {
  creatureList.innerHTML = "";

  list.forEach(creature => {

    const card = document.createElement("li");
    card.classList.add("creature-card");

    card.innerHTML = `
      <img src="${creature.image}" alt="${creature.name}">
      <h2>${creature.name}</h2>
      <p><strong>Origin:</strong> ${creature.origin}</p>
      <p><strong>Category:</strong> ${creature.category}</p>
      <p><strong>Danger:</strong> ${creature.dangerLevel}</p>
      <p>${creature.description}</p>
    `;

    creatureList.appendChild(card);

  });
}

renderCreatures(creatures);

const searchInput = document.getElementById("searchInput");

searchInput.addEventListener("input", () => {

  const value = searchInput.value.toLowerCase();

  const filteredCreatures = creatures.filter(creature =>
    creature.name.toLowerCase().includes(value)
  );

  renderCreatures(filteredCreatures);

});