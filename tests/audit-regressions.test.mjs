import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

import {
  Accordion,
  Button,
  Checkbox,
  ConditionalNextLink,
  KitzeUIProvider,
  Modal,
  NewItemCard,
  Twemoji,
  TwemojiArea,
  WithSearchBar,
} from "../dist/index.js";

test("ConditionalNextLink renders synchronously as <a> without next/link and honors injected LinkComponent", () => {
  const html = renderToStaticMarkup(
    React.createElement(ConditionalNextLink, { href: "/docs" }, "Docs")
  );
  assert.match(html, /<a href="\/docs"/);
  assert.match(html, />Docs<\/a>/);

  const CustomLink = ({ href, children, ...props }) =>
    React.createElement("a", { ...props, href, "data-custom-link": "true" }, children);

  const htmlCustom = renderToStaticMarkup(
    React.createElement(
      KitzeUIProvider,
      { isMobile: false, LinkComponent: CustomLink },
      React.createElement(ConditionalNextLink, { href: "/app" }, "App")
    )
  );
  assert.match(htmlCustom, /data-custom-link="true"/);
});

test("Button defaults to type=button and disables linked buttons when disabled or loading", () => {
  const btnHtml = renderToStaticMarkup(
    React.createElement(Button, null, "Click")
  );
  assert.match(btnHtml, /type="button"/);

  const submitHtml = renderToStaticMarkup(
    React.createElement(Button, { type: "submit" }, "Save")
  );
  assert.match(submitHtml, /type="submit"/);

  const disabledLinkHtml = renderToStaticMarkup(
    React.createElement(Button, { href: "/checkout", disabled: true }, "Pay")
  );
  assert.doesNotMatch(disabledLinkHtml, /href="\/checkout"/);
  assert.match(disabledLinkHtml, /aria-disabled="true"/);

  const loadingLinkHtml = renderToStaticMarkup(
    React.createElement(Button, { href: "/checkout", loading: true }, "Pay")
  );
  assert.doesNotMatch(loadingLinkHtml, /href="\/checkout"/);
  assert.match(loadingLinkHtml, /aria-disabled="true"/);
});

test("Standalone non-submit controls set type=button", () => {
  const acc = renderToStaticMarkup(
    React.createElement(Accordion, {
      items: [{ title: "Q1", content: "A1" }],
    })
  );
  assert.match(acc, /<button[^>]*type="button"/);

  const newItem = renderToStaticMarkup(
    React.createElement(NewItemCard, { onClick: () => {} })
  );
  assert.match(newItem, /<button[^>]*type="button"/);

  const search = renderToStaticMarkup(
    React.createElement(WithSearchBar, { value: "", onChange: () => {} })
  );
  assert.match(search, /<button[^>]*type="button"/);
});

test("Checkbox auto-associates label htmlFor with generated id when id is omitted", () => {
  const html = renderToStaticMarkup(
    React.createElement(Checkbox, { label: "Accept terms" })
  );
  const idMatch = html.match(/id="([^"]+)"/);
  const forMatch = html.match(/for="([^"]+)"/);
  assert.ok(idMatch && forMatch, `Expected id and for attributes in: ${html}`);
  assert.equal(idMatch[1], forMatch[1]);
});

test("Modal omits unwanted default Open trigger and avoids nested buttons", () => {
  const programmatic = renderToStaticMarkup(
    React.createElement(Modal, { open: false }, "Body")
  );
  assert.equal(programmatic, "");

  const withBtnTrigger = renderToStaticMarkup(
    React.createElement(
      Modal,
      { trigger: React.createElement("button", { type: "button" }, "Launch") },
      "Body"
    )
  );
  const buttonOpenTags = withBtnTrigger.match(/<button\b/g) ?? [];
  assert.equal(buttonOpenTags.length, 1);
});

test("Twemoji renders inline span and does not wrap ordinary digits/dates", () => {
  const numeric = renderToStaticMarkup(
    React.createElement(TwemojiArea, null, "Total: $19.99 on 2026-12-13 #1")
  );
  assert.equal(numeric, "Total: $19.99 on 2026-12-13 #1");

  const single = renderToStaticMarkup(
    React.createElement(Twemoji, { emoji: "🚀" })
  );
  assert.match(single, /^<span\b/);
});
