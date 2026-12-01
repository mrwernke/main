export function createDivisionAnswer() {
  const answer = document.createElement('div');
  answer.className = 'division-answer-expression math';
  const fraction = document.createElement('span');
  fraction.className = 'division-answer-fraction';
  const input = name => {
    const field = document.createElement('input');
    field.type = 'text';
    field.name = name.toLowerCase();
    field.autocomplete = 'off';
    field.placeholder = name;
    field.setAttribute('aria-label', name);
    return field;
  };
  fraction.append(input('Remainder'), input('Divisor'));
  const plus = document.createElement('span');
  plus.textContent = '+';
  answer.append(input('Quotient'), plus, fraction);
  return answer;
}
