// Phase 7 §9: a minimal, dependency-free syntax highlighter for code panels.
// No library, no new colors — three token classes only (keyword / string /
// comment), each reusing an existing design token, so it works in both
// themes with no separate dark-mode rule. Progressive enhancement: the code
// is fully readable, plain monospace text without this running at all; this
// only adds color. textContent (used by the copy button) is unaffected,
// since it reconstructs from text nodes regardless of span wrapping.
(function () {
  'use strict';

  var KEYWORDS = [
    'def', 'return', 'if', 'else', 'elif', 'for', 'in', 'not', 'and', 'or', 'class', 'import', 'from', 'as',
    'public', 'private', 'protected', 'static', 'void', 'new', 'throws', 'extends', 'implements', 'final',
    'this', 'null', 'true', 'false', 'interface', 'package',
  ];
  // One combined regex: a quoted string OR a bare keyword. A single pass
  // over the raw text with exec() in a loop (not sequential .replace()
  // calls) — each character is visited exactly once, so a token this
  // highlighter itself injects (e.g. `class="tok-string"`) can never be
  // re-matched by a later pass. That re-matching is what broke an earlier
  // version: "class" is also a real keyword here, so a second pass over
  // already-tagged HTML wrapped the `class` *attribute name* of its own
  // injected <span>, corrupting the markup.
  var TOKEN_RE = new RegExp('("[^"]*"|\'[^\']*\')|\\b(' + KEYWORDS.join('|') + ')\\b', 'g');

  function escapeHtml(s) {
    return s
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function highlightCode(text) {
    var out = '';
    var lastIndex = 0;
    var m;
    TOKEN_RE.lastIndex = 0;
    while ((m = TOKEN_RE.exec(text))) {
      out += escapeHtml(text.slice(lastIndex, m.index));
      if (m[1]) {
        out += '<span class="tok-string">' + escapeHtml(m[1]) + '</span>';
      } else {
        out += '<span class="tok-keyword">' + escapeHtml(m[2]) + '</span>';
      }
      lastIndex = TOKEN_RE.lastIndex;
    }
    out += escapeHtml(text.slice(lastIndex));
    return out;
  }

  function highlightLine(line) {
    // Comment: everything from a `#` or `//` to end of line, whichever
    // comes first. Kept out of string/keyword matching entirely (its own
    // span, plain escaped text) — simple and correct for this known, fixed
    // set of snippets, none of which has a `#` or `//` inside a real string.
    var hashIdx = line.indexOf('#');
    var slashIdx = line.indexOf('//');
    var commentIdx = -1;
    if (hashIdx !== -1 && (slashIdx === -1 || hashIdx < slashIdx)) commentIdx = hashIdx;
    else if (slashIdx !== -1) commentIdx = slashIdx;

    var codePart = commentIdx === -1 ? line : line.slice(0, commentIdx);
    var comment = commentIdx === -1 ? '' : line.slice(commentIdx);

    var html = highlightCode(codePart);
    if (comment) html += '<span class="tok-comment">' + escapeHtml(comment) + '</span>';
    return html;
  }

  document.querySelectorAll('.code-panel__pre > code').forEach(function (codeEl) {
    var raw = codeEl.textContent || '';
    codeEl.innerHTML = raw.split('\n').map(highlightLine).join('\n');
  });
})();
