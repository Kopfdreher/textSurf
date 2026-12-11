import test from "node:test";
import assert from "node:assert/strict";
import { expandToWord, rangesEqual } from "../src/utils/wordRange.js";

function withDomMocks(fn) {
  const prevNode = globalThis.Node;
  const prevDocument = globalThis.document;
  globalThis.Node = { TEXT_NODE: 3 };
  globalThis.document = {
    createRange() {
      return {
        startContainer: null,
        endContainer: null,
        startOffset: 0,
        endOffset: 0,
        setStart(node, offset) {
          this.startContainer = node;
          this.startOffset = offset;
        },
        setEnd(node, offset) {
          this.endContainer = node;
          this.endOffset = offset;
        },
      };
    },
  };
  try {
    fn();
  } finally {
    globalThis.Node = prevNode;
    globalThis.document = prevDocument;
  }
}

test("expandToWord expands around word characters including hyphens and underscores", () => {
  withDomMocks(() => {
    const node = { nodeType: 3, textContent: "hello foo-bar_baz! world" };
    const range = expandToWord(node, 10);
    assert.ok(range);
    assert.equal(range.startContainer, node);
    assert.equal(range.endContainer, node);
    assert.equal(range.startOffset, 6);
    assert.equal(range.endOffset, 17);
    assert.equal(node.textContent.slice(range.startOffset, range.endOffset), "foo-bar_baz");
  });
});

test("expandToWord returns null for non-text, empty, skipped, or non-word offsets", () => {
  withDomMocks(() => {
    assert.equal(expandToWord(null, 0), null);
    assert.equal(expandToWord({ nodeType: 1, textContent: "hello" }, 0), null);
    assert.equal(expandToWord({ nodeType: 3, textContent: "" }, 0), null);

    const node = { nodeType: 3, textContent: "hello   world" };
    assert.equal(expandToWord(node, 6), null);
    assert.equal(expandToWord(node, 1, { skip: () => true }), null);
  });
});

test("rangesEqual compares range endpoints and handles nullish inputs", () => {
  const nodeA = { nodeType: 3, textContent: "alpha" };
  const nodeB = { nodeType: 3, textContent: "beta" };
  const r1 = { startContainer: nodeA, endContainer: nodeA, startOffset: 0, endOffset: 5 };
  const r2 = { startContainer: nodeA, endContainer: nodeA, startOffset: 0, endOffset: 5 };
  const r3 = { startContainer: nodeA, endContainer: nodeB, startOffset: 0, endOffset: 5 };
  const r4 = { startContainer: nodeA, endContainer: nodeA, startOffset: 1, endOffset: 5 };

  assert.equal(rangesEqual(r1, r2), true);
  assert.equal(rangesEqual(r1, r3), false);
  assert.equal(rangesEqual(r1, r4), false);
  assert.equal(rangesEqual(null, r1), false);
  assert.equal(rangesEqual(r1, undefined), false);
});
