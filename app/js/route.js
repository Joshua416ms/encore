(function () {
  try {
    if (!location.search && localStorage.getItem("standby.app") === "nightstand") {
      document.documentElement.classList.add("ns-up");
    }
  } catch (e) {  }
})();
