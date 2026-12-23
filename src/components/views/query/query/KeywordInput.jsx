import React, { useRef } from 'react';

/**
 * Adds the comma-separated words in text to keywords, skipping empty ones and
 * words already present (case-insensitive).
 */
export function addKeywords(keywords, text) {
  const result = [...keywords];
  for (const word of text.split(',').map((w) => w.trim()).filter(Boolean)) {
    if (!result.some((k) => k.toLowerCase() === word.toLowerCase())) result.push(word);
  }
  return result;
}

/**
 * Keyword chips inside one field. Enter or a comma turns the typed text into a
 * chip, Backspace in an empty field removes the last one. The text still being
 * typed (draft) belongs to the parent, so a search can include it.
 */
function KeywordInput({ keywords, draft, onKeywordsChange, onDraftChange }) {
  const inputRef = useRef(null);

  const commit = (text) => {
    onKeywordsChange(addKeywords(keywords, text));
    onDraftChange('');
  };

  const handleChange = (event) => {
    const value = event.target.value;
    const lastComma = value.lastIndexOf(',');
    if (lastComma === -1) {
      onDraftChange(value.trimStart());
      return;
    }
    // typed or pasted commas: everything before the last one becomes chips
    onKeywordsChange(addKeywords(keywords, value.slice(0, lastComma)));
    onDraftChange(value.slice(lastComma + 1).trimStart());
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      commit(draft);
    } else if (event.key === 'Backspace' && draft === '' && keywords.length > 0) {
      event.preventDefault();
      onKeywordsChange(keywords.slice(0, -1));
    }
  };

  const remove = (index) => {
    onKeywordsChange(keywords.filter((_, i) => i !== index));
    inputRef.current?.focus();
  };

  return (
    <div>
      <div
        className="keyword-input form-control d-flex flex-wrap align-items-center gap-1"
        onClick={() => inputRef.current?.focus()}
      >
        {keywords.map((keyword, index) => (
          <span key={keyword} className="badge text-bg-primary d-inline-flex align-items-center gap-1">
            {keyword}
            <button
              type="button"
              className="btn-close btn-close-white keyword-remove"
              aria-label={`Remove ${keyword}`}
              onClick={(event) => { event.stopPropagation(); remove(index); }}
            />
          </span>
        ))}
        <input
          ref={inputRef}
          id="keyword-input"
          className="keyword-input-field"
          value={draft}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onBlur={() => draft.trim() && commit(draft)}
          placeholder={keywords.length ? '' : 'e.g. cat, jumping'}
          aria-describedby="keyword-hint"
          autoComplete="off"
        />
      </div>
      <div id="keyword-hint" className="form-text">
        Enter or comma adds a keyword, Backspace removes the last one. Text still in the field is
        searched too.
      </div>
    </div>
  );
}

export default KeywordInput;
