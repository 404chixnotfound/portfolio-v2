import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { PROJECTS, getProject, nextProject, TOOL_PROJECTS, SOCIALS } from "../src/lib/content.ts";

test("selected work has unique sequential indices and a featured NOT WHOT case study", () => {
  assert.equal(PROJECTS[0].slug, "not-whot");
  assert.equal(new Set(PROJECTS.map((p) => p.slug)).size, PROJECTS.length);
  for (const [i, project] of PROJECTS.entries()) {
    assert.equal(project.index, String(i + 1).padStart(2, "0"));
    assert.equal(getProject(project.slug), project);
    assert.equal(nextProject(project.slug), PROJECTS[(i + 1) % PROJECTS.length]);
    assert.ok(project.role && project.contribution && project.outcomes.length);
    assert.ok(project.links.length);
  }
});

test("all project media and linked skill references exist", () => {
  const pathsFor = (set) => set.split(",").map((entry) => entry.trim().split(/\s+/)[0]);
  for (const project of PROJECTS) {
    const paths = [project.thumb, ...pathsFor(project.thumbSet)];
    if (project.media.kind === "image") paths.push(project.media.src, ...pathsFor(project.media.srcSet));
    for (const path of paths) {
      assert.ok(existsSync(fileURLToPath(new URL(`../public${path}`, import.meta.url))), path);
    }
  }
  for (const slugs of Object.values(TOOL_PROJECTS)) {
    for (const slug of slugs) assert.ok(getProject(slug), slug);
  }
});

test("GitHub profile links use the correct account", () => {
  const profile = "https://github.com/404chixnotfound";
  assert.equal(SOCIALS.find((social) => social.label === "GitHub")?.href, profile);
  const wrap = readFileSync(new URL("../src/wrap/wrap.html", import.meta.url), "utf8");
  assert.ok(wrap.includes(`href="${profile}"`));
});
