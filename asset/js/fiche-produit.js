(() => {
  const cards = document.querySelectorAll(".page-marque .produits .produit");
  if (!cards.length) return;

  const dialog = document.createElement("dialog");
  dialog.className = "fiche-produit-dialogue";
  dialog.setAttribute("aria-labelledby", "fiche-produit-titre");

  const panel = document.createElement("div");
  panel.className = "fiche-produit-panneau";

  const closeButton = document.createElement("button");
  closeButton.className = "fiche-produit-fermer";
  closeButton.type = "button";
  closeButton.setAttribute("aria-label", "Fermer la fiche produit");
  closeButton.textContent = "×";
  closeButton.addEventListener("click", () => dialog.close());

  const image = document.createElement("img");
  image.className = "fiche-produit-image";

  const content = document.createElement("div");
  content.className = "fiche-produit-contenu";

  const title = document.createElement("h2");
  title.id = "fiche-produit-titre";

  const details = document.createElement("div");
  details.className = "fiche-produit-details";

  const options = document.createElement("div");
  options.className = "fiche-produit-options";

  const orderLink = document.createElement("a");
  orderLink.className = "commander";
  orderLink.target = "_blank";
  orderLink.rel = "noopener noreferrer";
  orderLink.textContent = "Commander sur WhatsApp";

  content.append(title, details, options, orderLink);
  panel.append(closeButton, image, content);
  dialog.append(panel);
  document.body.append(dialog);

  const makeOption = (label, values, type) => {
    if (!values.length) return null;

    const wrapper = document.createElement("label");
    wrapper.className = "fiche-produit-option";
    wrapper.textContent = label;

    const select = document.createElement("select");
    select.dataset.optionType = type;

    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = `Choisir ${label.toLowerCase()}`;
    select.append(placeholder);

    values.forEach((value) => {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = value;
      select.append(option);
    });

    wrapper.append(select);
    options.append(wrapper);
    return select;
  };

  const valuesFrom = (card, attribute) => (card.dataset[attribute] || "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);

  const openCard = (card) => {
    const productImage = card.querySelector("img.photo");
    const productTitle = card.querySelector("h2, h3");
    const orderButton = card.querySelector("a.commander");
    if (!productImage || !productTitle || !orderButton) {
      throw new Error("Une fiche produit doit contenir une photo, un titre et un lien de commande.");
    }

    image.src = productImage.currentSrc || productImage.src;
    image.alt = productImage.alt || productTitle.textContent.trim();
    title.textContent = productTitle.textContent.trim();
    details.replaceChildren();

    card.querySelectorAll("p, strong").forEach((item) => {
      const paragraph = document.createElement("p");
      paragraph.textContent = item.textContent.trim();
      if (item.matches("strong")) paragraph.className = "fiche-produit-prix";
      if (paragraph.textContent) details.append(paragraph);
    });

    options.replaceChildren();
    const colorSelect = makeOption("Couleur", valuesFrom(card, "colors"), "couleur");
    const versionSelect = makeOption("Version", valuesFrom(card, "versions"), "version");
    const baseMessage = new URL(orderButton.href).searchParams.get("text") || "";

    const updateOrderLink = () => {
      const selections = [];
      if (colorSelect && colorSelect.value) selections.push(`couleur : ${colorSelect.value}`);
      if (versionSelect && versionSelect.value) selections.push(`version : ${versionSelect.value}`);
      const message = selections.length
        ? `${baseMessage.replace(/[.!?]\s*$/, "")}, ${selections.join(", ")}.`
        : baseMessage;
      const url = new URL(orderButton.href);
      url.searchParams.set("text", message);
      orderLink.href = url.toString();
    };

    if (colorSelect) colorSelect.addEventListener("change", updateOrderLink);
    if (versionSelect) versionSelect.addEventListener("change", updateOrderLink);
    updateOrderLink();

    card.setAttribute("aria-expanded", "true");
    dialog.showModal();
  };

  cards.forEach((card) => {
    const productTitle = card.querySelector("h2, h3");
    if (!productTitle) {
      throw new Error("Chaque fiche produit doit avoir un titre.");
    }

    card.tabIndex = 0;
    card.setAttribute("aria-haspopup", "dialog");
    card.setAttribute("aria-label", `Ouvrir la fiche produit : ${productTitle.textContent.trim()}`);
    card.addEventListener("click", (event) => {
      if (event.target.closest("a, button, input, select, textarea")) return;
      openCard(card);
    });
    card.addEventListener("keydown", (event) => {
      if (event.target !== card || (event.key !== "Enter" && event.key !== " ")) return;
      event.preventDefault();
      openCard(card);
    });
  });

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    dialog.close();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && dialog.open) {
      event.preventDefault();
      dialog.close();
    }
  }, true);
  dialog.addEventListener("close", () => {
    cards.forEach((card) => card.setAttribute("aria-expanded", "false"));
  });
})();
