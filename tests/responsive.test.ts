import test from "node:test";
import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";

test("app/layout.tsx exports valid responsive viewport configuration", () => {
  const filePath = path.resolve(process.cwd(), "app/layout.tsx");
  const content = fs.readFileSync(filePath, "utf-8");

  assert.ok(content.includes("export const viewport: Viewport"), "Viewport configuration should be exported");
  assert.ok(content.includes('width: "device-width"'), "Viewport width should be device-width");
  assert.ok(content.includes("initialScale: 1"), "Viewport initialScale should be 1");
});

test("OperatorNav ensures one-line logo, mobile 44px tap targets, and queue-only links", () => {
  const filePath = path.resolve(process.cwd(), "components/admin/OperatorNav.tsx");
  const content = fs.readFileSync(filePath, "utf-8");

  // Logo stays on one line
  assert.ok(content.includes("whitespace-nowrap"), "Brand text must stay on one line");

  // Touch target >= 44px
  assert.ok(content.includes("min-h-[44px]"), "Interactive items must have min 44px tap targets");

  // Operator navigation items: Queue Board, Event Setup, and Log out only
  assert.ok(!content.includes("/admin/shoot"), "OperatorNav must not include /admin/shoot");
  assert.ok(!content.includes("/admin/gallery"), "OperatorNav must not include /admin/gallery");
  assert.ok(!content.includes("Booth Screen"), "OperatorNav must not include Booth Screen");
  assert.ok(!content.includes("Guest Screen"), "OperatorNav must not include Guest Screen");
  assert.ok(content.includes("/admin/queue"), "OperatorNav must include Queue Board");
  assert.ok(content.includes("/admin/setup"), "OperatorNav must include Event Setup");
  assert.ok(content.includes("Log out"), "OperatorNav must include Log out");
});

test("QueueAttractScreen restores original attract screen layout and Join the Queue CTA", () => {
  const filePath = path.resolve(process.cwd(), "components/guest/QueueAttractScreen.tsx");
  const content = fs.readFileSync(filePath, "utf-8");

  assert.ok(content.includes("md:hidden"), "Should include mobile vertical stack (< md)");
  assert.ok(content.includes("hidden md:grid"), "Should include desktop rail grid (md:)");
  assert.ok(content.includes("overflow-x-hidden"), "Outer wrapper should prevent horizontal overflow");
  assert.ok(content.includes("whitespace-nowrap"), "Brand text should stay on one line");
  assert.ok(content.includes("Config Settings"), "Should include Config Settings button");
  assert.ok(content.includes("Join the Queue"), "Should include Join the Queue button");
  assert.ok(content.includes("Registration opens soon"), "Should include Registration opens soon fallback");
  assert.ok(content.includes("Now hosting"), "Should include Now hosting tile");
});

test("QueueBoardView collapses queue list into cards on mobile", () => {
  const filePath = path.resolve(process.cwd(), "components/admin/QueueBoardView.tsx");
  const content = fs.readFileSync(filePath, "utf-8");

  // Responsive filter tabs
  assert.ok(content.includes("flex-wrap"), "Filter tabs should wrap on small screens");

  // Card layout on mobile (< sm)
  assert.ok(content.includes("rounded-tile bg-surface"), "Queue items should render as rounded cards on mobile");

  // Mobile manage tap target >= 44px
  assert.ok(content.includes("min-h-[44px]"), "Manage button should provide min-h-[44px] tap target on mobile");
});
