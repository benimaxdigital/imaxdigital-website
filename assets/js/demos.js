"use strict";

const demos = [...document.querySelectorAll(".demo-card video")];
for (const demo of demos) {
  demo.addEventListener("play", () => {
    for (const other of demos) {
      if (other !== demo && !other.paused) other.pause();
    }
  });
  const source = demo.querySelector("source");
  source.addEventListener("error", () => {
    const message = demo.closest(".demo-card").querySelector(".demo-message");
    message.textContent = "Playback is unavailable here. Use the video link below.";
    message.hidden = false;
  });
}
