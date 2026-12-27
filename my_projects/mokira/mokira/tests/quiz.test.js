// @vitest-environment jsdom
import { it, expect } from 'vitest';
import { flush } from 'mokira/dom';

it('plays a subject through to the score', async () => {
  document.body.innerHTML = '<div id="app"></div>';
  await import('../examples/quiz/main.jsx');
  const click = text => { [...document.querySelectorAll('button')].find(b => b.textContent === text).click(); flush(); };
  click('Physics'); click('Newton'); click('Next'); click('Volt'); click('Next');
  expect(document.body.textContent).toContain('Score: 1/2');
});
