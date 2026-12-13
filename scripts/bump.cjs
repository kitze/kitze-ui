const fs = require("fs");
const { execSync } = require("child_process");
const path = require("path");

const status = execSync("git status --porcelain", { encoding: "utf8" }).trim();
if (status) {
  console.error("Working tree must be clean before bumping version.");
  process.exit(1);
}

const branch = execSync("git rev-parse --abbrev-ref HEAD", {
  encoding: "utf8",
}).trim();
if (!branch || branch === "HEAD") {
  console.error("Cannot bump version from detached HEAD.");
  process.exit(1);
}

// Validate build before bumping version
console.log("🏗️ Building package...");
execSync("npm run build", { stdio: "inherit" });

// Read package.json
const packagePath = path.join(__dirname, "..", "package.json");
const pkg = JSON.parse(fs.readFileSync(packagePath, "utf8"));

// Increment patch version
const parts = pkg.version.split(".");
if (parts.length !== 3 || parts.some((n) => Number.isNaN(Number(n)))) {
  console.error(`Unsupported semver version: ${pkg.version}`);
  process.exit(1);
}
parts[2] = String(Number(parts[2]) + 1);
pkg.version = parts.join(".");

// Write updated package.json
fs.writeFileSync(packagePath, JSON.stringify(pkg, null, 2) + "\n");

console.log("📦 Committing changes...");
execSync("git add package.json", { stdio: "inherit" });
execSync(`git commit -m "chore: bump version to ${pkg.version}"`, {
  stdio: "inherit",
});
execSync(`git push origin ${branch}`, { stdio: "inherit" });

console.log(
  `✨ Bumped version to ${pkg.version} and pushed to ${branch}. Run 'npm publish' when ready.`
);
