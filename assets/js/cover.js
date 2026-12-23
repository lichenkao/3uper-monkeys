import {$, $$} from './core.js';

const cover = $('.cover');
const roles = $$('.cover-role', cover);
const rules = $$('.cover-rule', cover);
const prompt = $('.cover-prompt', cover);
const key = $('.cover-key', cover);

for (const button of roles) {
  button.addEventListener('click', () => {
    const {role} = button.dataset;
    cover.dataset.role = role;
    for (const control of roles) control.setAttribute('aria-pressed', control === button);
    for (const rule of rules) rule.hidden = rule.dataset.rule !== role;
    prompt.hidden = true;
    key.hidden = false;
  });
}
