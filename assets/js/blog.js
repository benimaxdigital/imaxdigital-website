"use strict";

const blogSearch = document.getElementById("blog-filter");
const blogCategory = document.getElementById("blog-category");
const blogCount = document.getElementById("blog-count");
const posts = [...document.querySelectorAll("[data-blog-post]")];

function filterPosts() {
  const words = blogSearch.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const category = blogCategory.value;
  let matches = 0;
  for (const post of posts) {
    const inCategory = !category || post.dataset.topic === category;
    const hasWords = words.every((word) => post.textContent.toLowerCase().includes(word));
    post.hidden = !inCategory || !hasWords;
    if (!post.hidden) matches++;
  }
  blogCount.textContent = matches
    ? matches + (matches === 1 ? " article" : " articles")
    : "No articles match. Try another search or topic.";
}

blogSearch.addEventListener("input", filterPosts);
blogCategory.addEventListener("change", filterPosts);
filterPosts();
